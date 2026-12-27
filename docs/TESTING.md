# Tests for Tim

**The page is the list: https://claude.ai/artifact/GawzXc12zUomZkfviTmMam**

This file is a copy, written by a script. Do not edit it: change the page (how: `testing-format.md` in Tim's `ai-setup` repo).

## Updating by itself

Release 0.9.4 or newer.

- [ ] **The update on your own PC** (First, 2 min, PC) `update-own-pc`
  Restart Obsidian and wait 10 seconds.
  - Is there at most one update notice, and does the plugin stay loaded?
  - Settings, Check now: does it say up to date, with 0.9.4 or newer?
  - Is the bridge button there in the initiative tracker's pane?
- [ ] **The update on the DM's PC** (First, 5 min, The DM's PC) `update-dm-pc`
  If the plugin does not load there at all (a 0.9.1 crash), tell Claude: three files must be copied once.
  1. Restart Obsidian and wait 10 seconds.
  2. Open the plugin's settings.
  - Do the settings show 0.9.4 or newer, and did the notice come only once?
- [ ] **An update while Obsidian stays open** (Waits, 2 min, Both PCs) `update-background`
  Waits for the next release; Claude says when. Leave Obsidian open with the bridge off.
  - Did one update notice come by itself: within 6 hours, or on Wednesday around 19:30?
  - Did it ever come at a bad moment?

## Turn order with ties

First run Ctrl+P, "Run bridge self-test (test campaign)". It checks the rules; you judge how it works in your hands.

- [ ] **Drag a tie in Obsidian** (Soon, 5 min, PC) `order-ties`
  The initiative tracker, connected to a TEST campaign, with the webapp's tracker next to it.
  1. Give a monster the same initiative as a player and drag it above the player.
  2. Drag a player between two monsters with another initiative.
  3. In the webapp, add a monster with the same initiative as the tie.
  4. Start combat and drag a creature from below the active one to above it.
  - Do both sides keep the order you made, and does the turn stay on the same creature?
  - Does the new monster land where you expect it (below your tie)?
- [ ] **Order a tie in the webapp** (Waits, 2 min, PC) `order-webapp`
  The webapp's tracker of the TEST campaign: drag inside a tie group, click Accept, reload the page.
  - Does your order hold?
  - Is it clear that you can do this?
