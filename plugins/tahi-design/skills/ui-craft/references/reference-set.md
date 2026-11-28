# Reference sets

References give an agent something better to aim at than its own average. They work when they are **specific sections with a reason**, captured as screenshots and put beside the build. They fail when they are adjectives ("like Stripe") or a whole site to imitate.

## How to use a reference

1. **Section, not site.** "Linear's changelog list: date column, dense rows, one accent", not "Linear".
2. **One line on what to take** and one on what not to take. Taking the finish, the rhythm or a pattern is fine; copying the look, copy or assets is not.
3. **Capture it.** Screenshot at 1440 and 390 into the project's `docs/qa/refs/` (`tahi-design:design-qa` `scripts/capture-widths.mjs --widths 1440,390 --out docs/qa/refs <url>`; crop to the section if needed), with a line in `docs/qa/refs/README.md`: URL, date captured, what to take. Pages change; the dated shot is the reference.
4. **Put it on the sheet.** `tahi-design:design-critique` `scripts/contact-sheet.mjs` puts the refs beside the build. Pairwise comparison against a picture is what makes critique work.
5. **The client's own material comes first:** the live site (for a redesign), their brand guidelines, their photography. Outside references come second.
6. **Rotate.** The same 4 references on every project turns every client into one agency style. The craft bar (`PROJECT.md` `craft bar`) sets the finish; the look comes from the client's subject and their named references.

## Starting sets

Starting points, not a closed list. Pick what fits the brief, and add the client's own picks.

### Marketing and agency sites (the Tahi craft bar)

| Reference | Look at | Take |
|---|---|---|
| Webstacks (webstacks.com) | case study pages, services overview | proof next to claims; restrained type with big contrast steps |
| Flowout (flowout.com) | home hero and work grid | confident display type, work shown big, few words |
| Flow Ninja (flow.ninja) | home and service pages | section variety without losing the system; motion with purpose |
| Broworks (broworks.net) | home and case studies | strong art direction from photography; generous space |

### Product UI and dashboards

| Reference | Look at | Take |
|---|---|---|
| Linear (linear.app) | issue list, settings, the method pages | density done calmly, keyboard-first, one accent, tinted neutrals |
| Stripe Dashboard and docs (stripe.com) | payments table, docs layout | table craft, tabular figures, clear empty and error states, accessible colour system |
| HubSpot (hubspot.com) | CRM record view | complex records made scannable; side panels and timelines |
| Vercel and Geist (vercel.com/geist) | the design system docs and dashboard | token naming, grey scale with roles, component states documented |
| Attio (attio.com) | record tables and views | flexible tables that still read as one system |

### Pattern libraries (for flows and screens, not looks)

| Library | Use for |
|---|---|
| Mobbin (mobbin.com) | real app and web flows, step by step (onboarding, checkout, settings) |
| Page Flows (pageflows.com) | recorded user flows with every step |
| Refero (refero.design) | searchable product UI patterns by component and page type |
| Godly (godly.website), Land-book (land-book.com), SiteInspire (siteinspire.com) | marketing site sections and art direction |
| Awwwards (awwwards.com) | expressive and motion-led work, craft 3 and motion 3 only; usability often weaker |

### Rule sources (for the critic, not for the look)

Refactoring UI (Wathan and Schoger), Laws of UX (lawsofux.com), NN/g's 10 usability heuristics, Baymard Institute (forms and checkout), WCAG 2.2, Butterick's Practical Typography, Every Layout. Rules distilled from them: [craft-rules.md](craft-rules.md) and `tahi-design:ux-critique` `references/heuristics.md`.

## When there are no references

Ask for two sections the client likes before designing (`tahi-design:design-partner` shows options to pick from). If none come, take one from the matching starting set above and one from the sector (`tahi-design:design-consistency` `references/industries.md`), say which and why, and confirm at the first review.
