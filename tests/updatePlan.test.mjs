// tests/updatePlan.test.mjs
// Self-update rules: only newer releases, never during combat, only complete and matching downloads.
import { describe, it, before } from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

let U;

before(async () => {
    const dir = mkdtempSync(join(tmpdir(), 'hwy-update-'));
    const outfile = join(dir, 'updatePlan.mjs');
    await build({ entryPoints: [resolve('src/update/updatePlan.ts')], bundle: true, format: 'esm', platform: 'node', outfile, logLevel: 'silent' });
    U = await import(pathToFileURL(outfile).href);
    rmSync(dir, { recursive: true, force: true });
});

const asset = (name) => ({ name, browser_download_url: `https://example.test/0.9.0/${name}` });
const release = (tag, names = ['main.js', 'manifest.json', 'styles.css']) => ({ tag_name: tag, assets: names.map(asset) });

describe('compareVersions', () => {
    it('compares numbers, not text', () => {
        assert.ok(U.compareVersions('0.10.0', '0.9.0') > 0);
        assert.ok(U.compareVersions('0.8.0', '0.8.1') < 0);
        assert.equal(U.compareVersions('v1.2.3', '1.2.3'), 0);
    });

    it('gives null for something that is not a version', () => {
        assert.equal(U.compareVersions('latest', '0.8.0'), null);
        assert.equal(U.compareVersions('0.8', '0.8.0'), null);
    });
});

describe('planUpdate', () => {
    it('updates to a newer release with all files', () => {
        const plan = U.planUpdate({ installed: '0.8.0', release: release('0.9.0'), bridgeConnected: false });
        assert.equal(plan.action, 'update');
        assert.equal(plan.version, '0.9.0');
        assert.deepEqual(plan.files.map((f) => f.name), ['main.js', 'manifest.json', 'styles.css']);
    });

    it('does nothing on the same version (a dev build in the vault stays)', () => {
        assert.equal(U.planUpdate({ installed: '0.9.0', release: release('0.9.0'), bridgeConnected: false }).action, 'none');
    });

    it('never goes back to an older version', () => {
        assert.equal(U.planUpdate({ installed: '0.10.0', release: release('0.9.0'), bridgeConnected: false }).action, 'none');
    });

    it('waits while the bridge is connected (never mid-combat)', () => {
        const plan = U.planUpdate({ installed: '0.8.0', release: release('0.9.0'), bridgeConnected: true });
        assert.equal(plan.action, 'wait');
        assert.equal(plan.version, '0.9.0');
    });

    it('skips a release without main.js or manifest.json', () => {
        assert.equal(U.planUpdate({ installed: '0.8.0', release: release('0.9.0', ['manifest.json']), bridgeConnected: false }).action, 'none');
        assert.equal(U.planUpdate({ installed: '0.8.0', release: release('0.9.0', ['main.js']), bridgeConnected: false }).action, 'none');
    });

    it('installs without styles.css when the release has none', () => {
        const plan = U.planUpdate({ installed: '0.8.0', release: release('0.9.0', ['main.js', 'manifest.json']), bridgeConnected: false });
        assert.deepEqual(plan.files.map((f) => f.name), ['main.js', 'manifest.json']);
    });

    it('skips drafts, pre-releases and no release at all', () => {
        assert.equal(U.planUpdate({ installed: '0.8.0', release: { ...release('0.9.0'), prerelease: true }, bridgeConnected: false }).action, 'none');
        assert.equal(U.planUpdate({ installed: '0.8.0', release: { ...release('0.9.0'), draft: true }, bridgeConnected: false }).action, 'none');
        assert.equal(U.planUpdate({ installed: '0.8.0', release: null, bridgeConnected: false }).action, 'none');
    });
});

