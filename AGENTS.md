# Highway DnD Tools (Obsidian plugin)

Rules and context for every AI coding agent (Claude Code, Antigravity, Codex). This is the single source; tool-specific files only point here.

Paths below use `<drive>`: `D:` on Tim's desktop, `C:` on his other PCs.

**Start of a session:** read `docs/STATUS.md`. Open tests: Tim's test page (rule below) and `docs/agent-tests.md`.

## What this is

Obsidian plugin (id `highway-dnd-tools`) for the DM of Tim's D&D group. Main feature: a live **bridge between the Obsidian Initiative Tracker plugin (IT) and the webapp's initiative tracker** (`<drive>:\Webapps\highwaytable`, Firebase project `wildshape-tracker`): combatants, HP, AC, conditions, turns and deaths sync both ways. Only the DM uses it.

| Path | Purpose |
| --- | --- |
| `main.ts` | Plugin entry: settings tab, ribbon icon, status bar, commands |
| `src/firebase.ts` | Firebase connection to the webapp backend |
| `src/bridge/InitiativeBridgeManager.ts` | Two-way sync logic (connect, relink, echo suppression, new-encounter and tracker-close detection) |
| `src/bridge/itPluginAccess.ts` | Access to IT's Svelte stores; creatures addressed by IT id |
| `src/bridge/linking.ts` | Pure matching of IT creatures ↔ webapp combatants ↔ campaign PCs, first names for PCs in IT (tested) |
| `src/bridge/ordering.ts` | Pure turn order: copy of the webapp sort (with the DM tie order `tieOrder`), real initiative + `manualOrder` for IT, `planTieOrder` after a drag in IT (tested) |
| `src/bridge/removal.ts` | Pure rule: monsters removed in IT become dead in the webapp (tested) |
| `src/bridge/fieldMapping.ts` | Stat translation between IT and the webapp |
| `src/bridge/patch.ts` | Pure: bridge writes as patches applied to the newest tracker in a transaction; echo fingerprint (tested) |
| `src/bridge/itSnapshot.ts` | Pure: what the webapp already knows of IT; the bridge's own IT changes fold into it (tested) |
| `src/bridge/quietRunner.ts` | Pure: IT saves handled once IT is quiet (300 ms), one run at a time (tested) |
| `src/bridge/BridgeStatusView.ts`, `ShareInitiativeModal.ts` | Sidebar status view, connect modal |
| `src/bridge/TrackerPaneButton.ts` | Bridge button in IT's pane header (Obsidian `view.addAction`, IT untouched) |
| `src/bridge/reconnect.ts` | Pure rule: one-click reconnect only to the last tracker, within 12 hours (tested) |
| `src/bridge/connectChoices.ts` | Pure helpers for the connect window: tracker order, preselection, labels (tested) |
| `src/selftest/BridgeSelfTest.ts` | Command "Run bridge self-test": plays webapp and DM in a webapp test copy only (`isTestCopy` + "TEST - " name), writes the note `Bridge self-test.md` |
| `src/update/updatePlan.ts` | Pure self-update rules: newer release only, never while the bridge is connected, download check, when a background check is due (`isCheckDue`, real clock so sleep counts) (tested) |
| `src/update/SelfUpdater.ts` | Self-update (replaces BRAT): at startup, every 6 hours and Wednesday 19:30 (game night) while the bridge is off, a minute after a disconnect when an update waited, and via "Check for updates", downloads the latest GitHub release, writes the plugin folder, reloads the plugin |
| `src/selftest/checks.ts` | Pure self-test helpers: test-campaign guard, order compare, report (tested) |

## Commands

| What | Command |
| --- | --- |
| Watch build | `npm run dev` |
| Production build (type check + bundle) | `npm run build` |
| Build and copy into Tim's vault (checks the copy) | `npm run vault` (vault: `OBSIDIAN_VAULT`, else `<drive>:\Obsidian\highway-vault`) |
| Tests | `npm test` |
| Release | see the `plugin-release` skill |

If git refuses with "dubious ownership" (the desktop folder was created on another PC), use `git -c safe.directory=<this folder> ...`.

## Rules

- **Webapp is the source of truth** for player characters (HP, AC from D&D Beyond sync); IT is the source for monsters added in Obsidian. Never let a sync echo bounce back, and never ignore changes for a time window instead: the bridge's own IT changes go through `asOwnITChange`, its tracker writes through `commitPatch` (transaction), and webapp updates wait while an IT change is on its way (see the top of the manager).
- **Link by id, not name**: IT id ↔ webapp `obsidianId`. Names are only a fallback for the first match (full name, or first name when unique).
- Keep matching and mapping logic pure (in `linking.ts` / `fieldMapping.ts`) and covered by `tests/`.
- IT internals (Svelte stores) can change with IT updates: keep all IT access inside `itPluginAccess.ts`.
- **Tim tests from a page, not from a file** (Tim, 27-12-2026): https://claude.ai/artifact/GawzXc12zUomZkfviTmMam. Every test he has to do himself goes there, by subject and priority; what an agent can check goes to `docs/agent-tests.md`. How to read, change and clear the page: `~/.claude/ai-setup/testing-format.md`; its address for the tools: `docs/test-page.json`. `docs/TESTING.md` is a copy written by a script: never edit it by hand. Codex and Antigravity: put a wish under "For Tim's page" in `docs/agent-tests.md`. This repo is public: no names, private details or words of Tim in the tests or the history.
- **Newest build before every hand test:** before asking Tim to test anything in Obsidian, make sure his vault runs the code being tested: `npm run vault` for unreleased code (then he reloads the plugin), or a release (the plugin updates itself at startup; settings > "Check now" forces it). Name the build (date and time, or version) in the test on the page (`where`, or the note of its section). If the test also needs webapp changes, they must be deployed first; say so.
- Webapp-side changes (Firestore rules, initiative functions) follow the webapp `AGENTS.md`.
- Obsidian plugin basics: register listeners with `this.registerEvent`/`registerInterval` so they unload cleanly; no network calls beyond Firebase and the GitHub releases API (self-update); `main.js` is build output (git-ignored).

## Git

Work on `develop`. Merging to `main` with a new version in `manifest.json` publishes a GitHub release (`.github/workflows/release.yml`). Only with Tim's OK. Commit messages carry the details; no file version headers needed.

## Focus, skills, writing

- At session start name the top open items from `docs/STATUS.md`. When a new idea comes up mid-task, ask **"Now, or park it in the backlog?"** (small same-area fixes excepted); parked ideas go to the Inbox in `docs/STATUS.md`.
- Skills: `plugin-release`, `plugin-wrap-up` (`.claude/skills/`; Antigravity loads them through `.agent/skills.json`). Fix a skill as soon as it proves wrong; propose one when a routine repeats.
- End of a session: run the `plugin-wrap-up` skill (STATUS, test lists, history, newest build in the vault, commit, kickstart prompt for the next chat).
- Tim prefers plain English, short sentences, dates as DD-MM-YYYY.
