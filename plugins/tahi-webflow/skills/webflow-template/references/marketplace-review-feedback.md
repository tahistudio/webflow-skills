# Marketplace review feedback log

Real reviewer feedback on Tahi's own templates, one entry per review. Read before any template QA or submission: every item here was a real rejection or downgrade, so check for it before submitting. Add each new review the day it arrives, then note what fixed it.

## Halide, review 1 (15 Nov 2026): Satisfactory, must reach Good

Rubric areas to improve: guidelines compliance, technical requirements, layout design quality. One courtesy re-review left after this.

| # | Reviewer point | Check before submitting | Fix (fill in when done) |
|---|---|---|---|
| 1 | Missing alt text on images, every page ("persisting issue") | Every image has descriptive alt, or empty alt if decorative, on every page and CMS template; scan, don't spot-check | |
| 2 | Unused interactions not cleaned up | Interactions panel: delete every interaction not bound to an element | |
| 3 | Buttons not components; variants not used across pages | One Button component with variants (primary, secondary, outline, text link); every button on every page is an instance | |
| 4 | Unused classes and styles | Run Clean up in the Style panel; remove orphan combo classes | |
| 5 | Static values not turned into Variables or not linked | Repeated colours, sizes, spacing and radii are Variables, and elements use the Variable, not a pasted value | |
| 6 | Core tags lack baseline styles via Variables | body, H1 to H6, p, a, ul, ol each styled at tag level from Variables | |
| 7 | Submission form Features field still the default placeholder | Write the real feature list in the submission form before submitting | |
| 8 | Home 1 at 768 and 390: hero image overlaps the navbar logo | Check every page at 768 and 390 for overlap with the navbar; navbar stacks above hero (z-index) or hero has top spacing | |
| 9 | Connected apps unrelated to Webflow Validation | Uninstall every app except Webflow's validation app before submitting | |
| 10 | Repetitive layouts page to page | Vary section layouts across pages; avoid reusing the same stack of sections | |
