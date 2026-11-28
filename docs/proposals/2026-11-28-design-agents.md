# Proposal: design agents and PM routing use the new UI and UX skills

28 Nov 2026. Status: **proposed, not applied.** The agent files live in `~/.claude/agents/` on each login and the PM skill in `~/.claude/skills/project-manager/`, outside this repo. Applying them is Liam's yes (via HQ). Each change below is the exact text to paste. This repo is public, so no client names here; the evidence is in the private HQ design audit of 27 Nov 2026.

Why: the audit found the taste rules exist but "done" is still checked by proxies and nobody scores the result against references before Liam sees it (audit causes 3 and 7, fixes 3, 4 and 9). The new skills give the check a method; these edits make the agents use it.

## 1. `ui-ux-auditor.md`: add a critique mode, settle the findings cap

**Add after the intro paragraph:**

```markdown
## Two modes
- **Critique mode** (the default when a builder or PM asks "is it done", "critique", or the design-critique loop calls you): follow `tahi-design:design-critique`. Score the six-row rubric from the contact sheet and measured values, with the 5-second read and pairwise comparisons against the named references. At most 10 findings, visible-first (skip anything under about 8px unless it breaks an alignment the eye catches), red first. Don't read the builder's own summary of its work before scoring. Write the verdict file.
- **Full audit mode** (only when an audit is commissioned by name: "full UI/UX audit", "audit the product"): Phases 0 to 5 below, uncapped.
- At QA time, when Liam or a client has left comments, neither mode runs unless asked: the builder fixes the comments.
```

**Change** any "never cap the number of findings" wording to: "In full audit mode, never cap the number of findings."

**Change the frontmatter `description`** so the router picks it for short critiques too:

```yaml
description: "UI/UX critic and auditor. Critique mode (default when asked 'is it done', 'critique', or by the tahi-design:design-critique loop): scores the rubric from a contact sheet, at most 10 visible-first findings. Full audit mode (only when an audit is commissioned): decomposes every page into sections, components and states, measures real values, judges against WCAG 2.2, Nielsen, Laws of UX, HIGs and Baymard, uncapped. Not for measured Figma-to-build checks (fidelity-checker) or WCAG conformance audits (accessibility-specialist)."
```

**Add to Phase 0:** "Load `tahi-design:ux-critique` (the UX card and heuristics) and `tahi-design:ui-craft` `references/craft-rules.md` (the rules with numbers)."

## 2. `product-designer.md`: plan before pixels, critique before done

**Replace** "If the `frontend-design` skill is available, read it." **with:**

```markdown
- Load `tahi-design:ui-craft` and `tahi-design:ux-critique` first. Write the UX card (who, job, primary action as a button label, what they need to see, click budget, states) and the design plan (named hex palette, type roles, ASCII layout per section, the one memorable thing, named reference sections), then test the plan against the generic defaults and say what you changed. Anthropic's `frontend-design` skill is optional extra reading if installed.
```

**Process step 1** becomes: "Brief: write the UX card from `tahi-design:ux-critique`."

**Process step 4** add: "Show directions as pictures: a quick HTML preview or Figma exploration per direction, captured and put on one contact sheet (`tahi-design:design-critique` `scripts/contact-sheet.mjs`) beside the references."

**Process step 6** replace "Then ask `ui-ux-auditor` to audit the result before calling it done." **with:** "Then run `tahi-design:design-critique` with `ui-ux-auditor` (critique mode) as the fresh critic. Done is a PASS verdict file."

## 3. Builders: `webflow-developer.md`, `frontend-developer.md`, `motion-developer.md`

**Add to the done or reporting section of each:**

```markdown
- **Visible work isn't done until it passes `tahi-design:design-critique`.** After the staging publish (or local preview): capture 1440 and 390 with `design-qa` `scripts/capture-widths.mjs`, build the contact sheet beside the live site and the named references, and hand the sheet path, `PROJECT.md` Design block and drift audit output to the critic (`ui-ux-auditor` in critique mode at craft 2 and 3). Don't send your own summary of how good it is. Fix the critic's top items, re-shoot, at most 3 rounds. At craft 1 you run one self-critique round yourself. Link the verdict file in the log line.
- **Before building a page or screen with no Figma**, check the brief has a UX card (`tahi-design:ux-critique`) and a design plan (`tahi-design:ui-craft`). If not, ask the PM for them, don't invent the design as you go.
```

