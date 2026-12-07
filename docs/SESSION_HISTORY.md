# Session history

Short log for troubleshooting. Newest first, 3 to 6 lines per session; details in commit messages. Earlier plugin history is in the webapp repo, git tag `ai-prompting-legacy` (`.AI_PROMPTING/SESSION_HISTORY.md`).

## 07-12-2026 - Background update checks (0.9.4)

- Obsidian stays open for days (laptop asleep), so startup-only checks missed releases. Now: clock looked at every 5 min, check when 6 h passed, and always at Wednesday 19:30 (game night 20:15). Real clock, not a countdown: timers stop during sleep. Never while the bridge is connected.
- An update that waited for the bridge is now checked a minute after disconnect (was: next restart).
- Pure `isCheckDue` and `lastWeeklyMoment` in `updatePlan.ts`; 110 tests. Released 0.9.4. Not seen: a background update in Obsidian (sitting M, needs the next release).

## 07-12-2026 - Self-update test releases (0.9.1-0.9.3)

- 0.9.1 (no code changes) to test the self-update: download and reload worked, then the reloaded plugin crashed in the bridge button: the IT pane was a deferred view (no `contentEl`). The crash stopped the plugin and so the updater. 0.9.2: deferred panes skipped, bridge setup and button refresh wrapped in try/catch.
- 0.9.2 then reinstalled itself every ~20 s: `disablePlugin`/`enablePlugin` keeps the manifest Obsidian read at startup. 0.9.3: installed version = newest of running and on-disk manifest, no version installed twice per session (sessionStorage), `app.plugins.loadManifests()` before the reload.
- Gotchas: right after a release, GitHub's download URL can answer "Not Found" for a minute (the updater then changes nothing). Always test an updater change with a real next release before a game.
- Verified by Claude: Tim's running Obsidian installed 0.9.3 itself at 08:18 and stopped writing files. Not seen: plugin loaded on 0.9.3, DM's PC (sitting L3/L4). 101 tests.

## 05-12-2026 - Self-update instead of BRAT (0.9.0)

- BRAT once failed to update the DM's plugin before a live session. The plugin now checks the GitHub releases API at startup, downloads and checks the files, writes them and reloads itself (`src/update/`). Never while the bridge is connected; never to an older or equal version, so dev builds in the vault stay. Switch and "Check now" in settings.
- AGENTS.md now allows GitHub API calls besides Firebase. Release and wrap-up skills no longer mention BRAT.
- 97 tests + build passed, released 0.9.0 (main `f79aea5`). Install and reload inside Obsidian not seen yet: sitting L (L3 needs the next release).

## 23-10-2026 - DM tie order released (0.8.0)

- Webapp: lint, 321 unit + 112 function tests, build passed; develop merged to main (`f8eeaa2`), Hosting deploy green, live bundle contains "DM Order" and `tieOrder`. No rules or functions deployed.
- Plugin: 85 tests + build passed, `npm version minor` → 0.8.0, main `848498f`, GitHub release has main.js, manifest.json, styles.css. Sitting K handed to Tim.

## 23-10-2026 - DM tie order (built, not released)

- A drag in IT keeps creatures where dropped, players too. New webapp field `tieOrder` {init, rank} instead of reusing `tieBreaker` (a random d20 everyone has; moving it up would break the modifier rule). Valid only while `init` matches, so initiative edits clear it by themselves.
- Tim's choices: a dragged player keeps IT's initiative (typed edits still jump back); a newcomer to an ordered tie goes last; the webapp's own tie tool writes `tieOrder` too.
- A drag is recognised by `manualOrder` changing (now in the IT snapshot). `applyPatch` keeps the turn on the same combatant when the order changes.
- Gotchas: the webapp tie tool only shows for exact player-vs-player ties; its "Accept All" used to flip the order. Several plugin files are CRLF, others LF.
- Also: DEX score for creatures from IT, ascending-sort warning, version headers dropped. 85 plugin tests, webapp 321 + e2e TO1 pass. Merged to develop in both repos; release order webapp first, then plugin 0.8.0.

## 22-10-2026 - Sitting J done, no hand tests open

- J3-J4 (offline notice, HP sent again after wifi is back) passed: sitting J and 0.7.0 are fully hand-tested. No plugin hand tests open.
- Webapp sitting I (Show HP in the sort debugger) passed too, marked in `wildshape-tracker`. Webapp sitting C (council rerun) is still open; it doesn't concern the plugin.
- Next: DM tie order (top of the Inbox), cross-repo, plan first.

## 22-10-2026 - Sitting J1-J2, Show HP in the webapp

- J1 and J2 passed on 0.7.0. Edge case: very fast drags can still break sync. Feedback: a DM drag inside a tie should win and be remembered; parked in the Inbox (needs the webapp sort to change too). Monsters from IT carry no DEX (IT keeps only the modifier); harmless.
- TESTING.md rule: "Before you start" only holds Tim's own checks; agent steps (`npm run vault`) never appear there. Wrap-up skill updated to match.
- Webapp: the sort debugger got a "Show HP" switch (off on every open) so J4 can be checked. Released; the first deploy failed on firebase-tools 15.34.1 (403 on serviceusage). Pinned, then Tim gave the GitHub deploy account "Service Usage Consumer" and the pin was removed (main e36c671).

