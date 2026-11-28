# Getting AI agents to excellent UI and UX: what works, the evidence, what we lack

28 Nov 2026. Written for the `tahi-design` upgrade on branch `design/ui-ux-excellence-research`. Every claim with `[n]` is cited, dated and confidence-rated in the companion file [2026-11-28-ai-ui-ux-sources.md](2026-11-28-ai-ui-ux-sources.md) (all sources accessed 2026-11-28). Research by the `researcher` agent (three passes, primary pages read); synthesis, comparison and skill changes by Opus. No client names: this repo is public. The internal causes come from the private HQ design audit of 27 Nov.

## TL;DR

- **What works, ranked by how many independent sources back it:** short persistent design context; naming the AI defaults to avoid plus a concrete target; **rendering and looking before claiming done**; grounding in the real tokens and components with "don't invent"; named references, not adjectives; a plan and the user's job before code; **a separate critic, not the builder**; small rounds with a stop rule.
- **The evidence is thin but points one way.** Screenshot loops with a separate critic give modest, real gains: up to about +18% on a judge score over 3 rounds for the best case (a 14B open model), about +6% for Claude Sonnet by round 3, with diminishing returns; refining without a critic gave +1.5% [42]. Per-model figures are from the paper's tables as read by the researcher, not re-verified. Vision judges are fine on coarse quality and weak on small layout and ease of use [7][47][50], so measure details in code.
- **What we lacked:** the method for the check, not more rules. We had the tells list, tokens and Figma fidelity proof, but no scored critique loop with a fresh critic, no UX step at the brief, no design plan tested against defaults, and no concrete craft rules with numbers. Three new skills fill those gaps; agent edits are proposed, not applied.

## 1. What leading teams do

### Anthropic
- **The `frontend-design` skill was rewritten in 2026** (commits 2026-06-09 and 2026-09-03) [1][2]. It now: grounds design in the subject, audience and primary job; asks for a compact plan first (4 to 6 named hex colours, type roles, ASCII wireframes, principles), then reviews the plan against the brief and revises anything that's a default; names five clusters of AI output (cream and terracotta; near-black with one acid accent; broadsheet with hairlines; the SaaS card kit; template chrome such as eyebrows, middle-dot meta strings and trailing arrows); and ends with restraint and screenshot self-critique ("remove one accessory") [1].
- **The 2025 cookbook prompt conflicts with it**: it pushed layered gradients and atmosphere, which the 2026 skill now lists as tells [3][4]. Use the 2026 skill as the base.
- **Claude Code best practices**: "Claude stops when the work looks done"; demand evidence (a screenshot next to the mockup, command output) and enforce it with a Stop hook or a fresh-context reviewer [5].
- **Harness design for long-running apps** (2026-03-24): a generator plus a separate evaluator using Playwright, scoring design quality, originality, craft and functionality, calibrated with scored examples. Scores rose then plateaued; the evaluator was "still inclined to be generous", "missed small layout problems", and an untuned Claude "talked itself into approving". About 20x the cost of one pass [7].

### Prompt-to-app tools and editor rules
- No vendor publishes its production prompt [10] to [20]. What they document converges on three levers: a persistent rules file, a grounded component and token source with "don't invent", and a named direction instead of adjectives.
- **v0**: a design system is an "adapter, not a copy of your docs"; "If a component, prop, or token cannot be verified from the sources, v0 should not use it" [10]. Prompts name the surface, the context of use and the constraints [11]. Correctness is enforced by deterministic autofixers, not by prompting [13].
- **Lovable**: naming a style direction is "the fastest way to escape the default-UI look"; for new projects it asks what impression the app should give and can describe three directions before building [15].
- **Figma Make**: many short guideline files, imperative wording, list the only valid variants and forbid others [20]. **Cursor**: rules under 500 lines, "don't copy full style guides (use a linter)" [17].

