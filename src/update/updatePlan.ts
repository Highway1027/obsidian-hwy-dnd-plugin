// Pure rules for the self-update: is there a newer release, may it be installed now,
// and is a downloaded release complete and the right one. No Obsidian or network here (tested).

export const UPDATE_REPO = 'Highway1027/obsidian-hwy-dnd-plugin';

/** Files a release must have; styles.css is optional. */
export const REQUIRED_FILES = ['main.js', 'manifest.json'] as const;
export const OPTIONAL_FILES = ['styles.css'] as const;

export interface ReleaseAsset {
    name: string;
    browser_download_url: string;
}

export interface LatestRelease {
    tag_name: string;
    draft?: boolean;
    prerelease?: boolean;
    assets: ReleaseAsset[];
}

export type UpdatePlan =
    | { action: 'none'; reason: string }
    | { action: 'wait'; reason: string; version: string }
    | { action: 'update'; version: string; files: { name: string; url: string }[] };

/** "v0.10.1" -> [0, 10, 1]. Null when it is not a plain version. */
export function parseVersion(text: string): number[] | null {
    const match = /^v?(\d+)\.(\d+)\.(\d+)$/.exec(String(text ?? '').trim());
    return match ? match.slice(1, 4).map(Number) : null;
}

/** Below 0: a is older than b. 0: same. Above 0: a is newer. Null when either is not a version. */
export function compareVersions(a: string, b: string): number | null {
    const pa = parseVersion(a);
    const pb = parseVersion(b);
    if (!pa || !pb) return null;
    for (let i = 0; i < 3; i++) {
        if (pa[i] !== pb[i]) return pa[i] - pb[i];
    }
    return 0;
}

/**
 * The version that is really installed: the newest of the running code's manifest and the
 * manifest.json on disk. After a reload Obsidian can hand the plugin its old manifest from
 * memory; trusting only that made 0.9.1 -> 0.9.2 reinstall itself in a loop (07-12-2026).
 */
export function installedVersion(running: string, onDisk: string | null): string {
    if (!onDisk) return running;
    const diff = compareVersions(onDisk, running);
    return diff !== null && diff > 0 ? (parseVersion(onDisk)!.join('.')) : running;
}

/**
 * What to do with the latest GitHub release.
 * alreadyInstalled: versions this plugin installed since Obsidian started (never install one twice
 * in a session: a second time means the reload did not pick it up, and only a restart helps).
 * Never older or equal versions (a dev build in the vault stays), never while the bridge is connected.
 */
export function planUpdate(input: {
    installed: string;
    release: LatestRelease | null;
    bridgeConnected: boolean;
    alreadyInstalled?: string[];
}): UpdatePlan {
    const { installed, release, bridgeConnected } = input;
    if (!release) return { action: 'none', reason: 'No release found.' };
    if (release.draft || release.prerelease) return { action: 'none', reason: 'Latest release is a draft or pre-release.' };

    const diff = compareVersions(release.tag_name, installed);
    if (diff === null) return { action: 'none', reason: `Cannot compare versions "${release.tag_name}" and "${installed}".` };
    if (diff <= 0) return { action: 'none', reason: `Up to date (${installed}).` };

    const version = parseVersion(release.tag_name)!.join('.');
    if ((input.alreadyInstalled ?? []).some((v) => compareVersions(v, version) === 0)) {
        return { action: 'none', reason: `Version ${version} is installed. Restart Obsidian to use it.` };
    }
    const files: { name: string; url: string }[] = [];
    for (const name of [...REQUIRED_FILES, ...OPTIONAL_FILES]) {
        const asset = release.assets?.find((a) => a.name === name);
        if (asset) files.push({ name, url: asset.browser_download_url });
        else if ((REQUIRED_FILES as readonly string[]).includes(name)) {
            return { action: 'none', reason: `Release ${version} has no ${name}.` };
        }
    }

    if (bridgeConnected) {
        return { action: 'wait', reason: waitMessage(version), version };
    }
    return { action: 'update', version, files };
}

export function waitMessage(version: string): string {
    return `Version ${version} is available. It installs once the bridge is disconnected (not during combat).`;
}

/** Background checks: the clock is looked at every 5 minutes, a check is done every 6 hours. */
export const CHECK_EVERY_MS = 6 * 60 * 60 * 1000;
export const CHECK_TICK_MS = 5 * 60 * 1000;

/** Game night is Wednesday 20:15: always check at Wednesday 19:30 (local time), a last update window. */
export const GAME_NIGHT_CHECK = { weekday: 3, hour: 19, minute: 30 }; // 0 = Sunday

/** The most recent moment (local time) at or before now that falls on the weekly check time. */
export function lastWeeklyMoment(now: number, at = GAME_NIGHT_CHECK): number {
    const d = new Date(now);
    d.setHours(at.hour, at.minute, 0, 0);
    d.setDate(d.getDate() - ((d.getDay() - at.weekday + 7) % 7));
    if (d.getTime() > now) d.setDate(d.getDate() - 7);
    return d.getTime();
}
/** After the DM disconnects, a waiting update is checked again this much later. */
export const CHECK_AFTER_DISCONNECT_MS = 60 * 1000;

/**
 * Is a background update check due? Uses the real clock, not a timer that counts down:
 * timers stop while a laptop sleeps, the clock does not, so a check right after waking up
 * catches days of sleep. Never while the bridge is connected (no update mid-combat).
 */
export function isCheckDue(input: {
    now: number;
    lastCheckAt: number | null;
    autoUpdate: boolean;
    bridgeConnected: boolean;
}): boolean {
    const { now, lastCheckAt, autoUpdate, bridgeConnected } = input;
    if (!autoUpdate || bridgeConnected) return false;
    if (lastCheckAt === null) return true;
    if (now < lastCheckAt) return true; // the clock went back: don't wait for it to catch up
    if (lastCheckAt < lastWeeklyMoment(now)) return true; // Wednesday 19:30 passed since the last check
    return now - lastCheckAt >= CHECK_EVERY_MS;
}

/** A download is only installed when the manifest is ours, has the expected version, and main.js looks like a build. */
export function checkDownload(input: {
    pluginId: string;
    version: string;
    manifestText: string;
    mainJs: string;
}): string | null {
    let manifest: { id?: string; version?: string };
    try {
        manifest = JSON.parse(input.manifestText);
    } catch {
        return 'The downloaded manifest.json is not valid.';
    }
    if (manifest.id !== input.pluginId) return `The downloaded manifest is for "${manifest.id}", not "${input.pluginId}".`;
    if (compareVersions(manifest.version ?? '', input.version) !== 0) {
        return `The downloaded manifest says ${manifest.version}, expected ${input.version}.`;
    }
    if (!input.mainJs || input.mainJs.length < 1000 || !input.mainJs.includes('module.exports')) {
        return 'The downloaded main.js looks incomplete.';
    }
    return null;
}
