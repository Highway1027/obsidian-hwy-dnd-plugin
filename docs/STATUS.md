# Status

Start here. Current state and open work only. Last update: 07-12-2026.

## Now

- **0.9.3** released 07-12-2026: **self-update instead of BRAT** (BRAT once failed to update the DM before a session). 5 s after Obsidian is ready the plugin asks GitHub for the latest release; if newer, it downloads main.js, manifest.json and styles.css, checks them, writes them (manifest last) and reloads itself. Never while the bridge is connected; never to an older or equal version (dev builds in the vault stay); never the same version twice per Obsidian session. Settings: "Automatic updates" switch and "Check now"; command "Check for updates". Tim removed it from BRAT (L1/L2 passed).
- **0.9.4** released 07-12-2026: **background update checks.** Obsidian stays open for days (laptop asleep), so besides the startup check the plugin now looks at the clock every 5 minutes and checks GitHub when 6 hours have passed, and always at Wednesday 19:30 (game night 20:15, a last update window). Real clock: a laptop that slept checks within 5 minutes of waking. Only while the bridge is off. An update that waited for the bridge is checked again a minute after the DM disconnects (before, it waited for the next restart). Rule `isCheckDue` in `updatePlan.ts`, tested. Seen working only at the next release (test `update-background`).
- **0.9.1-0.9.3 lessons:** 0.9.1 (test release) updated fine, then the reloaded plugin crashed on an IT pane Obsidian had not loaded yet (fixed in 0.9.2; bridge errors can no longer stop the plugin or the updater). 0.9.2 then looped: after a reload Obsidian keeps the old manifest in memory (fixed in 0.9.3: version read from disk, `loadManifests()` before the reload). Tim's running Obsidian installed 0.9.3 by itself and the loop stopped. A PC stuck on 0.9.1 needs the 0.9.3 files copied by hand once.
- **0.8.0** released 23-10-2026: DM tie order (`tieOrder`), webapp live the same day. **Release order: webapp first, then plugin** when both change. Tests: section "Turn order" on Tim's test page.
- **0.7.0** (sync reliability: quiet IT saves, patches in transactions, no echo windows, drags seen via IT's store) and **0.6.0** (bridge button, one-click reconnect, connect window, new encounter, players added back) passed their tests.
- **Next:** Tim's test page (link in `AGENTS.md`): the update on both PCs, then the turn order. The background update at the next release (can be timed for a Wednesday afternoon).

## Known issues

- Very fast drags one after another in IT can still break sync (seen 22-10-2026, edge case).
- A bridge write fails when offline (transactions don't queue). The DM gets a notice; the change is sent again with the next IT change.
- If assigning `obsidianId` to a webapp combatant fails, the name fallback breaks after a rename.
- Monsters "hidden until their turn": `isHiddenFromPlayers` is set, but the webapp only hides them in the public view (webapp backlog).
- The bridge assumes IT sorts high initiative first (IT's default). With "ascending" in IT the order is reversed; the bridge warns on connect.
- `ordering.ts` copies the webapp's sort (`src/components/initiative/combatUtils.js`, `getSortedCombatants`, `dmTieRank`). Change both together; the sort tests are copies too (`tests/ordering.test.mjs` here, `tests/combatSort.test.js` there).
- A drag is recognised by IT's `manualOrder` changing. If an IT update starts setting `manualOrder` by itself, the bridge would take that for a drag.

## Inbox

Ideas parked during a session, one dated line each.

- 21-10-2026: Small: split `main.ts` (1100+ lines, unrelated features).
