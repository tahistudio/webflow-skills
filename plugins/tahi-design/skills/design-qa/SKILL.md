---
name: design-qa
description: "Design QA for Tahi Studio builds on any stack: checks the built site against the Figma design and the design system at every breakpoint and the awkward widths in between, every interactive and content state, typography, motion against the project's motion level, consistency (drift audit), AI and template tells, and dark mode where it exists, then writes a fix list ranked blocker, major, minor and polish with screenshots and locations, filed in the Tahi dashboard QA round when connected. Depth scales with the project's craft level. Use when asked to 'design QA', 'QA the build', 'check it against Figma', 'does it match the design', 'visual QA', 'pixel check', 'check the breakpoints', 'check all the states', 'review before the client sees it', 'make a fix list', 'start a QA round', 'is this ready to show', or whenever anyone is about to claim or log that a build matches a design ('it's 1:1', 'matches Figma', 'mark it as matching', 'the styles match', 'the checker passed'), since that claim needs this skill's proof. Functional and technical QA (links, forms, accessibility scans, performance, SEO) is tahi-core:dev-qa."
---

# Design QA: does the build match the design and the system

Design QA answers two questions: **does the build look and behave the way it was designed**, and **does it hold together as one system**. It does not cover whether forms submit, links resolve, or the site is fast and accessible at a technical level; that is `tahi-core:dev-qa`. Run both before a client review or the production gate (`tahi-core:launch`).

Read `PROJECT.md` first (`tahi-core:tahi-project`). Craft sets the depth; motion sets what the motion pass checks against; the stack tells you which tools apply. Tagged items follow the tag rules in `tahi-core:tahi-project` (`references/tiers.md`): skip what does not apply and do not mention it unless asked.

## Before you start

1. **Gather:** the Figma file and the frames for each page, the staging or preview URL (never QA on production first), the page list, and the token table.
2. **Pick the pages.** Every template (home, a standard page, each CMS template with a real item, forms, 404, legal) plus any page with a one-off section. For a large CMS, two or three items per template, including the longest and the emptiest.
3. **Tools.** A real browser you can resize and screenshot (Playwright, the Claude browser pane, Chrome DevTools device mode). Figma frame renders for side by sides: [scripts/figma-render.mjs](scripts/figma-render.mjs) through the Figma REST API (needs `FIGMA_TOKEN` set once in the user environment: a personal access token with `file_metadata:read` and `file_content:read`, 90 days at most; batches frames, cached per Figma file version in `docs/qa/figma/`, so a rerun costs no renders). Use the Figma MCP for structure (`get_metadata`, `get_design_context`), and `get_screenshot` or a Chrome screenshot of the Figma frame only as the fallback when there is no token or the rate limit is hit, and say which you used. [scripts/capture-widths.mjs](scripts/capture-widths.mjs) takes full-page screenshots of a list of URLs at every width below in one run. The drift audit script lives in `tahi-design:design-consistency` (`scripts/drift-audit.js`).
4. **Open a QA round** in the Tahi dashboard if the connector is available (see Filing below), so findings land where the team tracks them.

## Widths

Compare against Figma at the widths it was designed for, then check the widths nobody designed.