describe('isCheckDue (background check, Obsidian open for days)', () => {
    const H = 60 * 60 * 1000;
    const due = (o) => U.isCheckDue({ now: 100 * H, lastCheckAt: 90 * H, autoUpdate: true, bridgeConnected: false, ...o });

    it('checks every 6 hours by the clock, so a laptop that slept checks on waking', () => {
        assert.equal(due({ lastCheckAt: 95 * H }), false);
        assert.equal(due({ lastCheckAt: 94 * H }), true);
        assert.equal(due({ lastCheckAt: 30 * H }), true); // days of sleep
    });

    it('checks when there was no check yet', () => {
        assert.equal(due({ lastCheckAt: null }), true);
    });

    it('never while the bridge is connected (never mid-combat)', () => {
        assert.equal(due({ lastCheckAt: null, bridgeConnected: true }), false);
        assert.equal(due({ bridgeConnected: true }), false);
    });

    it('never when automatic updates are off', () => {
        assert.equal(due({ lastCheckAt: null, autoUpdate: false }), false);
    });

    it('checks when the clock went back', () => {
        assert.equal(due({ lastCheckAt: 120 * H }), true);
    });

    // 09-12-2026 is a Wednesday. Local time, like the plugin.
    const at = (day, h, m = 0) => new Date(2026, 11, day, h, m).getTime();

    it('always checks at Wednesday 19:30, game night (20:15)', () => {
        const base = { autoUpdate: true, bridgeConnected: false };
        // Checked at 17:00: the 6 hours are not over at 19:35, but game night wins.
        assert.equal(U.isCheckDue({ ...base, now: at(9, 19, 35), lastCheckAt: at(9, 17) }), true);
        assert.equal(U.isCheckDue({ ...base, now: at(9, 19, 25), lastCheckAt: at(9, 17) }), false);
        // Once checked after 19:30, no second check before the 6 hours are over.
        assert.equal(U.isCheckDue({ ...base, now: at(9, 19, 50), lastCheckAt: at(9, 19, 35) }), false);
        // Never while connected, also on game night.
        assert.equal(U.isCheckDue({ ...base, bridgeConnected: true, now: at(9, 19, 35), lastCheckAt: at(9, 17) }), false);
        // Other days: the 6-hour rule only.
        assert.equal(U.isCheckDue({ ...base, now: at(10, 19, 35), lastCheckAt: at(10, 17) }), false);
    });

    it('lastWeeklyMoment finds the latest Wednesday 19:30', () => {
        assert.equal(U.lastWeeklyMoment(at(9, 19, 30)), at(9, 19, 30));
        assert.equal(U.lastWeeklyMoment(at(9, 19, 29)), at(2, 19, 30));
        assert.equal(U.lastWeeklyMoment(at(12, 10)), at(9, 19, 30));
        assert.equal(U.lastWeeklyMoment(at(7, 10)), at(2, 19, 30));
    });

    it('the tick is much shorter than the check interval', () => {
        assert.ok(U.CHECK_TICK_MS * 4 <= U.CHECK_EVERY_MS);
    });
});

describe('wait message', () => {
    it('says it installs once the bridge is off, not at the next start', () => {
        const plan = U.planUpdate({ installed: '0.8.0', release: release('0.9.0'), bridgeConnected: true });
        assert.match(plan.reason, /bridge is disconnected/);
    });
});

describe('installedVersion and the reload loop (07-12-2026)', () => {
    it('trusts the manifest on disk when it is newer than the running one', () => {
        assert.equal(U.installedVersion('0.9.1', '0.9.2'), '0.9.2');
    });

    it('keeps the running version when the disk has none, an older one or junk', () => {
        assert.equal(U.installedVersion('0.9.2', null), '0.9.2');
        assert.equal(U.installedVersion('0.9.2', '0.9.1'), '0.9.2');
        assert.equal(U.installedVersion('0.9.2', 'oops'), '0.9.2');
    });

    it('does not reinstall a release that is already on disk', () => {
        const installed = U.installedVersion('0.9.1', '0.9.2');
        assert.equal(U.planUpdate({ installed, release: release('0.9.2'), bridgeConnected: false }).action, 'none');
    });

    it('never installs the same version twice in one Obsidian session', () => {
        const plan = U.planUpdate({ installed: '0.9.1', release: release('0.9.2'), bridgeConnected: false, alreadyInstalled: ['0.9.2'] });
        assert.equal(plan.action, 'none');
        assert.match(plan.reason, /Restart Obsidian/);
    });
});

describe('checkDownload', () => {
    const mainJs = 'var x = 1;\n'.repeat(200) + 'module.exports = __toCommonJS(main_exports);';
    const manifest = (id, version) => JSON.stringify({ id, version });

    it('accepts our manifest with the expected version and a real build', () => {
        assert.equal(U.checkDownload({ pluginId: 'highway-dnd-tools', version: '0.9.0', manifestText: manifest('highway-dnd-tools', '0.9.0'), mainJs }), null);
    });

    it('refuses a manifest of another plugin or another version', () => {
        assert.match(U.checkDownload({ pluginId: 'highway-dnd-tools', version: '0.9.0', manifestText: manifest('other', '0.9.0'), mainJs }), /other/);
        assert.match(U.checkDownload({ pluginId: 'highway-dnd-tools', version: '0.9.0', manifestText: manifest('highway-dnd-tools', '0.8.0'), mainJs }), /0\.8\.0/);
    });

    it('refuses a broken manifest or a cut-off main.js', () => {
        assert.ok(U.checkDownload({ pluginId: 'highway-dnd-tools', version: '0.9.0', manifestText: '{not json', mainJs }));
        assert.ok(U.checkDownload({ pluginId: 'highway-dnd-tools', version: '0.9.0', manifestText: manifest('highway-dnd-tools', '0.9.0'), mainJs: mainJs.slice(0, 500) }));
    });
});
