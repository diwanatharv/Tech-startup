---
description: Stage safe files, generate a Conventional Commits message from the diff, commit, and push to current branch
allowed-tools: [Agent, Bash]
---

Delegate this entire commit flow to the `commit-bot` subagent.

Invoke the Agent tool with:

- `subagent_type: "commit-bot"`
- `description: "Stage, commit, push"`
- `prompt`: pass along the user's extra context below, verbatim, after a short task directive.

Task directive to include in the subagent prompt:

> Stage safe files, compose a Conventional Commits message from the diff, commit, and push to the current branch. Skip `.env*`, credentials, keys, binaries > 5 MB. If the user included `--no-push` anywhere in their arguments, skip the push step. Report the commit SHA, the branch, files skipped (with reason), and the final message.

User-supplied extra context (may be empty — optional hints like scope, ticket ref, or `--no-push`):
$ARGUMENTS

When the subagent returns, surface the full report to the user — do not summarise it away. If the subagent refused (e.g., protected branch, secrets found), tell the user the exact reason and the next action they should take.
