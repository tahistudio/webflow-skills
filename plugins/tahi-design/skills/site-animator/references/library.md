# The move library

A small, named set of moves. Every animation on a Tahi site is one of these, configured with tokens. If a design needs something that is not here, it is the page's signature moment (one per page) or it is a new library entry, added here once and reused.

Attributes refer to [../scripts/tahi-motion.js](../scripts/tahi-motion.js). In Webflow, build the same move as a native interaction named after it (see `references/motion-tokens.md` section 4).

## Contents

1. Micro moves (every level)
2. Reveal
3. Stagger
4. Parallax-lite
5. Marquee
6. Counter
7. Split text
8. Magnetic
9. Page transition
10. Scroll choreography and WebGL
11. Ambient and idle motion

| Move | Min level | Purpose | Attribute |
|---|---|---|---|
| Micro (hover, press, focus, toggle, form feedback) | 0 | Feedback | CSS on the component |
| Reveal | 1 | Orient | `data-anim="reveal"` |
| Stagger | 2 (together at 1) | Show a relationship; hierarchy | `data-anim-stagger` on the parent |
| Parallax-lite | 2 | Depth, brand | `data-anim="parallax"` |
| Marquee | 2 | Brand; show breadth (logos, clients) | `data-anim="marquee"` |
| Counter | 2 | Make one number land | `data-anim="counter"` |
| Split text | 3 | Signature headline | `data-anim="split"` |
| Magnetic | 3 | Brand; invite the click | `data-anim="magnetic"` |
| Page transition | crossfade at 1, choreographed at 3 | Orient between pages | View Transitions CSS |
| Scroll choreography, WebGL | 3 | Storytelling, the signature | Per-project, built on GSAP |

## 0. How every move is built

The rules in SKILL.md section 5a, applied:

| Concern | Rule |
|---|---|
| Config | `data-anim="<move>"` plus optional `data-anim-*` overrides; defaults cover the common case |
| Roles | `data-anim-trigger` (measured, still) and `data-anim-target` (moves) when they differ |
| State | script writes `data-anim-state`; CSS styles from it |
| Lifecycle | `TahiMotion.init(root)` idempotent; each move registers its cleanup; `destroy(root)` reverts |
| Scroll | `clamp()` on start and end; scrub is linear; `once` for entrances |
| Pointer | fine-pointer gate in JS; `quickTo` or rAF; clamp outputs |
| After | `clearProps` on the animated properties; revert splits; remove clones |
| Webflow | `.wf-design-mode` shows hidden states; pre-hide only under `motion-pending` |

## 1. Micro moves (every level)

Feedback the visitor caused. Always present, always fast (`--motion-dur-1`, under 200ms), always `--motion-ease-out`. The one exception: a named signature hover at level 3 (see the signature ease in `motion-tokens.md`).

- **Hover:** colour, underline or a 2 to 4px nudge of an arrow. Behind `(hover: hover) and (pointer: fine)` so touch devices do not get stuck states. Hover raises contrast, never lowers it. Never change font weight (text reflows).
- **Press:** `scale(0.97)` or `translateY(1px)` on `:active`.
- **Focus:** `:focus-visible` ring appears instantly or within `--motion-dur-1`; never animate it in slowly.
- **Menus and dropdowns:** hover intent (open after about 120ms, close after about 150ms; these are timers, not motion, so they sit outside the stagger multiples; cancelled while crossing to the panel); one background that morphs its height between panels rather than separate boxes; Escape closes and returns focus to the toggle.
- **Toggles, accordions, tabs:** `--motion-dur-2`. Animate the indicator and the content's opacity; for height, use `interpolate-size: allow-keywords` or `grid-template-rows: 0fr → 1fr`, not a JS height loop.
- **Form feedback:** error and success messages fade in at `--motion-dur-2`; a gentle shake is level 2 and up, once, small (4px).
- **Level 0:** micro moves still happen as colour and opacity changes; no travel.

## 2. Reveal

Content fades and rises once as it enters the viewport.

