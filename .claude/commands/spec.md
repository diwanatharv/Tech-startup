---
description: Create a new feature spec in specs/
---

Create a new feature spec based on the user's request below.

## Steps
1. Enter Plan Mode first if not already.
2. Scan `specs/` for the next available 3-digit number.
3. Ask clarifying questions ONLY if truly blocking. Otherwise make reasonable calls.
4. Write the spec to `specs/{NNN}-{kebab-slug}.md` using this template:

```md
# {Feature name}

**Spec ID:** {NNN}
**Phase:** {A|B|C|D}
**Status:** Draft
**Author:** @Vishal
**Date:** {today ISO}

## Problem
What problem does this solve, in 2-3 sentences. Who benefits.

## Goal
Measurable outcome. e.g., "User can calculate container load in <5s without signup."

## Non-goals
What this spec explicitly does NOT cover.

## User flow
Step-by-step user interaction.

## Data model
Request/response shapes. Pydantic + TypeScript (from OpenAPI).

## API contract
Endpoints, HTTP methods, status codes.

## UI
Wireframe/mockup reference. Key components. Empty / loading / error states.

## Edge cases
Enumerate known edge cases and expected behavior.

## Tests
What must be covered (link to `.claude/rules/testing.md`).

## Done when
Checklist of concrete acceptance criteria.

## Open questions
Anything still unresolved.
```

5. Print the spec path and STOP. Do not implement until user flips `Status:` to `Approved`.

User request:
$ARGUMENTS
