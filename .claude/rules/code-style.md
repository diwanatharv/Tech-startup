# Code style

## TypeScript / React (apps/web)
- `strict` on in `tsconfig.json`. No `any`. Use `unknown` + narrowing.
- Function components only. No classes.
- Server Components default. `"use client"` only for interactivity, forms, 3D, hooks.
- File names: `kebab-case.tsx`. Component names: `PascalCase`.
- Import order: external → `@/` aliases → relative. Enforced by `@trivago/prettier-plugin-sort-imports`.
- Tailwind utilities first. No custom CSS unless unavoidable (store in `globals.css`).
- shadcn/ui primitives live in `apps/web/components/ui/` (generated — do not hand-edit beyond initial add).

## Python (apps/api)
- Python 3.12. Type hints mandatory. `mypy --strict` passes.
- Format with `ruff format`. Lint with `ruff check`.
- File names: `snake_case.py`. Class names: `PascalCase`. Functions/vars: `snake_case`.
- Pydantic models for every request and response.
- No bare `except`. Catch specific exceptions.
- Functions: one responsibility. Hard cap 40 lines; split if longer.

## Both
- Comments describe WHY, not WHAT. Code is the source of truth.
- No dead code. No commented-out blocks. Delete, don't comment-out.
- No TODO comments in merged code. Open an issue or a new spec instead.
