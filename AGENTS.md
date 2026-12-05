# Workspace Agent Guidelines

All shared skills live in `skills/<name>/SKILL.md` and are mirrored to `.agents/skills`, `.claude/skills`, `.cursor/skills`, and `.windsurf/skills` so every AI coding agent uses the same catalog.

## Mandatory Skills by Domain

Read and apply the matching `SKILL.md` before writing or reviewing code in its domain:

| Domain | Skill | When to apply |
| :--- | :--- | :--- |
| Frontend & UI | `skills/anti-slop-frontend-design/SKILL.md` | HTML, CSS, JS/TS, React layouts, components, styling |
| Code quality (all languages) | `skills/human-code-craft/SKILL.md` | Writing, reviewing, or refactoring any source file |
| C & Makefiles | `skills/epitech-c-coding-style/SKILL.md` | Any `.c`, `.h`, or `Makefile` under `project/c_engine/` |
| Security audits & fixes | `skills/deep-security-auditor/SKILL.md` | Auth, API routes, SQL queries, static serving, inputs |
| Unit tests & coverage | `skills/incremental-test-runner/SKILL.md` | Adding or expanding test suites with coverage targets |
| Documentation | `skills/humanly-doc-craft/SKILL.md` | READMEs, specs, onboarding guides, changelogs |
| Pitch decks & slides | `skills/anti-slop-presentations/SKILL.md` | Slide decks, battle pitches, technical demos |

Additional workflow and hackathon skills are also available in `skills/` (including `token-governor`, `seed-data-forge`, `battle-pitch-forge`, `safe-branch-merger`, `metrics-viz-booster`, `systematic-debugging`, `test-driven-development`, `verification-before-completion`).

## Repository Boundaries

- Write application code exclusively inside `project/`.
- Do not edit or delete files in `skills/`, `scripts/`, `agent-configs/`, `*.sh`, or playbooks unless explicitly instructed by a maintainer.
- Check `sync/LIVE_BOARD.md` before modifying files to avoid conflicts with other active agents.
