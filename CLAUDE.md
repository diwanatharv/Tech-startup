# packing-app

Monorepo for Packing & Load Optimization product. Web (Next.js) + API (FastAPI) + shared types.

## Stack
- Frontend: Next.js 15, TypeScript, Tailwind, shadcn/ui, react-three-fiber (3D)
- Backend: FastAPI, Python 3.12, py3dbp (packing engine)
- Monorepo: Turborepo + pnpm
- Hosting: Vercel (web), Railway (api) — Phase C onward
- Payments: Paddle — Phase C
- Auth: Supabase — Phase C

## Current phase
**Phase A** — Free Container Load Calculator. No auth, no DB. Shareable via URL params. See `specs/001-container-calculator.md`.

## Rules — read before coding
Load the relevant rule when touching the area. Keep this file small; detail lives in rules.
- `.claude/rules/code-style.md` — formatting, naming, imports
- `.claude/rules/testing.md` — pytest, vitest, playwright
- `.claude/rules/security.md` — validation, secrets, headers, rate limits
- `.claude/rules/api-conventions.md` — REST shape, error shape, OpenAPI
- `.claude/rules/packing-engine.md` — py3dbp wrapper contract, benchmarks
- `.claude/rules/frontend.md` — Next.js, shadcn/ui, 3D view

## Specs
Every feature starts with a spec in `specs/`. Never implement without one.
- `/spec <name>` creates a spec from a template.
- `/implement specs/NNN-name.md` builds from an approved spec.
- `/review` self-reviews the current diff before commit.

## Workflow
1. New feature → Plan Mode (`Shift+Tab Tab`) → `/spec feature-name`
2. User approves spec (edit `Status: Draft → Approved`)
3. `/implement specs/NNN-feature-name.md`
4. `/review` before commit

## Guardrails
- Don't add auth, DB, or payments in Phase A.
- Don't add features outside the active spec.
- Don't skip the spec step even for "small" changes — the spec is the contract.
- Prefer graph tools (code-review-graph MCP) before Grep/Glob for code questions.
