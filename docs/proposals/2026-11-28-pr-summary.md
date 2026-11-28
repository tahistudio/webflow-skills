# PR: UI and UX skills, from research (branch `design/ui-ux-excellence-research`)

Not pushed. Ready to open as a PR on Liam's yes.

## What and why
Research into how Anthropic, v0, Lovable, Cursor, Figma Make, shadcn, Vercel, Linear, Stripe and the critique-loop papers get agents to good UI ([research](../research/2026-11-28-ai-ui-ux-excellence.md), [sources](../research/2026-11-28-ai-ui-ux-sources.md)). Our gap wasn't rules, it was the check: no scored critique by a fresh critic before done, no UX step at the brief, no design plan tested against the defaults.

## Changes
- **New `tahi-design:design-critique`**: fresh screenshots at 1440 and 390, a contact sheet beside the live site and references (`scripts/contact-sheet.mjs`), a six-row rubric with pass marks per craft level, a critic who didn't build it, at most 3 rounds, a verdict file the log links to.
- **New `tahi-design:ui-craft`**: design plan before code (palette, type roles, two layout structures, the one memorable thing, named reference sections), a test against the generic defaults, craft rules with numbers, reference sets.
- **New `tahi-design:ux-critique`**: the UX brief card before design or build; a short heuristic critique after, capped at 10 findings.
- `design-qa`, `design-consistency`, `design-partner` link to them; 3 rows added to `ai-tells.md`.
- 3 new evals (results in the CHANGELOG entry).
- Agent and PM edits as paste-ready proposals only: [design-agents proposal](2026-11-28-design-agents.md).

## To install (Liam's yes)
1. Merge, then on each login: `claude plugin install tahi-design@tahi-studio` (or update it if installed). Nothing loads until this is done; it's still the audit's fix 1.
2. Apply the proposal sections 1 to 5 to `~/.claude/agents/specialists/*` and the PM skill (one session, backups first).
3. Optional, separate yes: the Stop-hook guard (section 6), warn-only for a week.
4. Create the private calibration file (section 7).

🤖 Generated with [Claude Code](https://claude.com/claude-code)
