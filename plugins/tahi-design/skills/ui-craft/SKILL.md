---
name: ui-craft
description: "Makes a new page, screen or component look crafted rather than generated, on any stack: ground it in the client's subject, write a design plan (named hex palette, type roles, two layout structures, the one memorable thing, named reference sections), test it against the generic defaults, then build to craft rules with numbers. Use for 'design this page', 'make it look good or premium', 'make it less generic', 'polish this UI', 'pick fonts or colours', 'find references', or any build with no Figma. Checking existing work for AI tells is design-consistency; the check before done is design-critique."
---

# UI craft: decide, then build to rules with numbers

Generic UI is what you get when nothing was decided: the model's average palette, the average hero, the average card. Crafted UI comes from three things: **a subject** (this client, this audience, this job), **a plan made before code**, and **rules specific enough to check**. `design-consistency` keeps every page on one system; this skill makes each page good.

Read first: `PROJECT.md` (craft, motion, `source`, `references`, `brand devices to keep`), the project's tokens, `docs/components.md`, and the taste or calibration file if the user's `CLAUDE.md` names one. Don't ask what those answer.

## 1. Ground it in the subject

Before any layout, write four lines:

- **Subject:** what this is, in the client's words, and its world (materials, vernacular, what their customers see every day). Distinctive choices come from here.
- **Audience and job:** who lands here and what they came to do (from `tahi-design:ux-critique`, the UX brief card).
- **Primary action:** the one thing this page or screen should get them to do.
- **Keep:** the brand devices and live-site character to carry forward (a redesign moves the old feel forward, never swaps it for a template).

## 2. Plan, review against the brief, then build

Two passes: a compact token plan first, reviewed against the brief, and only then code. Short, written in the reply or `docs/design/plan-{page}.md`:

1. **Palette:** 4 to 6 named hex values with roles (from the project tokens when they exist; new work only proposes). Accent spend is small: about 10% of the surface or less.
2. **Type:** families and their roles (one family or two clearly different ones), the scale steps this page uses, and one sentence on how type carries the personality (size contrast, weight, width, case). In a headline the type treatment is part of the design, not a neutral carrier.
3. **Layout concept:** each section as one line plus a small ASCII wireframe; alignment (left, centred, asymmetric) stated. Write the composition list from `design-consistency` section 2. Sketch **two materially different structures** for the page first (different topology and density, not a palette swap) and say why you picked one.
4. **The one memorable thing:** spend boldness in one place. Everything around it stays quiet and disciplined, and decoration that doesn't serve the brief is cut.
5. **References:** 2 or 3 named **sections** (URL plus what to take: "the way the pricing table groups plans", never "the vibe"). Starting sets per kind of work: [references/reference-set.md](references/reference-set.md).

**Then review the plan against the brief.** Ask: "Would I have produced this plan for any similar brief?" (run a similar prompt in your head and see if you land in the same place). Check it against the five current clusters in `design-consistency` `references/ai-tells.md` (cream, serif and terracotta; black and one acid accent; broadsheet hairlines; the SaaS card kit; template chrome) and the big-number hero. Any part that is a default rather than a choice for this subject gets revised, and the reply says what changed and why. Where the brief or brand pins a choice, it stays, even if it's on that list. Only then build.

With no Figma, `product-designer` writes this plan as 2 directions on one axis each and shows them as pictures (`tahi-design:design-partner`), and the pick goes into `PROJECT.md`.

## 3. Build to the craft rules

The rules with numbers are in [references/craft-rules.md](references/craft-rules.md): hierarchy, type, spacing, colour, depth, imagery, icons, copy in the UI, and product UI (tables, forms, density, dashboards). The ones that fix most generic output:

- **Hierarchy through weight and colour, not only size.** De-emphasise secondary text (muted colour, lighter weight) before you enlarge the primary. One primary action per view; secondary actions look secondary.
- **Start with too much space, then remove.** Space between groups is clearly bigger than space inside them.
- **Type does the work.** A clear scale with steps well apart (the classic typographic scale, not nine near-equal sizes), intentional weights and widths, tighter tracking on display sizes, wider on small uppercase, measure 45 to 75 characters (never over 80; serif body can run a little longer with a little more line height than sans), line height down as size goes up.
- **Greys are tinted** towards the brand hue; text on a coloured background is a tint of that colour, not grey.
- **Depth means something.** Shadows only on things that float; resting surfaces separate by a tone step.
- **Structure is information.** Eyebrows, numbers (01, 02, 03), dividers and labels only when the content really is a sequence or category.
- **Spend motion once.** One orchestrated moment per page (a load sequence or one reveal), not fade-up on every section; feedback motion answers the user. Levels and tokens: `tahi-design:site-animator`.
- **Real content.** Write the best-guess copy in the client's voice (and list it to confirm), with real lengths: long names, big numbers, empty lists.

## 4. Look at it

Screenshot it while building, not only at the end: at 1440 and 390, beside the references. A picture catches what the code hides. Before calling it done, run `tahi-design:design-critique` (the rubric, a fresh critic at craft 2 and 3). Remove one accessory before you leave the house.

## Stop rules

- Reach the craft level's bar. Craft 1: the plan's palette and type, the hierarchy and spacing rules, no tells. Craft 2 adds the full rules file. Craft 3 adds the optical details and a signature moment.
- The brief or the client's brand wins over every rule here, including when they ask for something on the tells list. Say so once, then do it well.
- Don't invent new tokens for one page. Propose them in the plan and log them through `design-consistency`.

## Sources

The two-pass plan, the generic test and "spend boldness in one place" are adapted in part from Anthropic's `frontend-design` skill (claude-plugins-official, Apache License 2.0, https://www.apache.org/licenses/LICENSE-2.0), reworded and merged with Tahi's rules. Fuller research: `docs/research/2026-11-28-ai-ui-ux-excellence.md`.

## Reporting

Show the plan (or link it), what changed after the generic test, the references used and what was taken from each, then the critique verdict. Pictures before prose.
