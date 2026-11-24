# packing-app

Packing & Load Optimization — monorepo.

- `CLAUDE.md` — project overview and Claude Code workflow (read first).
- `specs/` — feature specs (spec-driven development).
- `.claude/rules/` — code style, testing, security, API, engine, frontend.
- `.claude/commands/` — custom slash commands (`/spec`, `/implement`, `/review`).
- `apps/web/` — Next.js 15 frontend (to be scaffolded).
- `apps/api/` — FastAPI backend (to be scaffolded).
- `packages/types/` — shared types generated from OpenAPI (to be scaffolded).

## Quick start (after scaffolding)
```
pnpm install
turbo run dev
```
