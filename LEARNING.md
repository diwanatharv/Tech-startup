# Claude Code Learning Plan — packing-app

Progress tracker. One concept at a time. Check off as done.

For every concept:
- **What** — one line
- **Why** — non-obvious benefit
- **When** — trigger scenario
- **Exercise** — hands-on task in this project
- **Status** — ⬜ pending | 🟡 in progress | ✅ done

---

## Level 1 — Basic (foundations)

### ✅ 1. CLAUDE.md + hierarchy
- **What:** Project-level markdown file Claude auto-loads every session.
- **Why:** Without it, Claude guesses stack, patterns, conventions. Guessing = inconsistent code. CLAUDE.md = compressed project onboarding.
- **When:** Every project. Day one. Before any code.
- **Hierarchy:** `~/.claude/CLAUDE.md` (global) → `project/CLAUDE.md` (project) → `project/subdir/CLAUDE.md` (nested). All load; nearest wins conflict.
- **Exercise:** Already done — see `CLAUDE.md`.

### ✅ 2. Slash commands + `$ARGUMENTS`
- **What:** `.claude/commands/<name>.md` files. Typing `/<name>` runs them.
- **Why:** Repeat workflow without retyping. Team-shareable (checked in). Reusable.
- **When:** Any task done 2+ times (commit, review, spec creation, benchmark).
- **Exercise:** Already done — `/commit`, `/spec`, `/implement`, `/review`.

### ⬜ 3. Permissions (`settings.json`)
- **What:** `.claude/settings.json` controls which tools/commands auto-allow, deny, or ask.
- **Why:** Default = prompt on every tool. Permission rules = fewer interruptions, faster flow. Deny list = hard safety.
- **When:** Setup time, then expand as you hit prompts. Run `/permissions` skill to curate.
- **Exercise:** Create `.claude/settings.json` with: allow common tools (Bash, Read, Write, Edit), deny `rm -rf /*`, `git push --force*`. Heredoc command given earlier.

### ⬜ 4. Plan Mode (`Shift+Tab Tab`)
- **What:** Read-only mode. Claude plans, you approve, then codes.
- **Why:** Prevents scope creep + "measure twice, cut once". Catches misunderstandings before any file write.
- **When:** Every non-trivial feature. Every refactor. Never skip for anything > 10 min of work.
- **Exercise:** Before implementing spec 001, enter plan mode and ask: "Plan the implementation of specs/001-container-calculator.md". Review the plan. Approve. Then implement.

### ⬜ 5. @-file references in prompts
- **What:** Type `@path/to/file.ts` in prompt — Claude reads it directly, no search.
- **Why:** Faster than Claude guessing where file is. Token-saving. Precise context.
- **When:** Whenever you know the exact file. Example: "@specs/001-container-calculator.md pe open questions resolve karo".
- **Exercise:** Open spec 001, type: `@specs/001-container-calculator.md me 4 open questions hain, inhe resolve karo`.

### ⬜ 6. Session control — `/clear`, `/compact`, `/resume`
- **What:**
  - `/clear` — wipe context, fresh conversation
  - `/compact` — summarize long context, keep key info
  - `/resume` — pick up previous session
- **Why:** Long sessions = bloated context = slower + hallucination risk. Compact every 50-100 messages. Clear between unrelated features.
- **When:** Hit a wall / Claude repeats mistakes = `/compact`. Switching feature = `/clear`.
- **Exercise:** After implementing spec 001, run `/compact`. Compare context usage before/after in status line.

---

## Level 2 — Intermediate (productivity multipliers)

### ✅ 7. Rules split (`.claude/rules/`)
- **What:** Split CLAUDE.md into domain files. Load on demand.
- **Why:** CLAUDE.md loads every turn. Big CLAUDE.md = every turn eats tokens. Rules load only when touched area is relevant.
- **When:** Any project with > 2 domains (frontend, backend, security, testing...).
- **Exercise:** Already done — see `.claude/rules/`.

