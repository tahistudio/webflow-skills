---
name: design-critique
description: "The screenshot critique loop before any visible work is called done: fresh captures at 1440 and 390, a contact sheet beside the live site and references, a critic who didn't build it scores a six-row rubric against a pass mark, top fixes, re-shoot, at most 3 rounds, verdict file linked from the log. Use when a built page, section or screen is about to be logged, reported or shown as done, or for 'is it done', 'score it', 'compare it with the references', 'check it before Liam or the client sees it'. Critique of a Figma design in progress: design-partner (Tighten). Figma match: design-qa."
---

# Design critique: look at it before you call it done

Done for visible work means **someone who didn't build it looked at real, fresh screenshots beside the references and it passed a written bar**. Not an HTML read, not an API read, not a checker score, not the builder's own say-so. Models over-rate their own work and can't see what they never rendered, so the loop is: render, look, score, fix, look again.

Read `PROJECT.md` first (`tahi-core:tahi-project`): craft level, `references`, `brand devices to keep`, `source` and `fidelity`. If `references` is empty, ask for two before the first critique (or take them from `tahi-design:ui-craft` `references/reference-set.md` and say so).

## When it runs

- **Every visible change** at craft 2 and 3: a new or changed page, section, component, screen or state, before the log says done, before Liam or the client sees it, and before `opus-reviewer`.
- **Craft 1:** one self-critique round by the builder is enough (steps 1 to 4), with the verdict file. No fresh critic needed.
- **Not** for copy-only edits that don't change layout, or backend work with no UI.
- With a Figma source, run `tahi-design:design-qa` (Proof of a match) for fidelity **and** this loop for quality. A page can be 1:1 and still fail here; then the design is the problem, raise it with the designer, don't redesign quietly.

## The loop (max 3 rounds)

1. **Render fresh.** Staging or a local preview, after the last change. Fonts loaded, motion settled (reduced motion on, or animations run to the end), real content in place. Screenshots from before the last change, or byte-identical to the previous round, don't count.
2. **Capture.** `tahi-design:design-qa` `scripts/capture-widths.mjs --widths 1440,390 <url>` at minimum; craft 3 adds 1920, 991 and 767. Add the interactive states that changed (hover, focus, open, error, empty) as their own shots. Capture the live site (for a redesign) and the named reference sections at the same widths with `--out docs/qa/refs`, once per project. The script names files `{url-slug}-{width}.png`; use those names in the sheet and the verdict file.
3. **Contact sheet.** [scripts/contact-sheet.mjs](scripts/contact-sheet.mjs) puts the build, the live site and the references side by side in one HTML page (and `--png`, one image). Use `--fold 900` for a first-screen comparison, then full pages. The critic looks at the sheet, not at files one by one: comparing side by side is far more reliable than judging an image alone.
4. **Critique.** The critic opens the sheet and the shots and fills in the rubric in [references/rubric.md](references/rubric.md): six rows, each scored 1 to 5 with the evidence (which shot, which section, what is seen). Before scoring, the critic writes the **5-second read** of the page at 1440 and 390: what it is, who it is for, what to do next. Then **pairwise**: for each named reference section, "which is better on hierarchy, character and finish, and why", in one line. Numbers that can be measured are measured, not eyeballed: run `tahi-design:design-consistency` `scripts/drift-audit.js` for type, colour, radius and spacing counts. Vision models miss small layout differences, and a full-page screenshot is downscaled (about 1,568px on the long edge on older models, 2,576px on Claude 4.7 and later; either way a 1440 by 6000 page loses most of its detail): judge composition from the full page, judge detail from **section crops**, and measure spacing, size, radius and colour in code.
5. **Verdict.** PASS or FAIL against the pass marks for the craft level in [references/rubric.md](references/rubric.md) (Pass marks); don't restate them elsewhere. Otherwise FAIL with the **top 3 to 5 visible fixes**, ranked by how much they move the score. Visible-first: skip anything under about 8px unless it breaks alignment the eye catches.
6. **Fix and re-shoot.** The builder fixes those items only, then steps 1 to 5 again, same critic, on the **whole page**: fixes often break regions that were already right. Show the before and after scores. Expect the biggest gain in round 1 and less after; that's why the cap is 3.
7. **Stop.** After a PASS, or after round 3. Two FAILs on the same row with no score movement means the problem is the idea, not the polish: stop and raise it (to `product-designer` for a new direction, or to Liam as 2 options shown as pictures), with the sheets. Never loop a fourth time.

## Who critiques

| Craft | Critic | Model |
|---|---|---|
| 1 | the builder, self-critique round | builder's own |
| 2 | `ui-ux-auditor` in critique mode, or `product-designer`, fresh context | Opus |
| 3 | as craft 2, plus Liam or the designer sees the final sheet before the client does | Opus |

Until the `ui-ux-auditor` agent file has a critique mode (proposed in `docs/proposals/2026-11-28-design-agents.md`), brief it explicitly: "critique only, not a full audit; score this rubric; at most 10 findings, visible-first".

The critic gets: the brief, `PROJECT.md` Design block, the contact sheet path, the rubric, the tells list, and the drift audit output. It does **not** get the builder's own summary of what it did well: that anchors the judge. The builder never scores its own work at craft 2 or 3.

## Calibration

A rubric drifts unless it is anchored to real accept and reject decisions. Keep a calibration file of past pages with Liam's or the designer's verdict and one line on why (format in [references/rubric.md](references/rubric.md), Calibration). **Not in this repo**: it holds client work. Its path goes in the user's `CLAUDE.md` or the project's. The critic reads it before scoring and names the nearest accepted and rejected example. When a critic PASS is later rejected by Liam, add that page to the file with the reason; that's how the bar learns.

## Verdict file

`docs/qa/design-critique-YYYY-MM-DD-{page}.md`, one per page per day, appended each round:

```markdown
# Design critique · {page} · {date}
Craft: 2 · Critic: ui-ux-auditor (fresh) · Round: 2 of 3
Sheet: docs/qa/critique/{page}-r2.html (and .png)
Shots: docs/qa/shots/{url-slug}-1440.png, docs/qa/shots/{url-slug}-390.png, ...
5-second read (1440 / 390): ...
| Row | R1 | R2 | Evidence |
|---|---|---|---|
| First read | 2 | 4 | ... |
...
Average: 3.2 → 3.8 · Hard-ban tells: 0 · Red UX: 0 · Drift: 7 font sizes, 5 greys
Pairwise: vs {ref 1}: ...; vs {ref 2}: ...
Verdict: PASS
Fixed this round: ...
Left (yellow, logged): ...
```

The log line for the work links this file. No file, no "done".

## Reporting

Lead with PASS or FAIL, the round, the average and the lowest row, then the sheet link, then the fixes made and what's left. Say who built it and who critiqued it.
