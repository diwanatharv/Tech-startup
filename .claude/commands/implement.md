---
description: Implement a feature from an approved spec
---

Implement the spec at: $ARGUMENTS

## Steps
1. Read the spec. If `Status:` is not `Approved`, stop and ask the user to approve it.
2. Enter Plan Mode. Draft an implementation plan listing every file to create/modify, with a one-line justification per file.
3. Load every rule in `.claude/rules/` relevant to the areas you will touch.
4. Present the plan. Wait for approval.
5. Implement in this order (fails fast on contract mismatch):
   - Shared types in `packages/types/` first (if any).
   - Backend endpoint + Pydantic models + tests in `apps/api/`.
   - Regenerate OpenAPI and `packages/types/src/api.ts`.
   - Frontend component + tests in `apps/web/`.
   - E2E Playwright test (web calls local API).
6. Run checks before reporting done:
   - `pytest apps/api/`
   - `pnpm --filter web test`
   - `pnpm --filter web lint`
   - `pnpm --filter web build` (catches SSR issues)
7. Update the spec `Status: Approved → Implemented` and append a `## Implemented` section listing files touched.
8. Recommend `/review` before commit. Do not commit without explicit user request.
