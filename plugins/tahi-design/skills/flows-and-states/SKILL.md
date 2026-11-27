---
name: flows-and-states
description: "Makes sure a design has every state and no dead ends before it is built, on web, app and dashboard UI: a state inventory for every screen and component (empty, loading, error, partial, success, disabled, hover, focus, active and more), a dead-end walk through each user flow ('if this, then this, then what would the user want to see?') that lists every missing screen as a question for the designer, and the 5-size check (1920, 1440, 991, 767, 390 plus the awkward widths in between) that flags missing or broken frames. Reports in traffic lights (red urgent, yellow look when you can, green good). Use when asked 'what states am I missing', 'check the states', 'empty state', 'loading state', 'error state', 'what happens when', 'map the flow', 'user flow', 'any dead ends', 'walk me through the flow', 'is this responsive', 'check the breakpoints', 'which frames are missing', 'is it ready for dev', or before a design handoff or QA round."
---

# Flows and states: every state, no dead ends, every size

Most rework after a build comes from screens nobody drew: the empty table, the failed payment, the expired link, the grid at 820px. This skill finds them while they are still cheap: in Figma, before handoff. It reports in the traffic lights from `tahi-design:design-partner` (🔴 Red urgent, 🟡 Yellow look when you can, 🟢 Green good, ⚪ not checked), and asks about the gaps rather than filling them. **The designer decides what each missing screen looks like.** Write each gap as a question with 2 or 3 tap-to-pick answers, and never invent the design.

Read first: the brief or `PROJECT.md`, the Figma file's page list and frames (`get_metadata`, one call, no screenshots yet), and the component inventory if there is one (`docs/components.md`, or the file's Components page). Keep Figma calls low: renders come in batches from `tahi-design:design-qa` `scripts/figma-render.mjs`, cached per file version, and screenshots are only for visual checks.

## 1. State inventory

For every component and every screen in scope, list the states it needs and whether each is drawn. The full lists by component and screen type are in [references/states.md](references/states.md).

- **Component states:** default, hover, focus (a visible ring), active or pressed, disabled, loading, selected or checked, error, success, read-only. Only those that apply to that component.
- **Screen and content states:**
  - empty: first use, no results, cleared, no permission to see;
  - loading: skeleton or spinner, and what shows first;
  - partial: some data loaded, or one widget failed;
  - error: network, server, not found, no access, validation;
  - success and confirmation;
  - long and short content: 0, 1 and many items, long names, big numbers, missing images;
  - roles and permissions (owner, editor, viewer);
  - first run and onboarding.

Lights:
- 🟢 Green: drawn and consistent with the system.
- 🟡 Yellow: written as a note but not drawn, or drawn but inconsistent (another style, another component).
- 🔴 Red: missing, and a developer or user would hit it. A missing focus state, error state or empty state on anything a user can reach is always red.

Table per screen:

| Screen or component | State | Light | Where (frame, node id) | Question for you |
|---|---|---|---|---|

## 2. Dead-end walk

Walk each flow one step at a time, as the user. At every step ask: **"If this, then this, then what would the user want to see?"**

1. **Find the entry points:** landing page, nav, email links, deep links, notifications, a shared URL, the back button, a bookmark.
2. **At each step, branch:** it works; it fails; it's empty; the user cancels, goes back, closes or refreshes; they're away for an hour (session expired, link expired); they're on a phone; they don't have permission; it's their first time.
3. **Every screen needs a way forward and a way back.** No screen ends with nothing to do. Every error says what happened and what to do next. Every success says what happens now.
4. **Each missing screen becomes a question with taps**, for example: "After 'Payment failed', what should they see? A: stay on the form with the error and a retry; B: a failure page with a support link; C: back to the cart with a message."
5. **Write the walk down:** numbered steps per flow, with a light on each step. With the designer's yes, it can also go in FigJam (`generate_diagram`) in a file she names.

The common flows and their usual dead ends (sign-up, login, password reset, invite, checkout, search, filters, forms, uploads, settings, delete, onboarding) are in [references/flows.md](references/flows.md).

## 3. The 5-size check

The five design sizes match Webflow's breakpoints:

| Size | Name | Webflow breakpoint |
|---|---|---|
| 1920 | Large desktop | 1920 and up |
| 1440 | Desktop | the main design width: built on the base breakpoint (992 and up), plus 1440 and up where it differs |
| 991 | Tablet | 991 and down |
| 767 | Mobile landscape | 767 and down |
| 390 | Mobile portrait | 479 and down (390 is a common phone) |

A project can change these in `PROJECT.md`. Say so if it does.

**Per page, per size:**
- 🟢 Green: a frame is drawn at that width, named `Page / Width`, and it holds up (nothing clipped, grids stack, touch targets at least 44px at 767 and 390, text fits).
- 🟡 Yellow: no frame, but the behaviour is written on the next larger frame and is easy to derive. Or the frame is drawn but only lightly off (a small overflow, one tight gap).
- 🔴 Red: no frame and no note where the layout changes (nav, tables, grids of 3 or more, forms, hero), or a frame that breaks: clipped text, overflow, a grid that should stack but doesn't, a fixed-width element wider than the size.

**The widths in between** (1280 and 1366, 1024, 820 and 834, 480, 360), which nobody draws:
- In Figma, check how the frame would stretch rather than resizing anyone's work. Containers should use fill or hug with a max width, not fixed widths. Text boxes should be fixed width only on purpose. A fixed-width child wider than the next size down is red.
- Resize a copy on a scratch page only with the designer's yes, in her file.
- On a built site, use `design-qa` (`scripts/capture-widths.mjs`).

Table:

| Page | 1920 | 1440 | 991 | 767 | 390 | In between | Notes |
|---|---|---|---|---|---|---|---|

## Report

1. **Summary:** counts per light for states, flows and sizes, then the top 5 reds.
2. **The three tables above**, red rows first.
3. **Questions for you:** each missing screen or state as a tap-to-pick question (2 or 3 options, recommended first), grouped by screen, at most 4 at a time.
4. **Not checked** (⚪), and why.

Hand the answers back to the designer to draw. When she has drawn them, re-run the parts that changed and show what turned green.
