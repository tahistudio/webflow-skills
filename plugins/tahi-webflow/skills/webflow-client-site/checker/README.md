# Fidelity checker (webflow-client-site add-on)

Node + Playwright check of a built page against its Figma frames, per section and per breakpoint. How to use it in a build: `../references/fidelity-gate.md`.

| File | What |
|---|---|
| `fidelity.mjs` | CLI: `spec`, `png`, `init`, `map`, `run`, `status`, `dashboard`, `waive`, `close` |
| `figma-spec.js` | Read-only script for the Figma MCP `use_figma` tool; one breakpoint frame per call |
| `gate-hook.mjs` | Claude Code hook (registered by the skill frontmatter): saves specs, protects `.fidelity/` and the gate markers, blocks "done" |
| `lib/measure.js` | Runs in the page: finds each Figma text, measures type and both its cap-top and line-box position |
| `lib/compare.js` | Tolerances and checks |
| `lib/state.js` | `.fidelity/state.json` plus the gate markers in `~/.claude/fidelity-gates/` (fail closed) |
| `test/run-fixture.mjs` | `npm test`: pass case, deliberate failure, hook behaviour, trim readings, missing elements, controls |

Setup on a new machine: `npm install` here (Playwright 1.65.0 uses Chromium build 1254; `npx playwright install chromium` if it's missing). Node 20 or later.

Exit codes for `run`: 0 all pass or waived, 2 gate closed, 1 error.