### ✅ 8. Subagents (`.claude/agents/`)
- **What:** Specialized agent definition with own tools + system prompt. Spawned via `Agent` tool.
- **Why:** Isolated context — subagent's noise doesn't pollute main. Tool restriction — subagent can't accidentally do destructive stuff. Reusable workflow.
- **When:** Repetitive multi-step task (commit, review PR, benchmark, deploy, security scan).
- **Exercise:** Already done — `commit-bot`. Next: build `spec-reviewer`.

### ⬜ 9. Hooks (8 events, auto-run commands)
- **What:** Shell commands triggered on lifecycle events (`SessionStart`, `PostToolUse`, `Stop`, etc.).
- **Why:** True automation without asking Claude. Run tests on save, notify on completion, inject context — zero manual steps.
- **When:**
  - `PostToolUse` + `Write|Edit` matcher → auto-format files.
  - `Stop` → desktop notification when Claude finishes.
  - `UserPromptSubmit` → inject repo state.
- **Exercise:** Add `PostToolUse` hook that runs `ruff format` on `.py` and `prettier --write` on `.ts/.tsx/.md` after Write/Edit.

### ⬜ 10. Memory system
- **What:** Persistent markdown files Claude auto-loads next session.
- **Why:** Claude forgets everything between sessions. Memory = carry preferences, project state, past decisions forward.
- **When:** User says "remember X", or Claude learns something durable (preference, past incident, team pattern).
- **Exercise:** Already set up (`user_learning_claude_code.md`, `project_packing_app.md`). Add one: "remember: py3dbp wrapper tests use fixtures from conftest.py".

### ⬜ 11. MCP servers (external tool integrations)
- **What:** External tools Claude can call directly (Figma, Vercel, GitHub, Postgres, your API).
- **Why:** No more copy-paste between tools. Direct action = fewer context switches.
- **When:** Any workflow that touches an external system > 2x.
- **Exercise:** Use `code-review-graph` MCP (already connected) → run `semantic_search_nodes` on "container 3D rendering" to find relevant nodes.

### ⬜ 12. Image reading (paste screenshots)
- **What:** Drag/paste image in prompt → Claude sees it.
- **Why:** Share designs, errors, whiteboard sketches without describing. 1 image = 1000 words.
- **When:** Design feedback, error debugging, UI reviews.
- **Exercise:** Take a screenshot of competitor's load calculator (e.g., 3DBinPacking), paste it: "iska UX kya accha hai, hum kya alag karein?".

### ⬜ 13. Parallel tool calls
- **What:** Multiple tool calls in one message = run concurrently.
- **Why:** Read 10 files sequentially = 10 round-trips. Parallel = 1 round-trip.
- **When:** Independent operations (read 5 files for context, grep + list + status before commit).
- **Exercise:** Ask Claude to "explore the project structure" and watch — multiple Read/Grep in parallel is correct, sequential is wrong. If sequential, remind: "do these in parallel next time".

### ⬜ 14. Output styles (caveman, ponytail, normal)
- **What:** Response compression / behavior modes.
- **Why:** Caveman = ~75% fewer tokens. Ponytail = lazy senior dev mindset (less code bloat). Switch based on task.
- **When:**
  - Writing/debugging: ponytail (minimum code)
  - Fast chat: caveman
  - Teaching / docs: normal
- **Exercise:** Try `/caveman ultra` then `/caveman full` then `stop caveman`. Compare response size.

---

## Level 3 — Advanced (power users)

### ⬜ 15. Agent forking (background research)
- **What:** `Agent` tool without `subagent_type` = fork main thread for background task.
- **Why:** Research 3 things in parallel. Main context stays clean. Notification when done.
- **When:** "Find all callers of X" + "check deploy status" + "run security scan" together.
- **Exercise:** Ask: "Fork 3 agents: one researches Next.js 15 3D view best practices, one explores py3dbp API, one checks competitor pricing." Return summaries only.

