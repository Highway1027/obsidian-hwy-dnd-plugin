# Checks for agents

Checks a coding agent still has to do. Tim does none of these: he judges only what a human must (his test page, link in `AGENTS.md`). Format: `testing-format.md` in Tim's `ai-setup` repo.

Do first: nothing. Only in a TEST campaign, never the home campaign.
Already automated: `npm test`, and the bridge self-test in Obsidian (Ctrl+P > "Run bridge self-test (test campaign)", `src/selftest/BridgeSelfTest.ts`).

## For Tim's page

Wishes from agents that cannot reach the page (Codex, Antigravity): one line each, what Tim should judge and where. Claude moves them to the page.

- (none)

## Checks

| # | Check | Expected | Who | Where |
| --- | --- | --- | --- | --- |
| 1 | Webapp, a tracker with an ordered tie: gear > sort debugger (old step K7) | The "DM Order" column shows 1, 2 and so on for the ordered ties | Claude | Webapp, TEST campaign |
| 2 | "Check now" while the bridge is connected and a newer release exists (old step M3) | The message says it installs once the bridge is disconnected. About a minute after disconnecting it installs, never while connected | Claude | Obsidian, at the next release |
