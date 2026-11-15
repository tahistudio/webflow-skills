# Marketplace review feedback log

Real reviewer feedback on Tahi's own templates, one entry per review. Read before any template QA or submission: every item here was a real rejection or downgrade, so check for it before submitting. Add each new review the day it arrives, then note what fixed it.

## Halide, review 1 (15 Nov 2026): Satisfactory, must reach Good

Rubric areas to improve: guidelines compliance, technical requirements, layout design quality. One courtesy re-review left after this.

| # | Reviewer point | Check before submitting | Fix (fill in when done) |
|---|---|---|---|
| 1 | Missing alt text on images, every page ("persisting issue") | Every image has descriptive alt, or empty alt if decorative, on every page and CMS template; scan, don't spot-check || Every img already had an alt attribute; the real gaps were 36 empty Asset-panel alts, CMS cards whose alt prop was bound to the item Name, and generic alts ("X project cover", "Preview"). Filled asset alts, added Cover/Preview/Portrait alt fields and bound card props, marked true decoratives explicitly empty. Check: script over every published URL for missing, generic and duplicate alts (520 imgs, 0 missing), plus asset-panel alts, not just the HTML |
| 2 | Unused interactions not cleaned up | Interactions panel: delete every interaction not bound to an element || The IX3 list (MCP) only held 4 bound interactions; the leftovers were Classic: 1 unused animation and 2 unused triggers, found with the Classic Interactions clean-up dialog in the Designer. Check: Classic clean-up dialog says nothing to clean, IX3 list all bound, no ix2 on the published page |
| 3 | Buttons not components; variants not used across pages | One Button component with variants (primary, secondary, outline, text link); every button on every page is an instance | |
| 4 | Unused classes and styles | Run Clean up in the Style panel; remove orphan combo classes || Style Manager Clean up removed 2 styles. Before confirming, read the list against every class selector the custom GSAP script targets. Old elements that are only hidden keep their classes in use, so delete replaced elements first (needs a delete OK), then clean up. Check docs pages that name removed utility classes |
| 5 | Static values not turned into Variables or not linked | Repeated colours, sizes, spacing and radii are Variables, and elements use the Variable, not a pasted value | |
| 6 | Core tags lack baseline styles via Variables | body, H1 to H6, p, a, ul, ol each styled at tag level from Variables || body, h1 to h6, p, a, ul, ol, li, blockquote, figure, figcaption, label and code set at tag level from Variables (the MCP update_style accepts tag names). Check: last published rule for each tag uses var(), and bare tags on the Style Guide render the type scale |
| 7 | Submission form Features field still the default placeholder | Write the real feature list in the submission form before submitting | |
| 8 | Home 1 at 768 and 390: hero image overlaps the navbar logo | Check every page at 768 and 390 for overlap with the navbar; navbar stacks above hero (z-index) or hero has top spacing || Cause was structural: the hero media column sat outside page-wrapper, so at tablet and mobile it rendered under the fixed navbar. Moved it back into the hero grid; no style changes. Check: script every page at 390, 479, 767, 768, 991, 1024, 1280, 1440 for anything painting over the logo |
| 9 | Connected apps unrelated to Webflow Validation | Uninstall every app except Webflow's validation app before submitting | |
| 10 | Repetitive layouts page to page | Vary section layouts across pages; avoid reusing the same stack of sections | |
