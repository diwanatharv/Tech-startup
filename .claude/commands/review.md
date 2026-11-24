---
description: Self-review the current uncommitted diff before commit
---

Review the current uncommitted changes.

## Checks
1. Does the code match the related spec in `specs/`? Any drift?
2. Does it follow `.claude/rules/code-style.md`?
3. Security: inputs validated via Pydantic / zod, no secrets in code, no stack traces leaked.
4. Tests: new code has tests; existing tests still pass (run them if uncertain).
5. No TODO comments, no dead code, no `console.log`, no `print` left over.
6. Types: no `any` in TS; type hints in Python.
7. Performance: no N+1, no accidental O(n^2) over `items`, no synchronous network in hot path.

## Output
One line per finding. No praise. No summary of what changed. Only actionable findings.

Format: `path:line: <emoji> <severity>: <problem>. <fix>.`

Severity: 🔴 critical | 🟡 warn | 🟢 nit

If nothing worth flagging: print a single line `No findings.` and exit.
