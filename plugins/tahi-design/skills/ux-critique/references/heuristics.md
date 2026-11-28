# Heuristics as checkable questions

Each line: the question, and what to look at to answer it. Only report a finding you can point at in a screenshot, a recording or a measured value. Sources: NN/g "10 Usability Heuristics for User Interface Design" (Nielsen, first published 1994, last reviewed 2024-01-30); Laws of UX (Yablonski); WCAG 2.2. Full citations in the repo's `docs/research/2026-11-28-ai-ui-ux-excellence.md`.

## Nielsen's 10

| # | Heuristic | Ask | Look at |
|---|---|---|---|
| 1 | Visibility of system status | Does every action show what happened within about 100ms, progress past about 1s? | button press states, saving and saved labels, loading, toasts, current page in nav |
| 2 | Match between system and the real world | Are things named the way the user names them? | nav labels, button labels, headings, error text; no internal or technical terms |
| 3 | User control and freedom | Can they back out, undo, cancel, close? | modals (close, Esc), multi-step forms (back keeps data), destructive actions (undo) |
| 4 | Consistency and standards | Does the same thing look and act the same everywhere, and like other sites they know? | button styles, link styles, icon meanings, where the cart, search and login sit |
| 5 | Error prevention | Are mistakes made hard before they happen? | input types and masks, sensible defaults, confirm on irreversible, disabled until valid only with a reason shown |
| 6 | Recognition rather than recall | Is what they need visible instead of remembered? | labels stay visible (not placeholder-only), recent items, selected filters shown as chips |
| 7 | Flexibility and efficiency | Can frequent users go faster without hurting new ones? | shortcuts, bulk actions, saved views, search [product] |
| 8 | Aesthetic and minimalist design | Does every element earn its place? | extra labels, repeated CTAs with different words, decorative sections, filler copy |
| 9 | Help users recognise, diagnose and recover from errors | Does each error say what happened and how to fix it, next to the problem? | form errors, 404, empty search, failed payment, offline |
| 10 | Help and documentation | Is help there at the point of need? | helper text on hard fields, tooltips on icons without labels, FAQ near the ask |

## Laws of UX that can be checked

| Law | Ask | Check |
|---|---|---|
| Fitts's law | Are the main targets big and close to where the hand or pointer already is? | touch targets 44px on phone (24px is the WCAG 2.2 floor); primary CTA not tucked in a corner; spacing between adjacent targets |
| Hick's law | Are choices few at each decision point? | top-level nav items, plan options and form choices kept few (compare with the references doing the same job), a recommended option marked. Don't lean on "7 plus or minus 2": it's about memory, not menus |
| Jakob's law | Does it work like the sites they already use? | logo top left links home, nav where expected, cart and account top right, standard form patterns |
| Miller's law (chunking) | Is long information broken into groups? | long forms in steps or fieldsets, numbers grouped, lists with headings |
| Law of proximity and common region | Do related things sit together and apart from unrelated ones? | spacing inside groups smaller than between; cards and panels used for real groups only |
| Von Restorff (isolation) | Is the one thing that should stand out the only thing that stands out? | one primary button style per view; one highlighted plan |
| Serial position | Are the most important items first and last? | nav order, feature lists, the final CTA |
| Peak-end rule | Are the best moment and the ending good? | success screens, confirmation emails, the end of the page |
| Doherty threshold | Does the UI respond within about 400ms? | interactions in the recording; skeletons or optimistic UI where data is slow |
| Tesler's law | Is complexity handled by the system, not pushed to the user? | defaults, auto-detect (country, card type), fewer required fields |
| Goal-gradient | Do they see progress towards the goal? | step indicators in multi-step flows, progress on onboarding |
| Aesthetic-usability | Is the page polished enough that people trust it, without hiding problems? | used to explain why polish matters, never to excuse a usability problem |

## Forms (Baymard and WCAG 2.2)

- Visible labels above fields; placeholders are examples, not labels.
- Only ask what's needed; mark optional fields rather than required ones when most are required.
- Validate on blur, not each keystroke; keep what the user typed after an error.
- Errors tied to fields (`aria-describedby`), in words, saying how to fix.
- No re-entering what was already given (WCAG 2.2 3.3.7); no puzzles or memory tests to log in (3.3.8).
- Right `type`, `inputmode` and `autocomplete` on every field.
- One column; related short fields (city and postcode) may share a row.

## Accessibility floor (from WCAG 2.2 AA; full audits are the accessibility-specialist agent)

- Contrast 4.5:1 text, 3:1 large text and UI parts.
- Visible focus on everything interactive, not hidden by sticky headers (2.4.11).
- Colour never the only signal.
- Headings in order, one H1.
- Motion respects reduced-motion settings.
