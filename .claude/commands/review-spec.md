---
description: Review a spec file in specs/ for completeness, quality, and readiness to implement
allowed-tools: [Agent, Read]
---

Delegate this spec review to the `spec-reviewer` subagent.

Invoke the Agent tool with:
- `subagent_type: "spec-reviewer"`
- `description: "Review spec"`
- `prompt`: the directive below with the spec path from the user's argument.

Directive:

> Review the spec at the path provided below. Check all mandatory sections, quality per section, cross-cutting concerns (security, accessibility, performance, analytics). Return a structured report with Verdict, Score, Blockers, Warnings, Open questions, and Nits. Do not edit the spec file.

Spec path:
$ARGUMENTS

When the subagent returns, surface the full report verbatim to the user. If the path is empty or the file does not exist, surface that error and suggest `specs/` paths from a `ls specs/` listing.
