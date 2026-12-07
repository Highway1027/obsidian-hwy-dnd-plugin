// Self-update from the GitHub releases (replaces BRAT). Rules are in updatePlan.ts (tested);
// this file only talks to GitHub, writes the plugin folder and reloads the plugin.
import { App, Notice, PluginManifest, requestUrl } from 'obsidian';
import { checkDownload, installedVersion, LatestRelease, planUpdate, UPDATE_REPO, waitMessage } from './updatePlan';

// Survives plugin reloads, cleared when Obsidian restarts: versions installed this session.
const INSTALLED_KEY = 'highway-dnd-tools:installed-this-session';

export interface UpdateResult {
    latest: string | null;
    message: string;
}

export class SelfUpdater {
    private running = false;
    /** When the last check started (any kind), for the 6-hour background check. */
    lastCheckAt: number | null = null;
    /** A newer version that had to wait for the bridge; checked again when the DM disconnects. */
    waitingVersion: string | null = null;

    constructor(
        private app: App,
        private manifest: PluginManifest,
        private isBridgeConnected: () => boolean,
    ) {}

    /** quiet: startup check, only speaks when it updates. Manual check: always reports. */
    async check(quiet: boolean): Promise<UpdateResult> {
        if (this.running) return { latest: null, message: 'An update check is already running.' };
        this.running = true;
        this.lastCheckAt = Date.now();
        try {
            const result = await this.run();
            if (!quiet || result.notify) new Notice(`Highway DnD Tools: ${result.message}`, 8000);
            return { latest: result.latest, message: result.message };
        } catch (error) {
            const message = `Update check failed: ${error instanceof Error ? error.message : String(error)}`;
            console.warn('[Highway DnD Tools]', message);
            if (!quiet) new Notice(`Highway DnD Tools: ${message}`, 8000);
            return { latest: null, message };
        } finally {
            this.running = false;
        }
    }

    private async run(): Promise<{ latest: string | null; message: string; notify: boolean }> {
        const response = await requestUrl({
            url: `https://api.github.com/repos/${UPDATE_REPO}/releases/latest`,
            headers: { Accept: 'application/vnd.github+json' },
            throw: false,
        });
        if (response.status !== 200) {
            return { latest: null, message: `GitHub answered ${response.status}; try again later.`, notify: false };
        }
        const release = response.json as LatestRelease;
        const latest = release?.tag_name ?? null;

        const installed = installedVersion(this.manifest.version, await this.versionOnDisk());
        const plan = planUpdate({
            installed,
            release,
            bridgeConnected: this.isBridgeConnected(),
            alreadyInstalled: this.installedThisSession(),
        });
        this.waitingVersion = plan.action === 'wait' ? plan.version : null;
        if (plan.action === 'none') return { latest, message: plan.reason, notify: false };
        if (plan.action === 'wait') return { latest, message: plan.reason, notify: true };

        // Download everything first; nothing is written until all files are in and checked.
        const downloaded = new Map<string, string>();
        for (const file of plan.files) {
            const res = await requestUrl({ url: file.url, throw: false });
            if (res.status !== 200) {
                return { latest, message: `Download of ${file.name} failed (${res.status}); the plugin is unchanged.`, notify: true };
            }
            downloaded.set(file.name, res.text);
        }
        const problem = checkDownload({
            pluginId: this.manifest.id,
            version: plan.version,
            manifestText: downloaded.get('manifest.json') ?? '',
            mainJs: downloaded.get('main.js') ?? '',
        });
        if (problem) return { latest, message: `${problem} The plugin is unchanged.`, notify: true };

        // The DM may have connected during the download: then leave it until the bridge is off.
        if (this.isBridgeConnected()) {
            this.waitingVersion = plan.version;
            return { latest, message: waitMessage(plan.version), notify: true };
        }

        await this.install(downloaded);
        this.rememberInstalled(plan.version);
        new Notice(`Highway DnD Tools updated to ${plan.version}. Reloading the plugin…`, 8000);
        await this.reloadSelf();
        return { latest, message: `Updated to ${plan.version}.`, notify: false };
    }

    private get pluginDir(): string {
        return this.manifest.dir ?? `${this.app.vault.configDir}/plugins/${this.manifest.id}`;
    }

    private async versionOnDisk(): Promise<string | null> {
        try {
            const text = await this.app.vault.adapter.read(`${this.pluginDir}/manifest.json`);
            return JSON.parse(text)?.version ?? null;
        } catch {
            return null;
        }
    }

    private installedThisSession(): string[] {
        try {
            return JSON.parse(window.sessionStorage.getItem(INSTALLED_KEY) ?? '[]');
        } catch {
            return [];
        }
    }

    private rememberInstalled(version: string): void {
        try {
            window.sessionStorage.setItem(INSTALLED_KEY, JSON.stringify([...this.installedThisSession(), version]));
        } catch { /* no session storage: the version on disk still stops a loop */ }
    }

    /** Writes the files, manifest.json last. If a write fails, the old files are put back. */
    private async install(files: Map<string, string>): Promise<void> {
        const adapter = this.app.vault.adapter;
        const dir = this.pluginDir;
        const order = ['styles.css', 'main.js', 'manifest.json'].filter((name) => files.has(name));

        const backup = new Map<string, string | null>();
        for (const name of order) {
            const path = `${dir}/${name}`;
            backup.set(name, (await adapter.exists(path)) ? await adapter.read(path) : null);
        }

        const written: string[] = [];
        try {
            for (const name of order) {
                await adapter.write(`${dir}/${name}`, files.get(name)!);
                written.push(name);
            }
        } catch (error) {
            for (const name of written) {
                const old = backup.get(name);
                try {
                    if (old !== null && old !== undefined) await adapter.write(`${dir}/${name}`, old);
                } catch { /* best effort */ }
            }
            throw error;
        }
    }

    /** Switches the plugin off and on, so Obsidian loads the new main.js. No restart needed. */
    private async reloadSelf(): Promise<void> {
        const plugins = (this.app as any).plugins;
        const id = this.manifest.id;
        if (!plugins?.disablePlugin || !plugins?.enablePlugin) {
            new Notice('Highway DnD Tools: update installed. Restart Obsidian to use it.', 0);
            return;
        }
        // Outside the current call stack: disabling unloads this very plugin.
        window.setTimeout(async () => {
            try {
                // Re-read manifest.json from disk, or the reloaded plugin gets the old version.
                if (typeof plugins.loadManifests === 'function') await plugins.loadManifests();
                await plugins.disablePlugin(id);
                await plugins.enablePlugin(id);
            } catch (error) {
                console.error('[Highway DnD Tools] reload after update failed', error);
                new Notice('Highway DnD Tools: update installed. Restart Obsidian to use it.', 0);
            }
        }, 500);
    }
}