### Design systems written for agents
- **Vercel's `design.md`** (an agent skill for their report sites) is the closest match to our "same section pattern reshuffled" problem: frame the reader's job, **compare two materially different structures before coding** (topology and density, not palette), then render, fix the highest-impact defect, re-render. Its anti-patterns include centred hero then card grid, repeated metric boxes, pills for ordinary metadata, cards in cards, identical layouts for unrelated questions, and a warning against over-correcting into a sterile black-and-white template [26].
- **Geist** gives each of 10 colour steps a job [25]; **Linear** generates themes from 3 inputs in LCH instead of 98 variables [28]; **Stripe** makes contrast follow from step distance [27]; **Carbon** has a fixed spacing scale with do and don't, and its MCP prompts say "don't accept invented components or props" [31][74]. The pattern: named roles, few steps, rules with numbers, enforcement by construction.
- **shadcn and Tailwind v4**: semantic token pairs (`primary` with `primary-foreground`), and Tailwind namespaces can be reset so off-system utilities simply don't exist [21][22][23]. Radix gives the accessibility behaviour so agents only style [24].
- **Google's DESIGN.md** (open spec, alpha, 2026-04-21): YAML tokens plus prose, with a `lint` CLI for broken references and contrast [33][34]. Atlassian's one inconclusive test found it weaker than their MCP or skill for production work and about 92% more tokens [103]. Good for tokens and direction, not as a component manual.

### Craft and UX rule sources
- Checkable numbers: WCAG 2.2 contrast 4.5:1 and 3:1, 24px target minimum, focus not obscured (2.4.11); focus appearance (2.4.13) is AAA, not AA [101][102]. Practical Typography: body 15 to 25px, line spacing 120 to 145%, line length 45 to 90 characters [91] to [94]. Refactoring UI's free material: 8 to 10 shades per colour defined up front, labels as a last resort, fewer borders, start with too much white space [81] to [85] (the paid book's scales are not quoted). Baymard: about 12 form elements in an optimised checkout, specific inline errors, keep entered data [88] to [90].
- By eye: Nielsen's 10 heuristics (last reviewed 2024-01-30) [87] and Laws of UX (30 laws; Doherty 400ms, Fitts, Hick, proximity) [86].

### Feedback loops and judges
- Gains are real but modest (abstract: up to 17.8% over three cycles) and fall off by round 3 [42][43]; 2024 models gained nothing from self-revision [41]. Edits can break regions that were already right, so re-check the whole page [58].
- VLM judges agree with humans about 60% pairwise, near chance on ease of use [47]; LLM critiques were rated valid 0.48 against 0.75 for humans [44]; but human designers agree with each other only at kappa about 0.3 [44]. Models favour their own output [49]. Vision models struggle with close or overlapping elements [50]. Claude downscales images to about 1568px on the long edge (2576px on the high-resolution tier) and Anthropic says to crop [69].
- Visual regression tools (Playwright `toHaveScreenshot`, Chromatic, Percy, Argos) guard against change from an approved baseline; they don't judge quality or match a design file [70] to [73].

### References and taste libraries
- Concrete references beat adjectives (about 7 sources) [3][4][11][15][37][38][39]. Only **Mobbin** and **Refero** offer official MCP servers (both paid) [104] to [107]; Page Flows, Godly, Land-book and Awwwards have no verified agent access [108][110]. A curated folder of dated screenshots does the same job for free (inference).

## 2. Evidence quality

| Kind | What we have |
|---|---|
| Measured | Screenshot-loop papers [41][42][43], judge reliability papers [44][46][47][49][50], Baymard [88] to [90], Atlassian's single test [103] |
| Standards | WCAG 2.2 [101][102] |
| Engineering reports | Anthropic harness [7][68], v0 engineering [13] |
| Opinion | Anthropic skill and cookbook before and afters [1][3][4]; every practitioner post, mostly from design-tool vendors [36] to [39][119] to [122] |
| Not found | How often agents call UI done when the render is wrong; judge accuracy on pixel-level spacing; any blind controlled test that a skill or rules file improves visual quality |

So: the critic loop and "measure in code" have measured support; the rest is consistent practice across many teams, not proof.

## 3. Our skills against this

