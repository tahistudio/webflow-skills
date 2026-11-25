# Check it like the reviewer: pre-submission gate

Mandatory before every submit and resubmit [H]. Halide got Satisfactory twice (15 and 24 Nov 2026): alt text, unused interactions and tag styles came back after being marked fixed, because we checked the published HTML and the API, and the reviewer checks inside the Designer.

**Never claim done from published HTML for Designer-level rubric items.** Those checks, and the API, are extra evidence only. "Nothing wrong with the values that are set" is not a pass either: check that the required values are set at all.

## The five checks

Run them in order, after the last edit. Save a screenshot of each panel in the project's evidence folder (`docs/review{N}/evidence/`; `docs/review0/evidence/` before the first submission). No screenshot, no pass. If the Designer can't be opened (signed out, locked), the check stays OPEN and the template is not ready.

| # | Where | Pass | Screenshot |
|---|---|---|---|
| 1 | Designer > Audits, scope **Sitewide** | No "Add alt text" entry ("Add schema markup" may stay: rule 2 bans schema). It counts every asset in the library, on a page or not: asset library alts, CMS image fields, Open Graph images, favicon and webclip (their generated sizes too: give them alt, don't delete them) | `gate1-audits` |
| 2 | Interactions panel, Classic and GSAP | Classic "Clean up" finds nothing (broom greyed out). No leftover element or page triggers or saved animations. Every GSAP interaction is used: it has a trigger on an element that exists on a page, CMS templates and Style Guide included. Extra: panel count equals the published GSAP count. Leave Version on "Interactions with GSAP" | `gate2-classic`, `gate2-gsap` |
| 3 | Style panel > tag selector > Typography, for Body, All H1 to H6, All Paragraphs, All Links, All Unordered Lists, All Ordered Lists, All List Items | Font, size, line height, weight and colour are all present and all Variables. An empty value, `inherit` (or any keyword) or a raw value fails. To keep link size inside headings, bind All Links size to a 1em Variable | `gate3-{tag}`, one per selector |
| 4 | Style selectors > Clean up | Finds nothing ("No unused styles found") | `gate4-styles` |
| 5 | Webflow Way Validator, run after the last publish | Ready, 100%, on all published pages. Staging is **not** published again after this run; if it is, re-run it | `gate5-validator`, with the run and publish times noted |

## Working rules

- Any later edit or asset upload reopens the gate: re-run checks 1 to 4, publish, then 5.
- Uploading, converting or replacing an asset sets its alt in the same step. A re-upload is a new asset with an empty alt.
- Deleting an element orphans its classes: Clean up in the same step.
- Fix lanes create unlinked values (padding, gaps): run the Validator after every fix batch, not only at the end.
- The Clean ups delete things. Get the delete OK before the lane starts and screenshot the confirm list before confirming.
- On a resubmit, also re-check every reviewer item in the panel they screenshot, and keep a before and an after.
- A fresh reviewer opens every screenshot before the template is called ready.

## Reply template

Draft only; the owner sends it in the review thread and resubmits. Fill it only from gate evidence, number it to match the reviewer's items, and don't leave any `{…}` or [PENDING]. Attach the screenshots it refers to.

```
Hey,

You were right on {these}. We'd been checking {the published site} rather than {the Designer panels you were looking at}, so this time we've checked each one in the same place as your screenshots.

1. {Reviewer item}: {panel} now shows {result}. {What was wrong and where it was, with counts}. {What we changed}.
2. {Reviewer item}: …
3. {Reviewer item}: …

While we were in there we also {other visible fixes}. Clean up in the Style selectors panel finds no unused styles, and the Changelog has a {version} entry for all of it.

We re-ran the Validator after the last publish on {day date}, and it's Ready at 100%, {n} of {n} categories, with 0 errors. Screenshots attached.

Cheers,
```

Drop the first line's cause if it isn't true this time. Say what the panel shows, never just "fixed".
