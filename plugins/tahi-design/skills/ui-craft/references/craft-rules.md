# Craft rules with numbers

Rules concrete enough for a critic to check on a screenshot or with `getComputedStyle`. **Token values and system rules are not repeated here**: the type scale with line heights, spacing scale, radius count, nested radius, shadows only on floating things, text measure and the one-sided border ban all live in `tahi-design:design-consistency` (SKILL.md section 1 and `references/tokens.md`, `references/ai-tells.md`). This file says how to use them well. Sources are in the repo's `docs/research/2026-11-28-ai-ui-ux-excellence.md`; rules marked (house practice) are Tahi's own bar, not from a cited source.

Tags: [C1] always, [C2] polished, [C3] showcase. [site] marketing sites, [product] dashboards and apps.

## Hierarchy

- [C1] One primary action per view. Secondary actions are outline or text buttons; destructive actions are not primary-coloured unless confirming.
- [C1] Emphasise by de-emphasising: before making the headline bigger, make the supporting text quieter (muted colour role, lighter weight).
- [C1] Use 2 or 3 text colours (text, text-muted, maybe text-subtle) and 2 weights for body UI (regular 400 and medium or semibold 500 to 600). Below 400 only for display sizes.
- [C2] Labels are a last resort. If the value explains itself (an email, a date, "12 projects"), drop the "Email:" label or fold it into the value.
- [C2] Squint test on the 1440 shot: the 2 or 3 things that should win, win.
- [C2] Visual weight balances size: an icon or a bold small label can match a larger light heading. Lighten heavy icons beside text (muted colour) instead of shrinking them.

## Type

- [C1] Body text 16px minimum on sites (15 to 16px in dense product UI, never under 13px for anything users read).
- [C1] Never full-width paragraphs at 1440; reading text sits at the measure in `design-consistency` section 1.
- [C1] Line heights come from the scale step (`design-consistency` `references/tokens.md`); wider columns need the top of the range. Layouts must survive WCAG 1.4.12 text spacing (line height 1.5, letter spacing 0.12em) without breaking.
- [C2] Letter spacing: display sizes (40px and up) tighter, about -0.01 to -0.03em; small uppercase labels wider, about +0.05 to +0.1em. Body at 0.
- [C2] Scale contrast: the H1 is at least 2x body size on desktop for sites; product UI runs flatter (page title about 1.5x to 2x body).
- [C2] One or two families. If two, clearly different (a serif display with a sans body, not two similar sans).
- [C2] Tabular figures (`font-variant-numeric: tabular-nums`) for prices, tables, counters and anything that aligns or changes.
- [C2] No orphan word on the last line of a heading at 1440, 1024 or 390 (`text-wrap: balance` on headings, `pretty` on paragraphs where supported) (house practice).
- [C3] Hanging punctuation on pull quotes, optical alignment of large type with the grid (a big H1 often needs a 1 to 3px nudge left).
- Avoid the common generated treatments unless the brief asks: one accented word in a headline, all-caps labels on everything, a label above every heading.

## Spacing and layout

- [C1] Every gap from the spacing scale. Inside a group smaller than between groups, by at least one scale step (proximity).
- [C1] Start generous, then tighten. Cramped is a bigger risk than airy on sites; product UI is the exception (see density).
- [C2] Section padding fluid, from the section tokens; the hero and one moment get the large step.
- [C2] Don't fill the width because it's there. Content containers have a max width; forms about 480 to 640px; reading columns about 680 to 720px.
- [C2] Grids: break the equal-columns habit where the content isn't equal. Three equal cards in a row is a tell when the items differ in importance.
- [C2] 2 or 3 left edges per page; alignments line up across sections.
- [C3] Optical spacing: bottom padding of a section can run slightly larger than top; icons sit on the text's x-height centre, not the box centre.

## Colour

