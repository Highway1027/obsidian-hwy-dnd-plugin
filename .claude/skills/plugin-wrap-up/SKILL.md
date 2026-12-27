---
name: plugin-wrap-up
description: End-of-session routine for the Highway DnD Tools Obsidian plugin - update STATUS, the test lists and SESSION_HISTORY, make sure the vault has the newest build, commit, hand on the next session. Use when Tim says wrap up, finish, end the session, or before a long break.
---

# Plugin session wrap-up

1. **docs/STATUS.md**: remove finished items, add new open work, update the "Now" lines and the date. Keep it short; it is read at every session start.
2. **docs/SESSION_HISTORY.md**: add one entry at the top, `## DD-MM-YYYY - <topic>`, 3 to 6 bullets: what changed, decisions and why, gotchas, what was released. Delete entries older than about two months.
3. **Tests**: read `~/.claude/ai-setup/testing-format.md` first. A check an agent can do becomes a row in `docs/agent-tests.md`; remove rows that passed. What only Tim can judge or do goes on his test page (address: `docs/test-page.json`), together with any wish under "For Tim's page". Give every answer of his a place, then write the copy `docs/TESTING.md` with the export script. Results: one dated line in `docs/TESTING_HISTORY.md`. Public repo: nothing private in them.
4. **Newest build in the vault**: if a test on the page needs code that is not in a release, run `npm run vault` yourself. The test then only says what Tim checks or does: which version and build he should see, and to restart Obsidian (a release installs itself at startup). No agent commands in it.
5. **Inbox** (in STATUS): for ideas parked this session, ask Tim in one line each: plan it, keep it, or drop it.
6. **AGENTS.md**: only if a rule, command or file changed (file table). Procedures belong in skills.
7. **Skills**: if a skill was wrong this session, make sure it is fixed; if a routine repeated without a skill, propose one.
8. `git status`: remove or ignore stray files (logs, screenshots, the self-test note).
9. Commit on `develop` with a descriptive message and push (`git fetch` first, push only `HEAD`). No merge to `main` (that is `plugin-release`).
10. Tell Tim in two or three lines what is done, what is open, and what is not verified.
11. **Hand-off**: when the next step is clear, write a short brief (topic, files to read first, the concrete first task, decisions not to reopen; a few lines, pointing to STATUS). In Claude Code, start the next session with it (`start_session`) and detach it to top level right away (`detach_session`), so it is a successor and not a nested child; then offer once to archive this session. In other tools: a kickstart prompt in a fenced `text` block, ready to paste. A side session started for parallel work never starts sessions or hands on a next session; it reports back to the session that started it. Skip it when the next step is unclear and say why.