- **Spec:** opacity 0 to 1, travel `md` (level 2 and 3) or `sm` (level 1), `--motion-dur-3`, `--motion-ease-out`, triggered at about 10 percent into the viewport, once.
- **Use on:** the section's heading group and its main media. Not on every paragraph.
- **Never** replay on scroll back, never leave content hidden if the script fails (the `motion-pending` pattern handles it), never reveal the first screen's headline so slowly it cannot be read in the first second.
- GSAP: `gsap.from(el, { autoAlpha: 0, y: 24, duration: 0.5, ease: 'power4.out', clearProps: 'opacity,visibility,transform', scrollTrigger: { trigger: el, start: 'clamp(top 90%)', once: true } })`.
- **Above the fold:** content already in view at load reveals from its start state at once (clamped start), and content already scrolled past on reload is shown, not queued.
- **Split the ease** at level 2 and 3: opacity on a softer curve than the travel.

## 3. Stagger

Items in a group arrive in sequence, showing they belong together and the order to read them in.

- **Spec:** each child a reveal, offset by `--motion-stagger` (70ms). After six items the rest arrive with the sixth; a group never takes more than about a second to settle.
- **Level 1:** the group reveals together, as one.
- **Use on:** card rows, lists, logo sets, the heading then body then action of a hero.
- **Direction is consistent:** the order of reading (left to right, top to bottom). Never random order, never from the centre out unless that is the signature.
- **Nested groups:** a child marked `data-anim-stagger-nested` takes one slot in its parent's sequence and staggers its own children inside that slot, so a card grid and each card's contents read as one movement. `data-anim-ignore` skips an element.
- **One queue per page:** groups that enter together share a queue, so two groups never start in the same frame; the queue is capped (about 12) and anything beyond the cap shows at once, so fast scrolling never builds a backlog.

## 4. Parallax-lite

A picture drifts a few percent against the scroll.

- **Spec:** translate between -5 and +5 percent of the element (strength 0.1; cap 0.2), linear, scrubbed to scroll. Pictures only, never text.
- **Implementation:** CSS scroll-driven animation (`animation-timeline: view()`, or `ViewTimeline` in the script) where supported; GSAP ScrollTrigger with `scrub: true` otherwise; static if neither. Never a scroll event listener.
- **Options** (all optional): `data-anim-parallax-from` and `-to` (percent of the element, default 5 and -5, within the cap; "rise and settle" is `5` to `0`), `-axis` (y or x), `-scrub` (true, or seconds of lag), `-range` (ScrollTrigger start and end), `-off` (mobile, tablet). Positions are clamped. Images move inside an `overflow: clip` mask with a taller child so no edge shows.
- **Off under reduced motion.** Off below the tablet breakpoint by default (opt in per element); check mid-range phones for jank.
- **Footer reveal:** the footer's content starts shifted up and settles as it scrolls in, with a scrim fading out. No pin and no fixed positioning.

## 5. Marquee

A row of logos or words loops horizontally.

- **Spec:** linear, 30 to 60px per second, content duplicated once (clones `aria-hidden` and `inert`).
- **Rules:** pauses on hover and focus and when off-screen. Content that moves for more than five seconds needs a visible pause control to meet WCAG 2.2.2 (add a button with `data-anim-toggle`), unless it is purely decorative and duplicated in a static list elsewhere. Static under reduced motion, with the original markup restored.
- One marquee per page at most.
- **Speed from width:** duration is content width divided by the px-per-second token, recalculated on width change, so speed never depends on content length. Start half-way through the loop so the first paint is already full.
- **Level 3 option:** couple to scroll. The loop reverses with scroll direction (flip `timeScale`) and a wider wrapper drifts with scroll. Still pauses, still has its control.
- **No-JS fallback:** a CSS keyframe version that starts `animation-play-state: paused` and is switched on only when measured.

## 6. Counter

A key number counts up once when it enters.

- **Spec:** from zero to the value in the element's text, `--motion-dur-4`, ease-out, once. Prefix and suffix kept (`$`, `%`, `+`). The final value is in the HTML, so without JS or with reduced motion it simply shows.
- **Use on:** one or two numbers that matter. A row of five counters is noise.
- Screen readers get the final value, not the ticking digits (the script handles this).
- **Odometer variant** (level 2 and up) for formatted values (`€12.499,95`, `1,250+`, `42K`): digits roll forward only on strips of repeated digits, ones column first, non-digits static, `tabular-nums`, new columns widen in rather than appear. `aria-label` holds the final text and the rolling parts are `aria-hidden`. Once landed, the strips are replaced by plain text.