- [C1] Contrast: body text 4.5:1, large text (24px, or 18.66px bold) 3:1, UI parts and focus rings 3:1 against what's next to them (WCAG 2.2 AA).
- [C1] One colour means one thing across the site or product (the accent is for action; red is for stop or error, never decoration).
- [C2] A real palette has 8 to 10 shades per hue and a tinted neutral ramp, defined up front (no lightening or darkening on the fly). Pick in OKLCH or LCH; keep lightness steps even. Give each step a job (Geist: 100 background, 200 hover background, 400 border, 900 secondary text, 1000 primary text) and contrast follows from step distance (Stripe: about 5 steps apart passes 4.5:1).
- [C2] Greys tinted towards the brand hue (a few percent saturation). Pure #000 or a stock near-black like #111 or #0B0B0B reads as default.
- [C2] Text on a coloured background: a lighter or darker tint of that colour, not grey with opacity.
- [C2] Accent covers about 10% of the surface or less (house practice). If everything is accent, nothing is.
- [C3] Shift hue slightly as lightness changes (warmer as it lightens for warm hues) so ramps don't go muddy.
- Dark mode: lower the saturation of brand tints, raise surface lightness for elevation instead of shadows, re-check every contrast pair.

## Depth and surfaces

- [C1] Which things get shadows, radius counts and nesting: `design-consistency` section 1. Resting cards separate by a tone step or a full 1px border, not both plus a shadow; prefer space or background contrast over borders (Refactoring UI).
- [C2] Light comes from above: shadows offset down. Two-part shadows (a tight dark one and a wide soft one) look real; one big grey blur looks default (house practice).
- [C2] Radius varies with element size within the system's set; one radius on everything is a tell (`ai-tells.md`).

## Imagery and icons

- [C1] Real photography or the client's own assets over stock and generated images; no faces cropped at the eyes; art-directed crops per width (`object-position`, separate mobile crops when the subject moves).
- [C2] Text over images needs a controlled contrast (an overlay, a scrim gradient behind the text only, or text outside the image).
- [C2] One icon set, one stroke width, sized to the text it sits with (usually 1em to 1.25em). Don't scale up small icons to fill space; use a framed or larger-weight set instead.
- [C2] Empty boxes with an icon, a heading and two lines (the feature-card kit) are a tell; use the subject's own visuals or let type carry it.

## Copy in the UI

- [C1] Buttons say what happens: "Book a site visit", "Save changes", not "Submit" or "Learn more". The same action keeps the same name through the flow ("Publish" button, "Published" toast).
- [C1] Errors say what happened and how to fix it, next to the problem, without apology or vagueness.
- [C1] Sentence case. No em dashes in UI copy.
- [C2] Empty states invite the next action ("No invoices yet. Create your first invoice"), never just "No data".
- [C2] Cut every line that doesn't help someone understand or act; one job per text element.

## Product UI (dashboards and apps)

- [C1] Density fits the job: daily-driver admin screens run denser (row height 36 to 44px, 13 to 14px table text) than marketing pages; settings and onboarding run calmer.
- [C1] Tables: numbers right-aligned with tabular figures; text left; headers aligned with their column's content; no zebra plus borders plus hover all at once (pick one or two).
- [C1] Feedback timing: any action shows feedback within about 100ms; over about 1s show progress; over about 10s let the user leave and come back.
- [C2] Forms: single column, visible labels (placeholders are not labels), errors on blur not on every keystroke, right input types and `autocomplete`.
- [C2] Navigation: current location always visible; filters and sort persist when you come back.
- [C2] Use the product's components (for example `TahiButton`, shadcn or Radix primitives) and their variants; never a raw `<button>` with inline styles, never a new hex.
- [C2] Skeletons match the layout they replace; loading never shifts the page when data lands.
- [C3] Keyboard: everything reachable, shortcuts for repeated actions, focus visible and styled to the brand.

## Interaction states

- [C1] Every interactive element has hover (on pointer devices), visible focus, and active states. House rule: focus ring 2px minimum at 3:1 contrast, offset from the element, not hidden under sticky headers (WCAG 2.2 AA needs focus visible and not obscured; the 2px and 3:1 focus appearance rule, 2.4.13, is AAA, so we hold it as our own bar).
- [C1] Touch targets 44 by 44px on phone (24px is the WCAG 2.2 AA floor, not the goal).
- [C2] Disabled looks disabled and explains why when it isn't obvious (a tooltip or helper line).
- [C2] Hover does one thing clearly (colour, underline, a small lift) and matches the brand's motion level; icons don't grow on hover unless the brand does that everywhere.