| Range | Widths to check | Craft |
|---|---|---|
| Large desktop | 1920, 1600 | [C3], or any craft if the design has 1920 frames |
| Desktop (designed) | 1440, 1280 | all |
| Awkward laptop and small desktop | 1366, 1180, 1024 | [C2] |
| Tablet edge | 992 and 991 (Webflow's switch), 834, 820 | [C2] |
| Tablet (designed) | 768 | all |
| Large phone and phone edge | 767, 480 | [C2] |
| Real phones | 430, 390, 360 | all, designed or not; plus one real iOS Safari pass at [C2] (address bar, `dvh`, safe areas) |
| Small phone | 375 | [C2] |
| Tiny and zoomed | 320, or 1280 at 200% browser zoom | [C3] |

Between designed widths, drag the window slowly from wide to narrow and watch for the moment things break: text that wraps to one orphan word, cards that squeeze before they stack, images that crop a face, navigation that collides with the logo. That drag catches more than any fixed list.

## Proof of a match ("1:1")

"Matches the design", "1:1" and "done to Figma" are claims about pixels, so they need pictures, counted. Applies whenever there is a design source, at every craft level.

**What 1:1 means.** The build matches the design source for layout, spacing, type, colour and components, at every frame. The only allowed differences are copy the client changed or added, and the layout shift that copy causes (a heading that wraps to two lines, a list one row longer). Anything else that differs is a finding, however small, unless it is a listed snap the designer has confirmed. "Close", "near enough" and "matches apart from spacing" are not 1:1.

**Copy drift.** Before each 1:1 check, look for copy that changed in Webflow since the design (client edits, CMS items) and check it was synced back to Figma per `tahi-webflow:tahi-webflow-core` (Copy sync). Unsynced copy is listed as the allowed difference it is, never as a fidelity failure, and the sync is done or listed for the designer before the next check. Once Figma has the new copy, compare the build against the updated frame. The layout shift the new copy causes stays allowed either way (a frame without auto layout may not reflow in Figma).

1. **Count the frames.** Y = the rows in the frame list (`frames:` in `PROJECT.md`, usually `docs/qa/frames.md`): one row per page frame per breakpoint the designer drew, with its node id, pulled from Figma's metadata (`get_metadata`), never counted by hand. X = the rows you actually compared. Real-phone checks at 430 and 360 with no frame are extra and don't count in X or Y. Every report, update and fix list carries the line **Frames checked: X of Y**, with the unchecked frames named.
2. **Side by side, per section, per breakpoint.** For each section at each designed breakpoint, save the Figma frame render (`scripts/figma-render.mjs` at the version you are checking against; the fallbacks are in Tools) next to a screenshot of the built section, rendered fresh in a real browser at the same width after the last change. Keep them in `docs/qa/YYYY-MM-DD-{page}/` as `{section}-{width}-figma.png` and `{section}-{width}-build.png` (or the checker's side-by-side sheet). Capture after web fonts load and motion has settled (reduced motion on, or animations run to the end), with the frame's content in place. Link the folder from the report.
3. **Only rendered pixels count.** HTML, the Webflow API or MCP reads of styles, the published source, a Designer snapshot at desktop only, and a checker score on its own are not proof of a match. They can find problems; they cannot clear them. Neither can a screenshot taken before the last change, or two screenshots that are byte-identical.
4. **Never claim 1:1 below Y of Y.** At X less than Y, say "matches on X of Y frames; not checked: ..." and nothing stronger. Not to the client, not in the log, not to a reviewer. A 1:1 claim needs, for every one of the Y frames, the fidelity checker's PASS (`tahi-webflow:webflow-client-site`, `references/fidelity-gate.md`) or, off Webflow, a measured list per section of padding, gaps, type size, line height and colour against Figma. A side by side judged by eye can find problems; it can't clear a 1:1 on its own.
5. **The builder never signs off its own match.** The count and the verdict come from `fidelity-checker` or a fresh-context reviewer who opens the screenshots. Models over-praise their own work.
6. **No design source, no 1:1.** Without Figma, the comparison is against the live site and the two references in `PROJECT.md`, and the claim is "reviewed against", never "matches".

## The passes

Run them in this order; earlier passes make later ones cheaper. The full tagged checklist for each pass is in [references/checklist.md](references/checklist.md).

1. **Layout and fidelity.** Side by side with Figma at each designed width, saved per Proof of a match above: structure, spacing, alignment, sizes, colours, imagery, crops. At `fidelity: system`, values match the tokens, not the pixels: a 2px difference that snaps to the system is correct. At `fidelity: 1:1`, the Figma values win and every snap is a listed WARN, never a silent pass. [C2] then the awkward widths.
2. **States.** Every interactive component in every state: hover, focus-visible, active, disabled, loading, empty, error, success, current page. Plus content states: long content, short content, real content, missing image, missing optional fields. [C2] all of them; [C1] hover and focus on links, buttons and inputs.
3. **Typography.** Scale steps used correctly, line lengths 45 to 75 characters, no orphans in headings at common widths, fonts loading (no fallback face showing). [C3] widows, rag, hanging punctuation, optical alignment, tracking on display sizes, tabular figures in tables and prices.
4. **Motion.** Against the profile's motion level using `tahi-design:site-animator`: level respected, tokens used, budget met, reduced motion drops a level, nothing hidden without JS. [C3] the signature moment frame by frame.
5. **Consistency.** Run the drift audit on each template page and compare counts with the healthy ranges in `tahi-design:design-consistency`. Look for the same component styled two ways on different pages.
6. **AI and template tells.** [C2] Run `tahi-design:design-consistency` `references/ai-tells.md` over each template page. [C3] The fresh-eyes review in that file.
7. **Dark mode and themes**, only if the site has them: every page in each theme, contrast in each, images and logos that work on both, no hard-coded colours that ignore the theme.

## Severity

Every finding gets exactly one severity. Rank by impact on the visitor and the client, not by effort.

| Severity | Meaning | Examples |
|---|---|---|
| **Blocker** | Cannot go to the client or production like this | Layout broken at a common width; content unreadable or hidden; wrong brand colour or logo; a state that traps the user; text overlapping; content stuck invisible after an animation |
| **Major** | Clearly wrong; a client or visitor will notice | Section noticeably off the design; missing hover or focus states; image crop cutting faces; off-system component; a font fallback showing; motion above the level |
| **Minor** | Wrong on inspection | Spacing off by one step; inconsistent radius; heading orphan at one width; stagger out of reading order |
| **Polish** | Would make it better; not wrong | Rag and widows [C3], optical alignment, tightening tracking, refining an easing |

Fix order: blockers, then majors, then minors. Polish only at [C3] or when time is left after everything else.

## The fix list

One list per QA pass, ranked by severity, each item with:

- **What:** one sentence on what is wrong and what right looks like ("Card titles wrap to three lines at 1024; should be two, reduce to H4 step or widen the column").
- **Where:** page URL, section, element (a CSS selector or Webflow class), and the width or state.
- **Evidence:** a screenshot of the build, and the Figma frame or token it should match.
- **Severity** and **owner** (design or build), if the team splits that way.

Template and an example: [references/fix-list.md](references/fix-list.md). Save it as `docs/qa/design-qa-YYYY-MM-DD.md` in the project folder when there is no dashboard round, and link it from the log.

## Filing in the Tahi dashboard

When the Tahi dashboard connector is available:

1. Find the site with `list_qa_sites`; start a round with `start_qa_round` against **staging**, choosing browsers (chromium, firefox, webkit) at the depth the risk and craft tiers call for. Add pages if the snapshot missed any.
2. File each finding with `add_qa_comment` on the round page, pinned to the element's CSS selector and the viewport (`xl`, `desktop`, `tablet`, `mobile_l`, `mobile_p`) where it shows. Start the body with the severity in brackets (`[Major] …`), then what is wrong, what right looks like, and the Figma reference.
3. Pull the summary with `get_qa_round_report` for the log entry and the client update.

Never share a round or message a client from here without being asked.

## Stop rules

- **Reach the craft level's bar, then stop.** Craft 1: designed widths and basic states, no blockers or majors. Craft 2: adds awkward widths, every state, drift audit and the tells pass, no blockers or majors, minors listed. Craft 3: adds typographic finish, the fresh-eyes review and frame-by-frame motion; polish items worked through until the agreed time runs out.
- Anything outside the scope you were asked to QA, or that would take more than a few minutes and nobody asked for, goes in `docs/parking.md` with one line on why it matters.
- A finding that is really a design change (the design does not work at 1024, not the build) is raised with the designer, not quietly redesigned in the build.
- Report done only with evidence: the frame count, side-by-side screenshots per section and width, the drift audit output, the round report or fix list, and the `tahi-design:design-critique` verdict file (a PASS on quality, which a 1:1 match doesn't prove).

## Reporting

Lead with the verdict (ready, ready with minors, not ready) and **Frames checked: X of Y**, then the counts by severity, then the blockers and majors in one line each, then what was checked (pages, widths, browsers, states) and what was not. Name the craft level when it explains a skipped pass.
