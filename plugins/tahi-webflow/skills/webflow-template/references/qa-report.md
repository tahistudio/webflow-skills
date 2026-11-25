# Template QA report format

Use this exact structure for every template QA pass. It mirrors Webflow's guideline sections so a reviewer's feedback maps straight onto it.

```
# {Template Name} — Marketplace QA
Site: {name}  ·  Pages: {n}  ·  Components: {n}  ·  Styles: {n}  ·  CMS collections: {n}  ·  Assets: {n} ({MB})
Published: {date or "stale — last publish before latest edits"}
Webflow Way Validator: {latest run % on all published pages, or "not run"}  ·  Workspace plan: {paid / Starter}
Verdict: WOULD PASS / WOULD NOT PASS  ·  Blocking items: {n}  ·  Fix-list items: {n}

## Tier 1 — near-certain rejection
1. {item id} {one-sentence finding} — {evidence: page, element, count, value}
…

## Tier 2 — likely feedback
…

## Tier 3 — polish
…

## Checklist results
### 1 Required pages
| # | Item | Result | Evidence |
| 1.1 | Title Case names, slug = name | PASS | 20/20 |
| 1.4 | Licenses at /licenses | FAIL | publishes at /licensing |
…
### 2 Design system … through 12 Listing

### Reviewer gate (Designer)
| # | Check | Result | Screenshot |
| 1 | Audits > Sitewide: no "Add alt text" | PASS | evidence/gate1-audits.jpg |
… 2 to 5

## Per-page results
| Page | SEO title | Description | OG image | H1 | Empty links | Alt gaps | Breakpoints | Notes |
| Home | PASS 58 | FAIL 215 | PASS | PASS | FAIL 8 | FAIL 14 | NEEDS VISUAL | root is showcase page |
…

## Per-section notes (only sections with findings)
| Page › Section | Finding | Fix |

## Rubric estimate
| Row | Estimate | Why |
| Typography | Good | … |
| Interaction design | Below Good | markers on; unused interaction |
…

## Could not be checked from here
- Site settings: favicon, responsive images, minify, form notifications, integrations, fonts, site weight → Designer › Site settings
- Classic interactions → reviewer gate check 2 (console on the published page is extra: Webflow.require('ix2').store.getState().ixData)
- Tablet and mobile rendering → Preview or breakpoint canvas
- Hover, focus, form states → Preview

## Passes worth keeping
- {things that are clean, so nobody "fixes" them}
```

Rules for writing it:

- Every checklist item gets one of PASS, FAIL, NEEDS VISUAL, MANUAL. Never blank.
- GATE items are PASS only with the Designer screenshot. Never from published HTML or the API; without Designer access they are MANUAL here, OPEN in the running checklist, and the verdict is WOULD NOT PASS.
- Evidence is concrete: page names, element or class names, counts, measured values (a description length, a file size, an interaction id).
- Tiers are ordered by how Webflow treats them. Tier 1 is a listed requirement breached: custom code outside the allowed exceptions, a Webflow Way Validator snippet missing or not at 100%, any of the Validator's fourteen blocking issues (see SKILL.md rule 15), a required slug wrong (for example /licensing instead of /licenses), a missing noindex on Licenses or Changelog (required since the 6 Nov 2026 update), an image over 150 KB (blocked at submission), no paid Workspace plan, ecommerce address, CMS counts outside 3 to 7, placeholder content at the root, any self-promotion beyond the single footer credit. Tier 2 is a requirement partly met or a rubric row at risk: responsive bugs, hover states, naming, copy defects, a PageSpeed score below Good. Tier 3 is polish: typos in prop names, minor spacing.
- Rubric estimate uses the Grading Rubric rows and levels: Satisfactory, Good or Exceptional. Design criteria: Overall user experience, Graphic design, Typography, Interaction design, Layout and structure (hierarchy and layout design quality), Responsive design. Functionality criteria: Conversion best practices, Responsive design, Site optimization, Accessibility. A template passes only at Good on every row.
- Copy defects count: typos, mismatched names or roles across pages, duplicated bios, mixed spelling conventions, keyword-stuffed headings, any lorem ipsum.
- Rubric estimate covers every row, with "cannot assess without rendering" where that is true.
- After fixes, re-run and append a second results block rather than editing the first, so the delta is visible.