| Tactic (rank) | Before 28 Nov | Gap | Now |
|---|---|---|---|
| 1 Persistent short design context | `design-consistency` tokens, `PROJECT.md` Design block, agents' "design bar" block | none in the skill; **loading** was the problem (audit cause 1) | unchanged; install is Liam's call |
| 2 Named defaults plus target | `ai-tells.md` (strong, already had the 2026 clusters) | missing Vercel's repeated metric boxes, cards in cards, sterile over-correction | 3 rows added to `ai-tells.md` |
| 3 Render and look before done | `design-qa` Proof of a match (Figma fidelity only) | no quality check for no-Figma work; no pass mark; no verdict file | **`design-critique`**: fresh captures, contact sheet, rubric, pass marks, verdict file |
| 4 Ground in real tokens, don't invent | `design-consistency`, drift audit, component inventory | enforcement by construction (lint, namespace reset) not in skills | proposed follow-up (dashboard lint ratchet is already an HQ item) |
| 5 References, not adjectives | references in `PROJECT.md`; studio craft bar | no reference sets per kind of work, no capture method | **`ui-craft`** `references/reference-set.md` |
| 6 Plan and job before code | `product-designer` process; `flows-and-states` (states in Figma) | no UX card in builder briefs; no plan tested against defaults; no two-structure comparison | **`ux-critique`** UX card; **`ui-craft`** design plan, generic test, two structures |
| 7 Separate critic | "builder never signs off its own match" (fidelity only) | no critic step for quality | `design-critique` names the critic per craft level and keeps the builder's self-praise out of the brief |
| 8 Short files loaded on demand | skills split by topic, references loaded on demand | fine; but long skill descriptions eat the listing budget | new descriptions kept short |
| 9 Small rounds, stop rule | none | | max 3 rounds, whole-page re-check, stop and escalate after 2 flat FAILs |
| 10 States up front | `flows-and-states` | fine | UX card lists states and hands them over |
| 11 Measure details in code | drift audit | not tied to the critique | `design-critique` uses drift audit and section crops; vision for composition |
| Concrete craft numbers | spread across agents and `design-consistency` | no single checkable list | **`ui-craft`** `references/craft-rules.md` |
| Short findings at QA time | contradiction: auditor "never cap" vs Liam's visible-first | | `ux-critique` caps at 10 unless commissioned; auditor change proposed |

## 4. What we shipped on the branch

- `plugins/tahi-design/skills/ui-craft/` (SKILL.md, `references/craft-rules.md`, `references/reference-set.md`)
- `plugins/tahi-design/skills/ux-critique/` (SKILL.md, `references/heuristics.md`)
- `plugins/tahi-design/skills/design-critique/` (SKILL.md, `references/rubric.md`, `scripts/contact-sheet.mjs`, tested on banded test images: one scale for every image, the fold crops at the right source height, writes HTML and PNG, refuses missing images)
- Links from `design-qa`, `design-consistency`, `design-partner`; 3 rows in `ai-tells.md`
- Evals: `critique-before-done`, `ux-card-before-design`, `craft-plan-not-default`
- Proposals (not applied): `docs/proposals/2026-11-28-design-agents.md` (ui-ux-auditor critique mode, product-designer, builders, the shared design bar, PM routing row, a Stop-hook guard, a private calibration file)

## 5. Still open

1. **Install** (`tahi-design` on every login): without it none of this loads. Same as audit fix 1.
2. **The guard**: rules alone have failed for this failure type; the Stop-hook check in the proposal gives the critique teeth.
3. **Calibration file**: the rubric is only as good as the accept and reject examples behind it. Seed it from the audit's examples, privately.
4. **Enforcement by construction** for code stacks: Tailwind namespace reset or an ESLint ratchet on raw hex, font sizes and radii; maybe `DESIGN.md lint` for tokens.
5. **Reference libraries**: Mobbin or Refero MCP only if someone will use them weekly; otherwise the curated `docs/qa/refs/` folder.
6. **Measure it**: share of visible-work LOG lines with a critique file, Liam's design comments per page per QA round, and critic PASSes later rejected.
