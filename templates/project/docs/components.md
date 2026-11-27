# Component inventory

What the site is built from. Read it before building anything; update it in the same run as any change to a component, variant or shared class. Rules: `tahi-webflow:tahi-webflow-core` (Components) and `tahi-design:design-consistency` (Component discipline).

Last updated: {YYYY-MM-DD} · by {who} · source: {Webflow MCP component list | Figma | code}

## Components

One row per component. The rows below are examples: delete them. "Used on" is every page, or every CMS template, that holds an instance. Check it before changing the component.

| Component | Group | Open or closed | Props (groups) | Variants | Slots | Used on | Notes |
|---|---|---|---|---|---|---|---|
| Button | Global | closed | Label, Link, Icon (toggle) | Primary, Secondary, Text | | all pages | wraps Button Content (dev), Button Layout (dev) |
| Card | Cards | closed | Image, Title, Body, Link | Default, Featured | | /, /work, /blog template | |
| Section | Layout | open | Theme, Spacing | | Content | all pages | |

## Shared classes

Example rows: delete them. Classes used on more than one page or component, with every place they appear. A change to one of these is a change to all of them: check each page listed, before and after.

| Class or combo | What it styles | Used on | Owner component |
|---|---|---|---|
| `section_hero` | hero padding and grid | /, /about, /services | Hero |
| `card_title` | card headings | /, /work, /blog template | Card |

## One-offs

Sections or elements built once on purpose. Each needs a reason that would not hold for a second page. A second use makes it a component.

| What | Page | Why it is a one-off |
|---|---|---|
| | | |

## Changes

Newest first, one line each: date, what changed, pages checked.

- {YYYY-MM-DD} · {component or class} · {change} · checked: {pages and widths}