## 7. Split text

A headline rises line by line (or word by word) from behind a mask.

- **Spec:** each line translates from 100 percent to 0 inside an `overflow: hidden` mask, `--motion-dur-4`, `--motion-ease-out`, staggered by `--motion-stagger`. Below level 3 the script falls back to a plain reveal.
- **Use on:** the signature headline only. Never body text, never more than one per page.
- **With GSAP:** `SplitText.create(el, { type: 'lines', mask: 'lines', autoSplit: true, onSplit: (self) => gsap.from(self.lines, { yPercent: 100, stagger: 0.07 }) })`. SplitText adds accessible labels and re-splits on resize and font load. Without GSAP the script splits words and keeps the original sentence as the accessible name.
- Watch descenders: the mask needs a little bottom padding with an equal negative margin (about 0.1em, tuned per font; mirror it on top for accents) so line spacing does not change. Check mid-reveal in the real font.
- **Before splitting:** wait for `document.fonts.ready`; split only as deep as you animate (lines, or lines and words; letters only when letters move); set `font-kerning: none` on split text so pieces match the unsplit rendering.
- **Return the animation from `onSplit`** so re-splitting on resize replaces it instead of stacking a second one. Start positions are `clamp()`ed.
- **Scrubbed highlight** (level 3): words go from about 0.2 opacity to full as the paragraph scrolls through a reading band; linear, opacity only, full opacity under reduced motion.
- **Scramble** (level 3, mono or display type only): scramble back to the stored original, revert the split when done, aria-label on the parent.

## 8. Magnetic

A button or link eases a little towards the pointer.

- **Spec:** pull 0.3 (cap 0.4) of the pointer offset, `--motion-dur-2`, ease-out; snaps back on leave. Fine pointers only. Uses the `translate` property so it never fights a component's own `transform`.
- **Use on:** one or two primary actions. Never navigation lists or text links.
- **Feel:** strength in em so it scales with type; an inner label moving less and returning slower than the button gives weight; the return may use a soft spring only when the button is the page's signature moment at level 3 (the existing spring exception); otherwise ease-out. `clearProps: 'transform'` on leave so CSS hover transforms are not fought.

## 8a. Directional hover and cursor follower (level 2 and 3)

- **Directional fill:** a tile enters a row from the edge the pointer crossed and leaves through the edge it exits. Snap the tile to the entry side with transitions off, then animate. Focus gets the same fill from a default side.
- **Cursor follower:** one fixed card follows the pointer with `quickTo` while a list is hovered; images swap inside a mask, sliding up or down by list order. Show and hide in CSS (`:has()` on the list), so a script error cannot leave it stuck. Desktop and fine pointers only; on touch the images sit inline in each row.
- **Video on hover:** the poster stays until the video is ready, the source loads on first hover (or focus), playback errors are caught, the pause timer is cleared on re-enter.

## 9. Page transition

- **Crossfade (level 1 and up):** cross-document View Transitions in CSS, no script:

  ```css
  @view-transition { navigation: auto; }
  ::view-transition-old(root), ::view-transition-new(root) {
    animation-duration: var(--motion-dur-2);
    animation-timing-function: var(--motion-ease-in-out);
  }
  @media (prefers-reduced-motion: reduce) {
    ::view-transition-group(*), ::view-transition-old(*), ::view-transition-new(*) { animation: none !important; }
  }
  ```

  Supported in Chromium (126+) and Safari (18.2+); Firefox does not support cross-document transitions yet, so it navigates normally. That is fine: it is an enhancement.
