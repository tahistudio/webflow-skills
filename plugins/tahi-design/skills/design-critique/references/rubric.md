# Critique rubric

Six rows, each scored 1 to 5. Score from the contact sheet and measured values, never from the code or the builder's summary. Every score needs evidence: the shot, the section, what is seen. A 5 is rare: it means "as good as the best reference on the sheet".

Anchors for 1, 3 and 5 are given; 2 and 4 sit between them.

## 1. First read (hierarchy)

Does the eye land in the right order, and does the page say what it is in 5 seconds?

| Score | Looks like |
|---|---|
| 1 | Everything shouts or nothing does. The 5-second read is wrong or empty. Two or more competing primary buttons. |
| 3 | The headline and primary action win, but secondary content competes (same weight, same size), or the first screen at 390 is mostly padding or image. |
| 5 | One clear entry point, then a readable path down the page. Primary action obvious at 1440 and 390 without scrolling far. Secondary text clearly quieter through weight and colour, not only size. |

Checks: squint or blur the 1440 shot; one primary action per view; heading levels look different from each other; at 390 the H1 and primary action are inside the first screen or one short scroll.

## 2. Character (belongs to this client)

Could this page belong to any company in the sector, or only this one?

| Score | Looks like |
|---|---|
| 1 | Swap the logo and it's anyone's. Stock template structure, stock palette, no brand device in sight. |
| 3 | Brand colours and logo are right, one device appears, but the layout and imagery are generic. |
| 5 | Name the one thing on the page that belongs only to this client, and it carries the page: a brand device, their photography, their voice, a layout idea from their subject. Boldness is spent there, in one place. Redesigns keep the old site's feel and move it forward. |

Checks: list the `brand devices to keep` from `PROJECT.md` and tick where each shows; name the one memorable thing (if there isn't one, the page needs an idea, not polish).

## 3. Cohesion (one pair of hands)

Does every section look like the same system made it?

| Score | Looks like |
|---|---|
| 1 | Drift audit far outside the healthy range (for example 12+ font sizes, 10+ greys); buttons or cards styled two ways; left edges jump. |
| 3 | Within or near the healthy range; one or two components differ from their siblings; section spacing uneven in places. |
| 5 | Drift counts healthy; every repeated thing is the same component; section rhythm even; 2 or 3 left edges; neighbours differ in composition, never only in colour. |

Checks: `drift-audit.js` counts; the composition list from `design-consistency` section 2 (no composition more than twice, never twice in a row, splits at most half the page).

## 4. Craft (the details)

Type, spacing, alignment, colour and imagery at the level of a good studio.

| Score | Looks like |
|---|---|
| 1 | Orphans in headings, cramped or uneven padding, misaligned icons, low-contrast grey text, stretched or blurry images, default system focus ring on a branded site. |
| 3 | Clean and aligned, but flat: one weight everywhere, body line height or measure off, shadows and borders used for everything, images cropped without intent. |
| 5 | Type has a clear scale and confident contrast; display type tracked tighter, small caps labels tracked wider; measure 45 to 75 characters; spacing generous and grouped; greys tinted towards the brand; images art-directed at each width; states (hover, focus) designed. |

Checks: `tahi-design:ui-craft` `references/craft-rules.md`, the rules with numbers.

## 5. Tells (AI and template)

Count the tells from `tahi-design:design-consistency` `references/ai-tells.md`.

| Score | Looks like |
|---|---|
| 1 | A hard-ban tell (the one **Never** item in `ai-tells.md`: a border or accent bar on one side only of a card, callout, quote or note), or 4+ tells. |
| 3 | 2 or 3 soft tells (for example eyebrow labels above every heading, three equal feature cards, an arrow on every link, a badge or pill added to a hero the brand doesn't use). A page that lands squarely in one of the five current clusters (`ai-tells.md`, Current clusters) scores 2 at best, unless the brief pinned that look. |
| 5 | None, or only ones the brief or brand pinned and that do a job. |

A hard-ban tell fails the whole critique, whatever the average.

## 6. UX (the job)

Can the user do what they came for, in the fewest steps, with every state covered?

| Score | Looks like |
|---|---|
| 1 | The primary job is hard to find or blocked; a dead end; an error or empty state missing on something users reach; touch targets under 24px at 390. |
| 3 | The job works, but with extra steps or a weak CTA ("Learn more", "Submit"); proof sits far from the claim; some states undrawn but not reachable often. |
| 5 | The job is the page's spine: what, why trust it, what next. CTAs say what happens. States designed. Targets 44px on phone. Fits the click budget from the UX brief. |

Checks: `tahi-design:ux-critique` (the brief card and the heuristic pass), `tahi-design:flows-and-states` for states.

## Pass marks

| Craft | Every row | Average | Also |
|---|---|---|---|
| 1 | 2 or more | 3.0 | zero hard-ban tells |
| 2 | 3 or more | 3.5 | zero hard-ban tells, no 🔴 Red UX finding |
| 3 | 3 or more | 4.0 | as craft 2, and Character at 4 or more |

## Pairwise, not just absolute

Absolute scores wander between critics and runs. For each named reference section on the sheet, also answer: "Build or reference: which is better on hierarchy, character and finish, and why?" in one line each. A build that loses on all three to every reference can't score above 3 on Craft or Character, whatever the first impression.

## Calibration file

Kept outside this public repo (it names client work). Path in the user's or project's `CLAUDE.md`. One row per judged page:

```markdown
| Date | Page (private path or URL) | Verdict by | Accepted or rejected | Why, in their words | Rows it shows |
|---|---|---|---|---|---|
| 2026-01-01 | {page} | {reviewer} | rejected | "{their words, e.g. feels like a template}" | Character 1, Tells 2 |
```

Before scoring, the critic reads it and names the nearest accepted and the nearest rejected example. When a critic PASS is later rejected, add the page with the reason. Aim for at least 5 accepted and 5 rejected examples per kind of work (marketing site, product UI).
