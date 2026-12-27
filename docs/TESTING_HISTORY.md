# Testing history

Newest first, one dated line each.

- 27-12-2026: Tim's tests moved to his own test page. Sitting K: K1 (self-test) is in the note above the tests, K2 to K5 are `order-ties`, K6 is `order-webapp`, K7 is a row in `docs/agent-tests.md`. Sitting L: L3 is `update-own-pc`, L4 is `update-dm-pc`. Sitting M: M1 and M2 are `update-background`, M3 is a row in `docs/agent-tests.md`. Nothing was dropped, and none of them passed yet. The older results below come from the old TESTING.md.
- 07-12-2026: 0.9.3 released; Tim's running Obsidian installed it by itself at 08:18 and the
  loop stopped (no more file writes, checked by Claude). Plugin loading not seen yet: L3.
- 07-12-2026: L3 on 0.9.2: update loop (0.9.2 reinstalled every ~20 s, old manifest in
  Obsidian's memory). Fixed in 0.9.3.
- 07-12-2026: L3 on 0.9.1 failed: the update itself worked, but the reloaded plugin crashed
  (IT pane not loaded yet, bridge button). Fixed in 0.9.2; a bridge error can no longer stop
  the plugin and the updater from loading.
- 07-12-2026: L1 and L2 passed (0.9.0 says "Up to date", removed from BRAT, plugin still on).
- 21-10-2026: self-test built (on `develop`, not released). It checks old steps A1-A5, B1-B4, C1-C4, D1-D5 and E5 by itself.
- 21-10-2026 first run: 16 passed. C1 and A3 failed because the test's made-up "Ogg of the Cragmaw tribe" had the same name as the real character in the TEST campaign (a test bug, now renamed "Zorvath").
- 21-10-2026 second run: **18 passed, A5 skipped** (all bridge behaviour of 0.5.0/0.5.1 except player HP). A5 skipped because only a character's owner may change it, and no character in the TEST campaign is yours. Fixed: the test now uses one of your own characters when the campaign has one.
- 21-10-2026 third run (with Tim's "TEST - HP TESTER" in the TEST campaign): **19/19 passed**.
- 21-10-2026: sittings B (restart, IT's own buttons), C (DM's PC) and E (bridge button in the IT pane) passed. Feedback: after New encounter the players stayed in IT. Now removed.
- 21-10-2026: sitting F passed (New encounter removes the players).
- 21-10-2026: sitting G passed (New encounter creates a webapp tracker by itself). Feedback: a player removed in IT by accident stays gone from IT. Now added back (sitting H).
- 21-10-2026: sitting H passed. Feedback: the player added back had no HP in IT. Fixed (sitting I).
- 21-10-2026: sitting I passed (0.6.0: a player added back keeps HP, max HP and AC).
- 21-10-2026: sitting D (webapp crash checks from 27-09-2026) dropped: no such crashes seen since.
- 21-10-2026: sitting J on the 16:44 build: self-test 23 passed, A5 skipped (test character deleted). J2 failed: a drag in IT was only seen at the next turn. Fixed in 0.7.0 (bridge watches IT's store); J redone below.
- 22-10-2026: J1 and J2 passed on 0.7.0. Edge case: very fast drags one after another can still break sync. Feedback: a DM drag inside a tie the webapp already resolved should be kept and remembered, also when a new combatant with that initiative joins.
- 22-10-2026: J3 and J4 passed (offline notice, HP sent again after wifi back). Sitting J and 0.7.0 done.