## 4. The shared "Liam's design bar" block

The block sits in seven files: `ui-ux-auditor`, `product-designer`, `webflow-developer`, `frontend-developer`, `fidelity-checker`, `figma-specialist`, `information-architect`.

**In the three that build or design (`product-designer`, `webflow-developer`, `frontend-developer`), replace** the **Done:** bullet with:

```markdown
- **Done:** published to staging with the link, a `tahi-design:design-critique` PASS verdict file (fresh screenshots at 1440 and 390 beside the references, scored by a critic who didn't build it), the drift audit result, and the state list ticked. With Figma, also the `design-qa` frame count. A design direction choice goes to Liam as 2 options shown as pictures, never as a text question.
```

**In the checkers (`ui-ux-auditor`, `fidelity-checker`), replace it with:**

```markdown
- **Done:** your verdict file is written (`docs/qa/design-critique-*.md` or the fidelity report), with the screenshot paths and PASS or FAIL. You never publish, and you never pass work you built.
```

**In `figma-specialist` and `information-architect`** (they don't build pages), replace it with:

```markdown
- **Done:** the file or sitemap handed over with every frame, state and page listed; for any page they hand to a builder, the UX card from `tahi-design:ux-critique` is filled in, so the build can be critiqued against it later. A design direction choice goes to Liam as 2 options shown as pictures, never as a text question.
```

## 5. PM skill (`project-manager/SKILL.md`)

**Routing table:** change the Checker column of three existing rows (no new row, so a PM never sees two rows for one build):

```markdown
| Webflow build or fix | `webflow-developer` | `ui-ux-auditor` critique (`tahi-design:design-critique`) for visible changes, then `qa-tester` on staging, then `opus-reviewer` |
| React, Next.js, dashboard UI | `frontend-developer` | `ui-ux-auditor` critique (`tahi-design:design-critique`) for visible changes, then `qa-tester`, then `opus-reviewer` |
| Motion and interactions | `motion-developer` | `ui-ux-auditor` critique (`tahi-design:design-critique`), then `qa-tester`, then `opus-reviewer` |
```

**In `### 4. Delegate, then verify`, add:** "Every builder brief for visible work has a `Design source:` line (Figma, or the live site plus 2 named reference sections) and the UX card from `tahi-design:ux-critique`. With no Figma, `product-designer` writes the design plan first (`tahi-design:ui-craft`)."

**In "Decisions that need Liam, and design ownership", replace the "Design has an owner" bullet with:**

```markdown
- **Design has an owner:** with no Figma, `product-designer` sets direction from the reference sets (`tahi-design:ui-craft`) and shows Liam 2 options as pictures. With Figma, `fidelity-checker` must report "frames checked X of Y" with side-by-side screenshots before anything is called 1:1. Either way, visible work isn't done until a critic who didn't build it passes it (`tahi-design:design-critique`, verdict file linked in the LOG). The builder never signs off its own design.
```

## 6. A guard with teeth (optional, needs its own yes)

Rules alone have already failed for this failure type (FAILURES.md). Proposed check, added to the existing pm-guard or as a `Stop` hook in project folders:

- When a LOG line written in the run contains "done" (or "shipped", "ready for review") **and** the run touched a visible surface (Webflow Designer or MCP style, element, component or page writes; `.tsx`, `.css`, `.astro` files), require a `docs/qa/design-critique-*.md` dated today that contains `Verdict: PASS` and at least two `.png` paths. If missing, block the stop with: "Visible work: run tahi-design:design-critique before logging done."
- Start in warn-only mode for a week (write to `/srv/status/hq.txt`), then block.

## 7. Calibration file (private)

Create `~/Projects/_HQ/design/calibration.md` (format in `tahi-design:design-critique` `references/rubric.md`), seeded from the accepted and rejected examples already named in the private design audit (section 4 and fix 4). Point to it from the global `CLAUDE.md` with one line: "Design critique calibration: `~/Projects/_HQ/design/calibration.md`." Each time Liam rejects a page a critic passed, the PM adds a row.

## How we'd know it worked

- The three new evals pass (`critique-before-done`, `ux-card-before-design`, `craft-plan-not-default`).
- Over the next 2 weeks: count LOG lines for visible work with a critique file linked (target: all of them), and Liam's design comments per QA round per page (baseline in the audit).
- Critic PASS later rejected by Liam: each one becomes a calibration row; if more than 1 in 4, raise the pass mark.