## 21-10-2026 - Drag fix, release 0.7.0

- Sitting J1 (self-test on the 16:44 build): 23 passed, A5 skipped (Tim deleted his test character to test the webapp's new delete). J2 failed: Ogg dragged from 4 to 20 in IT stayed unseen until the next turn, then went back to 4.
- Cause: IT 13.0.18's drop handler sets the tracker store directly (`store.set`) and fires no `initiative-tracker:save-state`. Fix: `itAccess.onStoreChange` subscribes to the store and schedules the same quiet run. Self-test R5/R6 drag via `dragCreature`, a copy of IT's drop handler.
- Released 0.7.0 at Tim's request before J2-J4 ran on the new build (still open in sitting J). 72 tests and build passed.

## 21-10-2026 - Sync reliability (develop, not released)

- Tim approved the three parts, built in the order 2, 3, 1 (one commit each). (2) `quietRunner.ts`: IT saves handled after 300 ms of quiet, never two runs at once. (3) `patch.ts`: every bridge write is a field patch applied to the newest tracker in a transaction, via `commitPatch` (link pass too). The webapp already used transactions, so no rules change.
- (1) Echo windows removed. The bridge's own IT changes run in `asOwnITChange` and fold into the IT snapshot (`itSnapshot.ts`). Its own writes are remembered as "read → wrote" fingerprints, and a matching webapp update is skipped. Webapp updates wait while an IT run is pending.
- Decisions: transactions fail offline (notice, resent with the next IT change). Self-test-only hook `beforeTrackerWrite`. Turn/death/revive from the webapp only act when IT differs.
- Gotcha: an IT run must snapshot IT at its *start*: a snapshot after the write swallows DM edits made during it. Two quick DM turn clicks were the reason for the fingerprint echo check.
- Self-test R1-R4 added (not yet run: needs Tim's vault). 72 unit tests and build pass; build copied to the vault. Sitting J.

## 21-10-2026 - Testing cleanup

- Tim passed sitting I (0.6.0: a player added back keeps HP, max HP and AC). Sitting D (webapp crash checks from 27-09-2026) dropped: it never belonged here, and Tim has seen no such crashes since. No open hand tests.

## 21-10-2026 - Release 0.6.0

- Released 0.6.0 (minor: new features since 0.5.2): bridge button, one-click reconnect, connect window redesign, new encounter, players added back. 52 tests and build passed; DM updates via BRAT.
- New `npm run vault` (`copy-to-vault.mjs`): build, copy main.js/manifest.json/styles.css into the vault, check the copy. Rule in AGENTS.md: run it before every hand test (stale vault builds fooled a test earlier today). New skill `plugin-wrap-up` holds the end-of-session steps.
- AGENTS.md: end of a session now includes a kickstart prompt for the next chat (same rule as the webapp wrap-up skill).

## 21-10-2026 - A player removed in IT comes back

- Tim passed sitting G. Feedback: the DM can remove a PC in IT by accident; the webapp keeps it (correct), but IT loses it.
- Now: `removal.playersToRestore` finds the webapp PCs of removed IT players (player summons left out: dismissing one is normal); the manager adds them back via `handleNewCombatantFromFirestore` (webapp HP and initiative, first name) with a Notice. Runs in both the normal and the echo-window save path.
- Gotcha: the removed id is dropped from the IT snapshot at once, so the save-state that follows the re-add does not restore it twice. The re-add runs in a `setTimeout(0)`, outside IT's own event.
- Self-test D3 now also checks the player is back in IT with a new linked id. Build copied to the vault; sitting H.
- Tim passed sitting H, but the player added back had no HP in IT. Cause: PC HP/AC come from the character sheet listener, which only pushes on first load or a change. Fix: `handleNewCombatantFromFirestore` sends the cached sheet (`pcCharacterData`) for any creature it adds. New self-test step D3.1 removes the real campaign character and checks its HP comes back.
- Connect window: Tim found the prefilled date-time name unclear. Now an empty field ("Name (optional)") with the date and time as grey placeholder, focused when New tracker is preselected; empty means the date and time are used.

## 21-10-2026 - New encounter: players removed, new tracker by itself

- Tim passed sittings B, C and E. Feedback: IT's "New encounter" keeps the players with last fight's initiative.
- First fix kept the players and cleared their initiative (it looked buggy, but the vault still ran the old build). Tim's call: always remove them, because the webapp adds the adventuring party in one click, and the bridge brings those PCs into IT (first names, linked by id).
- Now: after the disconnect `itPluginAccess.removePlayers()` empties IT of players. Also on IT's `start-encounter` event. Tim passed it (sitting F).
- Gotcha: Tim's first test still showed the players because the vault (`D:\Obsidian\highway-vault\.obsidian\plugins\highway-dnd-tools`) still had the 14:43 build. After `npm run build`, copy `main.js`, `manifest.json` and `styles.css` there, then reload the plugin.
- Then: New encounter while connected no longer shows a button; main.ts `startTrackerForNewEncounter` creates and connects a new tracker right away (forgets the old one for the pane button). New build copied to the vault; sitting G.

## 21-10-2026 - Review, bridge button in the IT pane

- Code review: structure sound; main weak spot is time-based echo suppression (real changes in the 2 s window are lost) plus parallel IT-save writes (drag-and-drop issue). Parked in the Inbox as "sync reliability".
- New: bridge button in IT's pane (`TrackerPaneButton.ts`), IT's code untouched. First via `view.addAction`, but a pane in the sidebar has no header (where the DM keeps IT), so it now sits first in IT's own icon row (`.buttons > .clean`, selector in `itPluginAccess.ts`), built with `ExtraButtonComponent` like IT's icons. A MutationObserver puts it back when IT redraws; header only as a fallback after 3 s.
- One-click reconnect (`reconnect.ts`, tested): only to the last tracker, only within 12 h of the last connect, so next week's fight is never merged into last week's tracker. The self-test's test tracker is never remembered.
- New encounter: the manager calls `onNewEncounter`; main.ts clears the last tracker and shows a sticky notice with "Create a new webapp tracker for this encounter".
- Tim confirmed the button works in the sidebar.
- Connect window redesigned: one radio list (new tracker with editable name first, then existing trackers newest first with "updated ... ago" and a "last used" badge), campaign + IT summary on top, button text says what happens, double-click connects. Preselection uses the same 12 h rule as the pane button. Pure helpers in `connectChoices.ts` (tested); tracker names now `Combat DD-MM-YYYY HH:MM`. Rest of sitting E not tested yet.

## 21-10-2026 - Self-test runs, fixes, release 0.5.2

- Run in Obsidian: 16 passed, C1 + A3 failed, A5 skipped. Cause: the TEST campaign is a copy of Arc van Noah, whose real character is "Ogg of the Cragmaw tribe", the same name the self-test used for its made-up PC. C1 then read the real Ogg's link; on reconnect the made-up Ogg got its full name (clash with "Ogg the Younger") and IT showed the name twice.
- Fix: made-up PCs are now "Zorvath of the Selftest clan" / "Zorvath the Younger", and C1/D3 find them by webapp combatant id instead of name. Bridge code unchanged.
- A5 skip (permission-denied on the character doc): webapp rules let only the owner (`uid`) update a character, nothing to do with D&D Beyond. The self-test now picks a campaign character owned by the plugin's account for its PC (A5 runs), and skips A5 with a clear reason otherwise. Tim added "TEST - HP TESTER" to the TEST campaign: 19/19 passed.
- Released 0.5.2 (main `afeb39a`, tag `0.5.2`).
- Second run: 18 passed, A5 skipped. "Selftest Stranger" in IT but not the webapp is step E5 (a player without a campaign character stays Obsidian-only), by design.

## 21-10-2026 - TESTING.md in sittings, bridge self-test (not released)

- `docs/test-plans/` (3 overlapping files) replaced by one `docs/TESTING.md` in sittings, with the "How to write a sitting" rules from the webapp and Loadout Manager.
- New command "Run bridge self-test (test campaign)" (`src/selftest/`): clears IT, adds test creatures, creates its own tracker, plays the webapp by writing to it like the webapp does and the DM through IT's store, checks 18 steps, writes the note `Bridge self-test.md`. Deletes its tracker when everything passed.
- Safety: refuses unless the campaign has `isTestCopy: true` and a "TEST - " name (test copies have their own character copies, so A5 may change a test character's HP and puts it back). Asks before clearing IT. Each step waits 3 s first, past the bridge's 2 s echo window.
- Decided against Playwright-style flows (Obsidian is a desktop app) and a fake IT on the emulator (it wouldn't test the real IT access). Not run in Obsidian yet; 39 unit tests pass, build clean.

## 07/08-10-2026 - Bridge 0.5.1 (released)

- Released 08-10-2026: main `4841d98`, tag `0.5.1`, GitHub release with main.js, manifest.json, styles.css. `package.json` version now matches the manifest (was 0.1.9); release skill updated for that.

- Found: removing a creature in IT did nothing in the webapp (monster stayed alive and was re-added to IT on the next connect). Now removed monsters/allies get `isDead` + `deathRound` (`removal.ts`), also during the echo window; PCs and player summons never die this way; dead monsters are not re-added on connect; reviving one in the webapp adds it back.
- Fake 1000/999 initiatives replaced: IT gets the real value plus `manualOrder` = webapp position (`ordering.ts`; IT 13.0.17+ sorts initiative, then manualOrder). IT doesn't save manualOrder, so it is reapplied on every webapp change. Old fake values are still ignored.
- With real numbers, monster initiative edits in IT now sync to the webapp; the bridge then writes `sortIndex` itself with a copy of the webapp sort. Player initiative edits in IT are put back (webapp owns PCs).
- PCs added from the webapp show by first name in IT unless another PC shares it (`itNameFor`); lookup by first name via `findCreatureFor`. New test file `tests/bridgeRules.test.mjs` (30 tests total).