- **Choreographed (level 3):** shared elements with `view-transition-name` (a project card image becoming the case study hero), or a wipe. Total under `--motion-dur-4`. In Astro use `<ClientRouter />` and re-run `TahiMotion.init()` on `astro:page-load`; in Next.js use the framework's view-transition support or Motion's layout animations.
- **Never** block navigation waiting for an exit animation longer than `--motion-dur-2`, never hide the new page's content behind a loader that is purely decorative.
- **Barba on Webflow (level 3), the lifecycle:**
  1. `history.scrollRestoration = 'manual'`; Barba with `preventRunning: true` and a timeout so rapid clicks or a slow fetch cannot stack or hang.
  2. `once`: global init behind a flag (Lenis, persistent nav).
  3. Before enter: hold the incoming container in place, stop Lenis, apply the incoming page's theme from its data attribute so the nav never flashes the wrong colour.
  4. Leave and enter run in sync; enter returns a promise resolved at a `pageReady` label, not a guessed delay.
  5. After leave: kill the old page's ScrollTriggers and revert its contexts (by container, so persistent elements survive).
  6. After enter: run per-page inits from a registry, each gated by whether the incoming container contains its attribute and scoped to that container; then Lenis resize and start; then one `ScrollTrigger.refresh()` last.
  7. At `pageReady`: scroll to top, clear the transition's inline position and transform on the incoming container, sync `aria-current` on the nav, move focus to the new main content.
  8. Reduced motion is a live flag; it swaps instantly through the same reset path.
- **Depth recipe:** the incoming page travels the full viewport while the outgoing one moves about a quarter as far under a darkening scrim, all on one ease.

## 10. Scroll choreography and WebGL (level 3)

- **Pinned sequences:** GSAP ScrollTrigger with `pin` and `scrub`. One per page, telling one story (a product assembling, a process unfolding). Content must still read in order with the pin removed (reduced motion and mobile fallback).
- **Pinned steps:** scroll picks the step, a timed tween plays it (eased, not scrubbed), so pace does not depend on scroll speed. Only the first 90 percent of the pin changes steps, so the last step rests before release. Compute the step index with a small epsilon and clamp it; when jumping several steps, set every in-between step to its correct state. Pin set up inside `gsap.matchMedia()` so mobile and reduced motion get the stacked list.
- **Stacking cards without a pin:** full-height cards overlap with a small negative margin (no pinning); the covered card sinks and its image tilts slightly, scrubbed. No pin spacer, no jump.
- **Shared element on scroll:** one element (often video) moves and scales between placeholder boxes with `Flip.fit`; timeline duration equals pixel distance so progress equals scroll; rebuilt (kill, clear props, rebuild) on width change.
- **Smooth scroll:** Lenis, level 3 only, and only if the choreography needs it. Lenis runs on native scroll, so keyboard, anchor links, `position: sticky` and find-in-page keep working; check them anyway. Disable it under reduced motion and on touch devices by default. Webflow's own smooth-scroll setting already respects reduced motion.
- **WebGL** (Three.js, OGL, shaders): lazy-initialised when its section approaches, paused off-screen, with a static image fallback for low-power devices, reduced motion and failed context creation. Budget its JS and GPU cost on a mid-range phone before committing.

## 11. Ambient and idle motion

Making a site feel alive without noise:

- **Ambient motion is slow and small:** a gradient or image drifting over 10 seconds or more, a subtle video loop with a poster frame. At most one ambient element per screen. Pauses off-screen and under reduced motion.
- **Idle states respond to the visitor**, not to a timer: a hover that reveals a detail, a cursor-aware highlight on one hero element at level 3. Never pulsing dots, bouncing arrows or "scroll" prompts that loop forever.
- **Loops that carry meaning are fine:** a live status indicator, a loading state. Loops that mean nothing are cut.

## 12. Header on scroll (level 1 and up)

A sticky header goes from transparent to solid as the first few rem scroll, with no script: a CSS scroll-driven animation (`animation-timeline: scroll(root)`, `animation-range: 0 4rem`) inside `@supports`, where the header's own styles are the solid state and the keyframe holds only the top-of-page look. Unsupported browsers show the solid header, which is the readable default. Both states pass contrast. Webflow: the `@supports` block goes in site custom code.

Section-aware nav theme (the nav switches light or dark to match the section under it) uses IntersectionObserver on a thin line at the nav's midline, writing one attribute that CSS styles from.
