---
name: brand-system
description: "How to make a brand, end to end, with a checklist so nothing is missed and a status on every item: strategy, verbal identity and tone of voice, the visual identity (logo usage, colour and how to use it, typography, icons, imagery, graphic devices, motion), design-system tokens shared by the marketing site and the product or dashboard, how site and product differ in look, every asset and template (decks, social, blog covers, website graphics, animations, email, documents), how it applies per channel, and governance of the guidelines (owner, versions, review, approvals). Statuses use traffic lights (red urgent, yellow look when you can, green good). Use when asked to 'make a brand', 'rebrand', 'brand guidelines', 'brand deck', 'what goes in a brand', 'brand checklist', 'what's left on the brand', 'colour palette', 'typography system', 'icon set', 'tone of voice', 'social templates', 'blog covers', 'slide template', or 'brand for the site and the dashboard'."
---

# Brand system: from strategy to the last template

A brand is finished when someone who wasn't in the room can make a new slide, social card or product screen that looks and sounds right, from the guidelines alone. This skill holds the order of work, the full checklist ([references/checklist.md](references/checklist.md)) and the tracker every item's status lives in.

Use the traffic lights from `tahi-design:design-partner`. Here they are the status of each item:

| Light | Status | Means |
|---|---|---|
| 🔴 Red | Needed now | Not started, and something else waits on it, or it's due. Also anything broken: fails contrast, a font with no licence, a file no one can find |
| 🟡 Yellow | Being made, in review, or later | Being made, made and waiting for review or sign-off, or not started yet but nothing waits on it so far. (In Figma, a frame still being designed is 🔴 In progress, meaning "don't build from it": that is a frame status, `tahi:tahi-figma`, not a brand item status.) |
| 🟢 Green | Signed off | Approved by the owner, in the guidelines, and the source file is in the library |
| ⚪ White | Not needed | Out of scope for this brand, with the reason written next to it |

**Every item has a light, from the very first list.** On a new brand, strategy and anything due soon starts 🔴 and the rest starts 🟡 (later), with the status word next to it ("🟡 Later", "🔴 Needed now"). Never mark green without the sign-off: who signed it off, and the date. Show the checklist as tables with a Light column, not as plain bullets.

## The order of work

Each stage gives the next one what it needs. Later stages can start in parallel once the stage before is 🟡 and its direction is agreed, but nothing in a stage goes 🟢 before the stage it depends on is 🟢.

1. **Strategy.** Purpose, audience, positioning, proposition, personality, the competitor scan, brand architecture (master brand, products, sub-brands). Without this, the look has nothing to be judged against.
2. **Verbal identity.** Name use, tagline, messaging hierarchy, tone of voice, vocabulary, writing rules. Hand copy to `copywriter` and, for Tahi's own brand, `tahi:tahi-brand-voice`.
3. **Visual core.** Logo usage, colour, typography, iconography, imagery, graphic devices, layout grid, motion principles. **When the logo stays, don't redesign it: document how to use it** (clear space, minimum size, colour versions, placement, misuse).
4. **System.** Design tokens shared by the site and the product (below), components, the Figma library, and the Webflow and code variables. Token names follow `tahi-design:design-consistency` (`references/tokens.md`), so Figma, Webflow and code agree.
5. **Applications.** Every asset and template, per channel (the checklist).
6. **Guidelines and governance.** The guidelines document, where the sources live, who owns what, how changes are made.

Run each stage in `design-partner` mode: Explore first (options, references, no critique), then Tighten (questions against strategy, accessibility, the system).

## One brand, two surfaces: marketing site and product

The site and the product (dashboard, app) should feel like the same company, with each tuned to its job.

| Layer | Shared | Marketing site | Product or dashboard |
|---|---|---|---|
| Primitives | the whole palette, font families, the base spacing unit, radius scale, icon set, logo | | |
| Type | families and the type roles | larger scale, more contrast between sizes, expressive display type | smaller and denser, fewer sizes, tabular numbers |
| Colour | the primitives | brand colour leads, bigger areas of colour, imagery | neutral surfaces; colour carries meaning (status, focus, data), brand colour on key actions only |
| Space and density | the spacing scale | generous section rhythm | compact, consistent, built for scanning |
| Shape and depth | the radius and shadow scales | can be bolder | quieter, consistent elevation levels |
| Motion | the motion principles and easing | storytelling and reveals, at the project's motion level | fast, functional feedback (100 to 250ms), always reduced-motion safe |
| Imagery and illustration | the style | hero imagery and illustration | sparing: empty states, onboarding |
| Data visualisation | | | a categorical palette, a sequential palette and a status palette, all checked for contrast and colour blindness |

**Token structure:** one Primitives collection that both surfaces use, then a semantic Theme for each surface (for example `marketing` and `product` modes, or two collections) that alias the same primitives. Light and dark modes sit inside each surface. A component shared by both (Button, Input, Tag) takes its look from the semantic tokens, so one component serves both surfaces.

**Transition screens** (login, sign-up, onboarding) connect the two: the marketing feel on the brand side, product components on the form side, with the same tokens underneath. Design them last, once both surfaces are 🟡 or better, and walk them with `flows-and-states`.

## The tracker

Keep one tracker per brand at `docs/brand/tracker.md` in the brand project's own folder, never in this repo. Copy the checklist into it and add these columns to every row:

| Item | Light | Owner | Source file (link) | Signed off by and date | Due | Notes |
|---|---|---|---|---|---|---|

Report from the tracker, red first:

1. Counts per light per stage.
2. Every 🔴 item with its blocker.
3. 🟡 items waiting on review, with who they're waiting on.
4. What's next: the 3 to 5 items that unblock the most.

## Guidelines document and governance

The guidelines are a product too. Before calling the brand done:
- **One home** for the guidelines (a web page or a Figma file, plus a PDF export) and one for the sources: a published Figma library, plus an asset folder with fixed names and every format.
- **An owner** for the guidelines, and an owner per area (visual, verbal, product UI).
- **Versions:** a version number and a dated changelog in the document, one line per change.
- **How changes happen:** who can ask, who approves, and how a change reaches the Figma library, the Webflow and code variables, and the templates.
- **Review:** a date for the next review (every 6 or 12 months), and a check whenever a new channel or product starts.
- **Locked and flexible:** what must never change (the logo, core colours, type families) and where people can play (illustration, campaign colours).
- **Do and don't** examples for every core element.
- **Access:** who can edit, and who can only view and download. Font and image licences are recorded, with the seat count.
- **Onboarding:** a one-page "start here" for new staff, freelancers and partners.

Governance items go in the tracker with lights, like every other item.

## Limits

- Taste and the final call are the designer's and the brand owner's. The skill structures the work, asks, and checks; it doesn't decide the look.
- Never publish a guideline, post a social asset or send a deck without the owner's yes.