### ⬜ 16. Worktrees
- **What:** `EnterWorktree` tool spawns subagent in a separate git worktree.
- **Why:** Work on 2 features simultaneously without branch-switch pain. Main thread continues feature A, agent in worktree builds feature B.
- **When:** Spec 002 draft while 001 still implementing.
- **Exercise:** Later — when 001 is in progress, spawn worktree agent to draft spec 002 (pallet calculator).

### ⬜ 17. Monitor + background bash
- **What:** `run_in_background: true` on Bash. `Monitor` tool streams logs.
- **Why:** Long-running commands (dev server, test suite, CI poll) without blocking turn.
- **When:** `pnpm dev`, `pytest tests/benchmarks/`, `playwright test`.
- **Exercise:** Start dev server in background + stream logs while continuing to code.

### ⬜ 18. Custom skills (`SKILL.md`)
- **What:** Reusable multi-step workflows invokable via `/<name>`.
- **Why:** More structured than slash command. Can bundle agents, hooks, rules.
- **When:** Patterns you reuse across projects (e.g., spec-driven dev, security review).
- **Exercise:** Convert `/spec`, `/implement`, `/review` trio into a packaged skill `spec-driven-dev` later (not urgent).

### ⬜ 19. Status line customization
- **What:** `/statusline` customizes bottom bar (git branch, cost, context %, model).
- **Why:** Awareness = better decisions. "Context 85% — compact soon."
- **When:** Setup once, benefit always.
- **Exercise:** Run `/statusline`, add git branch + context percentage + cost display.

### ⬜ 20. Keybindings
- **What:** `~/.claude/keybindings.json` customize.
- **Why:** Common actions = 1 keystroke. 10 sec × 100 times/day = big save.
- **When:** After you know which actions you repeat.
- **Exercise:** After you've used Claude Code 1 week, list top 3 repeated actions. Bind them.

### ⬜ 21. Scheduled tasks (`/loop`, `CronCreate`)
- **What:** Auto-run prompts on interval or cron schedule.
- **Why:** Poll CI, watch external state, periodic reviews — without you remembering.
- **When:** Deploy monitoring, scheduled security audits, weekly repo health check.
- **Exercise:** Set `/loop 15m /review` during active feature dev — periodic self-review.

### ⬜ 22. Fast mode toggle (`/fast`)
- **What:** Opus with faster output — not a downgrade.
- **Why:** Simple edits / iterations don't need full deliberation. Speed up loops.
- **When:** Known-small changes, well-defined spec. Not for new-feature architecture.
- **Exercise:** Toggle `/fast` during simple spec edits, compare response time.

### ⬜ 23. Permission classifier understanding
- **What:** Auto-safety layer. Blocks self-modification, risky bash, secret paths.
- **Why:** Prompt injection defense. Prevents escalation. Already blocked you 3x this session.
- **When:** Hit a denial — understand WHY blocked, not just workaround.
- **Exercise:** Try to edit any `.claude/agents/*.md` via Claude — observe deny. Add explicit `allow` rule, retry. Compare behaviors.

### ⬜ 24. Multi-agent delegation pattern
- **What:** Main thread coordinates multiple specialized agents.
- **Why:** Separation of concerns. Each agent = own system prompt + tool scope.
- **When:** Complex workflows (review → fix → test → deploy chain).
- **Exercise:** Later — build a `ship-feature` command that chains: `plan-bot` → `implementer` → `test-runner` → `pr-opener`.

---

## How to use this file

1. Pick next unchecked ⬜ item (top-down order).
2. Read What/Why/When. Ask Claude questions if unclear.
3. Do the Exercise yourself in this project.
4. Ask Claude "review karo" — get feedback.
5. Change ⬜ → ✅. Next item.

Jab stuck ho, Claude ko bolo: "learning plan #<number> pe stuck hoon, help". Specific concept hit karega, generic reply nahi.
