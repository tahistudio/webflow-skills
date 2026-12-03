# Webflow MCP playbook

Read this before building or editing through the Webflow MCP. It records what the tools can do, what silently goes wrong, and the exact order that avoids rework. Tool names below are the MCP 2.x names (checked against v2.3, 30 Nov 2026); if a name differs in your session, use the guide tool's list. Which tool does what, plan limits and what needs Liam's yes: [mcp-capabilities.md](mcp-capabilities.md).

## Session setup

1. Call `webflow_guide_tool` once. Keep the issued session id and your agent id constant for the whole task.
2. `data_sites_tool list_sites` to find the site. Never guess a site id.
3. `data_pages_tool list_pages` for page ids. Every element, style and component call needs a site id and a page id.
4. If the site has Agent Instructions, search them and read the relevant ones; they are site-specific rules.

## Audit sequence (Phase 0)

Run these before any write:

- `data_pages_tool list_pages` — pages, folders, drafts, SEO/OG presence.
- `data_variable_tool get_variable_collections` then `get_variables` — collections, groups, modes.
- `data_style_tool query_styles` with name filters (`u-`, `_`, `is-`, `section`) rather than `get_styles all`; the full dump can exceed response limits.
- `data_component_tool get_all_components` with props, variants and instance counts.
- `data_scripts_tool get_site_freeform_code` and `get_page_freeform_code` plus registered scripts.
- `data_interactions_tool list_interactions` — native (IX3) interactions only.

Large responses are saved to a file by the harness. Parse them with a script; do not read them raw.

## Styles

- `create_style` before the class is referenced anywhere. Webflow drops class names that do not exist as styles, leaving unstyled markup with no error.
- Use `update_style` with `variable_as_value` to bind a variable. Raw `var(--…)` strings do not produce the native variable pill.
- Longhand properties only (`padding-top`, not `padding`). Emit `grid-row-gap` and `grid-column-gap` even for flex.
- Breakpoint ids: `xxl`, `xl`, `large`, `main`, `medium` (≤991), `small` (≤767), `tiny` (≤479). Desktop-first: set `main`, then override downward.
- `set_style` on an element replaces its whole class list. Pass every class you intend to keep.
- Combo classes: `create_style` with `parent_style_names`. Prefer one standalone class when a combo would be ambiguous.
- `calc()`, `clamp()`, `min()`, `max()` may be dropped from native properties. Put fluid values into a variable with a custom CSS value instead, then bind the variable.
- Variable modes on a style: `set_style_variable_mode` scoped by combo, variant, breakpoint or pseudo.

## Elements

- `data_element_builder` builds nested trees from a schema; only container-type elements accept children; deep trees may need several passes.
- `data_whtml_builder` accepts one root element per action and up to a handful of actions per call. Use it for structure only. Its CSS parameter lands in Custom Properties, not native controls, and can create duplicate styles. Do not use it for styling.
- Element ids are `{component, element}` where `component` is the page id for page-level elements, or the component id inside a definition. Pass ids verbatim.
- `query_elements` style filters are substring matches; filter results by exact class before acting.
- Images: bind by asset id (`set_image_asset`), never a raw `src`. Upload with the two-step asset flow and confirm a non-zero size before placing.
- Logos and icons: HTML embed containing the SVG, with backgrounds stripped.
- `remove_element` and `unregister_component` are irreversible. Confirm with the user first.

## Components

- Create: `create_blank_component` or `transform_element_to_component` (optionally keeping the original).
- Build inside a definition by passing `scope_component_id` to element, style and settings calls.
- Slots: `data_element_builder` with type `ComponentSlot` inside the definition. Only component instances go into slots (`data_component_builder insert_in_slot`).
- Props: `data_component_props_tool create_prop` supports textContent, string, richText, image, link, video, number, boolean, id, altText. Give every prop a group and a tooltip. Bind a prop to an element setting with `data_element_settings_tool set_settings` using a prop binding.
- Variants: `data_component_variants_tool create_variant`, then `set_variant_styles` per breakpoint and pseudo. Base variant id is `base`.
- Instances: `insert_component_instance` (by id) or `data_component_builder` (by name, with nested slot content). Set instance values with `set_component_instance_prop_values`.
- Not exposed by the API: slot restrictions, Marketer visibility, style props. Name dev-only components with the ` (dev)` suffix so a person can hide them.
- v2.3 (30 Nov 2026) fixed Link props (pages, files, sections, collection pages), Collection List filter and sort, selected items, props bound to Custom Elements, and reading elements inside slots. Untested by us: run `data_element_settings_tool get_bindable_sources` on the element, try the native way first, fall back to the older workaround below only if it fails, and add what happened to this file.

## Variables

- Types: color, size, number, percentage, font family. Collections hold groups (`Group/Name`) and modes.
- Values: a static value, an alias to another variable, or a custom CSS expression. CSS functions in custom values have been flaky; verify the variable reads back correctly.
- Modes: create per collection; apply to styles with `set_style_variable_mode`.

## Interactions (native GSAP, IX3)

- Call the interactions `guide` action before the first write. The write path enforces rules the schema cannot express.
- Triggers available: click, hover, load, scroll, mouse-move, custom. Not available: navbar, dropdown, focus, blur, change.
- Targets: `wf:inst` for one element (`[pageId, elementId]` at page scope, `[componentId, elementId]` at component scope), `wf:class` for every element with a class (must be a real style, not an attribute-only class).
- Opacity lives under `wf:transform`. Durations: `"400ms"` or `0.4`; a bare `400` is 400 seconds.
- Reveals must carry a start value (`["0%", "100%"]`) because the API cannot set Initial Appearance. A click or hover trigger must sit on an element that stays visible.
- Scroll reveals: `start` around `"top 85%"` and duration at least 0.5s so the motion happens where people look. Turn markers off before handoff.
- Conditional playback: `[{type: "prefers-reduced-motion", behavior: "dont-animate"}]`.
- A successful write proves nothing about playback. Check in Preview or on the published page.

### Staggered section reveals (one interaction per section class)

Used on Larkstone, 8 Nov 2026. Fades the headings, text and buttons of a section in sequence as it scrolls into view.

- Trigger: `wf:scroll` on the section class (`section_xyz`), `start` `"top 80%"`, `enter` `"play"`, the other toggles `"none"`. One scroll trigger per interaction, so one interaction per section class.
- Action: `wf:transform` `{opacity: ["0%","100%"], yPercent: [6, 0]}`, `timing.duration` 0.8 or less, `timing.ease` 8, `timing.stagger` `{amount: 0.4 to 0.8, from: "start"}`. `amount` spreads the whole sequence over that time, so a long section does not drag; `each` grows with the item count.
- Target: `{extensionKey: "wf:selector", value: "h2, h3, p, .button_component", filterContext: {relationship: "within", filterBy: ["wf:class", [SECTION_STYLE_BLOCK_ID]], firstMatchOnly: false}}`. Look up the style block id with `data_style_tool`.
- The `within` filter is relative to the `filterBy` class, not to the trigger. Always filter by the same section class as the trigger. A selector without a section filter hides and reveals every match on the whole site.
- Skip hero sections and any LCP element; an opacity-0 start state delays them.
- Sections that hold native Tabs, Sliders or accordions: target headings and intro text only.
- Images fade with a separate class-level interaction using the `wf:trigger-only` target (the triggering element itself), opacity only, 0.8 s or less.
- Verify on the published page by sampling `getComputedStyle(el).opacity` while scrolling; a background browser tab plays slowly, so wait before judging. Do this on at least one page of each type and confirm nothing is left at 0.
- Agree the reveal style with the owner before building many interactions: show or describe one fade-up, swipe or split-text example and get a yes.

### Targeting traps (learned on a client build, Oct 2026)

These caused "every card moves when I hover one" and "hover does nothing". All three pass every API check.

1. **A `wf:class` target applies to every element with that class.** Hover on one card and an action that targets the card class lifts all six. Hover on one nav link and an underline action that targets the underline class animates every link. Scope the action instead:
   - The hovered element itself: action target `{extensionKey: "wf:trigger-only", value: ""}`.
   - A child of the hovered element: action target `{extensionKey: "wf:selector", value: ".card:hover .card-desc"}` on the enter timeline. On the leave timeline target the broad selector (`.card-desc`), which is harmless because the other cards are already at rest. The `:hover` selector is evaluated when the timeline plays.
   - `filterContext` `within` does not scope to the hovered instance. Do not rely on it.
2. **Several style ids in one `wf:class` value are a combo selector (`.a.b`), not "a or b".** An image trigger written as `value: [imgClass, imgVariantClass]` published as `.card_image.card_image_variant` and matched nothing. For "either class" use `wf:selector` with `".a, .b"`, or give every element the same single class.
3. **Hover `control: "play"` is inert once the timeline has finished, so the second hover does nothing.** The API only allows `play` when a hover has separate in and out groups. Use the role form instead: one hover trigger with `pluginConfig: {multiTimeline: true}` and two timelines carrying `triggerMetadata: {role: "mouseEnter"}` and `{role: "mouseLeave"}`. That form replays on every hover and lets the out be slower than the in.
4. If the trigger element has a child that covers it (a text block over a photo), hover fires on the child. Give the cover `pointer-events: none`, or trigger from the cover.
5. `height: "auto"` is accepted in `wf:transform` and works for reveal-on-hover descriptions: rest the wrapper at `height: 0; overflow: hidden; opacity: 0` in the class, tween to auto.
6. Mouse-move is a cursor scrub, not click and drag. There is no drag trigger. Click and drag needs a small page-level script (`set_page_freeform_code`, location footer), with touch and keyboard handling, noted in the handoff.
7. Looping: a timeline accepts `settings: {repeat: -1}`. Put every moving part on explicit `position` seconds in one timeline, make the end state equal the start state, and use To tweens (scalar values) after the first so from-values do not fight.
8. Verify what actually shipped, not what you wrote. In a browser on the published page: `Webflow.require('ix3').getInstance().interactions.get('i-xxxx')` prints the stored triggers. A combo-selector mistake is visible there at once.

### Migrating legacy (Classic, IX2) interactions

The API cannot list or delete Classic interactions. Read them from the published page in a browser console:

```js
Webflow.require('ix2').store.getState().ixData
```

That object holds `events` (trigger type, target element or style ids, action list id) and `actionLists` (title, ordered `actionItemGroups`, each item with an action type such as move or opacity plus duration, delay, easing and value, and a flag marking the first group as the initial state). Procedure:

1. Dump `ixData` and list every event by type and target.
2. Map each to a native interaction: scroll-into-view becomes a scroll trigger; click and hover map directly; navbar and dropdown events cannot be recreated by the API and need a manual native setup or a CSS state.
3. Translate the initial-state group into explicit start values on the new actions.
4. Create the native interaction, verify in Preview, then delete the Classic interaction in the Designer (the API cannot).
5. Library sections imported from block libraries usually arrive with Classic interactions. Strip them all and rebuild only the motion the design needs.

## Build gotchas (learned on a client build, Oct 2026)

- **HTML builder**: at most 5 actions per call and exactly one root element per html string. Wrap multiples. `<button>` becomes a Link element and an empty `<span>` is inline (give it `display: block` to size it). Images arrive without a managed asset; attach with `set_image_asset` (`image_asset_id`) after reading the element id from a tree.
- **`set_style` takes one class**. A list is read as base class plus combo classes, so stacking utilities fails with "styles not found". Put several classes on an element through the HTML builder, or create one class that carries the properties.
- **Images**: Webflow images carry `max-width: 100%`. Any crop that makes the image wider than its box needs `max-width: none` on its class.
- **Cropping out baked-in captions**: stock photos from the old site had URL captions burned in. Crop with a taller box plus `object-position: top` and clip the overflow, and crop before and after images by the same amount so they stay aligned.
- **Assets**: `create_asset` returns presigned S3 fields; POST the file with curl (201 means done). Compress first (PowerShell `System.Drawing` is enough: resize to 1920 wide for heroes, 960 for cards, JPEG quality 45 to 62). Freshly uploaded assets can show blank in Designer snapshots for a while; re-snapshot before assuming a bug.
- **Slider (native)**: the API cannot add slides, only fill and style the ones a person created. Arrow icons render as broken glyphs; delete them and add inline SVG. The generated dots (`.w-slider-dot`) can only be styled by selector in a small page-level `<style>`.
- **Container queries**: `container-type: inline-size` plus `100cqw` widths are accepted by the style tool and are the clean way to size an inner image to its clipped wrapper.
- **Breakpoint styles**: `update_style` with `breakpoint_id` (`medium` tablet, `small` mobile landscape, `tiny` mobile portrait). Check what the framework already scales (headings, section padding, footer) before overriding.
- **Page folders**: `create_page_folder` (Designer tool) creates "Untitled"; rename it with `update_page_settings` on the folder id. A folder owns its slug, so an overview page cannot also be `/folder`.
- **Designer connection**: snapshots and Designer-bound calls time out when the Designer tab is backgrounded. Headless data tools keep working. Ask the user to foreground the tab.
- **Never trust "no mobile frames"**: check the Figma page for 390 and 991 frames (named like `Home / 390 · Menu open`) before deciding responsive behaviour.
- **Component work through the HTML builder**: `scope_component_id` goes inside each action (not at the top level) and `parent_element_id` is an object `{component, element}`; otherwise the parent "is not found".
- **Accordion without a native Dropdown**: closed state at the `medium` breakpoint (`max-height: 0`, overflow hidden, native transition), an `is-open` combo for the open state, a chevron SVG with its own `is-open` combo for the rotation, and a ten-line footer script that only toggles those classes. Everything stays editable in the Style panel. Remove padding on the closed state or it still shows.
- **Defaults that fail an audit**: Webflow images are `loading=lazy` including the hero. Fix the LCP image with `set_attributes` (`loading=eager`, `fetchpriority=high`). A CSS background image has no responsive variants, so compress it hard (1600px, quality 50, under 150 KB) and swap the URL on the class. The open Navbar button gets Webflow's default grey `w--open` background; override it in site head CSS.
- **SEO fields via the API**: `update_page_settings` takes `seo {title, description}` and `openGraph {titleCopied, descriptionCopied, imageAssetId}` (camelCase); `bulk_update_pages_schema_markup` takes `jsonLdSchema` as an object. Page language, auto sitemap and Google font weights are Site settings in the Designer and are not reachable through the MCP: hand them to the user.
- **Publishing**: `publish_site` needs `publishToWebflowSubdomain: true` (staging) and is limited to one publish a minute. Edit everything first, then publish once.
- **Browser-pane testing**: the pane is throttled, so CSS transitions and the Navbar open animation stall for a few seconds. Wait 2 to 3 seconds before measuring or inject `transition: none !important`.

## Pages and SEO

- `create_page` accepts title, slug, folder, draft, a page to duplicate, SEO and Open Graph in one call.
- JSON-LD belongs in the page-settings schema field (`bulk_update_pages_schema_markup`), never in head or body code.
- Templates for the Marketplace carry no schema at all.

## Known limits and workarounds (learned on a full Client-First V3 conversion, MCP 2.2)

| Want | What happens | Do instead |
|---|---|---|
| Variable with a `color-mix()` custom value | Create and update both fail ("internal error") | Compute the mix and store static hex; tell the owner to switch it back to `color-mix` in the Designer if shades must follow the brand colour |
| Update a variable's base mode | Passing `mode_id: "base"` fails | Omit `mode_id` for the base mode; pass it for every other mode |
| Rename a collection or a mode, delete a collection, move a variable between collections | No action exists | Create the new collection, recreate variables, rebind every style (map old id to new id, dump styles, rebind, re-dump to prove zero references), then delete the old variables; owner renames modes and deletes the empty collection |
| `row-gap` / `column-gap` bound to a variable | Rejected ("does not support setting a variable of type length") | Use `grid-row-gap` and `grid-column-gap` |
| `outline-width` / `outline-offset` bound to a variable | Rejected | Static rem values; owner binds them in the Designer |
| `-webkit-line-clamp` utilities (`text-style-2lines`) | `-webkit-box-orient` rejected | Owner creates them in the Designer |
| `var(--css-name)` inside a property value (for example `grid-template-columns: repeat(auto-fit, minmax(min(var(--x), 100%), 1fr))`) | Webflow rewrites it to its own `@var_<id>` binding; it renders | Fine to use; an unknown variable name stays as literal text |
| Native Navbar | Not in the element builder's types | Owner drops a Navbar from the Add panel; the MCP then styles it (`set_style` on NavbarWrapper, Container, Brand, Menu, Link, Button) and sets links through `data_element_settings_tool set_settings` key `link` with `{mode: "page", to: pageId}` (NavbarLink rejects `set_link`) |
| Navbar link "Current" state colour | A `w--current` combo created by the MCP becomes `._w--current` and never matches | Owner styles the Current state in the Designer |
| Page link in a component link prop (default or instance value) | Rejected before v2.3 (server accepted only url, email, phone, popover, modal). v2.3 lists Link props to pages, files, sections and collection pages as fixed; untested by us | Try the page link first. If it is still rejected: URL path (`/folder/slug`) and tell the owner to switch it to a page link; plain Link elements take `set_link` with `linkType: "page"` |
| `move_element` before or after a component instance | Rejected ("Cannot move an element before a component instance") | Anchor on a non-instance sibling, or insert the new instance with `prepend`/`append` on the parent and remove the old one |
| Replace a component everywhere | No swap action | Build the new one, insert an instance next to every old instance (pages and inside other component definitions via `scope_component_id`), remove the old instances, confirm the old instance count is 0, then `unregister_component` |
| Component display name `Group / Identifier` | The group field does not change the name | Set both: `set_component_metadata` with `name: "Global / Nav"` and `group: "Global"` |
| Delete a class that a hidden or odd element still uses | Refused ("Ensure there are no usages") even when element queries find none | Leave it and list it for the owner's Style Cleaner |
| `update_prop` on Variant, Size, Layout or boolean visibility props | "not an updatable prop type" | Owner adds tooltips in the Components panel |
| Large batches | Calls with more than about 10 actions time out | Batches of about 10; after a timeout, re-read before re-running so nothing is duplicated |
| `element_snapshot_tool` | Fails with an empty error when the element's page is not the active canvas | `designer_tool switch_page` first; it cannot snapshot a component definition root, so snapshot an instance |
| Designer-backed tools stop working mid-task | "Unable to connect to Webflow Designer" | Ask the user to reopen the Designer with the MCP app link and keep the tab in the foreground |

## Verification

- `element_snapshot_tool` needs the Designer tab open and in the foreground, renders desktop only, and does not run embeds or custom code. First snapshot may show fallback fonts; re-snapshot.
- Full-page composites catch overlay and layering problems that isolated section snapshots hide.
- Published `.webflow.io` pages cannot be fetched by the agent's fetch tools; use a browser tool or ask the user to check.
- Publish to the `.webflow.io` staging domain freely when a rendered check needs it, and always before reporting done, with the link (`tahi-webflow-core`). Never publish to a custom domain without explicit confirmation (`tahi-core:launch`).

## Gotchas learned on a client build (Nov 2026)
- **Dynamic CMS links.** (v2.3 fixed component Link props to collection pages. Whether a plain Link block's collection-page setting is fixed is unknown: test it, and keep this workaround.) A Link block inside a Collection List could not get a working "Collection page" link through the API: the stored `collectionPage` mode publishes as a literal relative href (e.g. `news`). Fix: add a CMS field of type **Link** (e.g. "Page Link") holding `/news/<slug>` on every item, and bind the link setting to it with `data_element_settings_tool set_settings {key:"link", binding:{source_type:"cms", collection_id, field_id}}`. For a component instance (Button) use `data_component_props_tool set_component_instance_prop_values` with `type:"bindable"`. `href` is a reserved attribute name; a PlainText field cannot bind to a link. Keep Page Link in sync with the slug.
- **Collection List filters and sort must be written BEFORE children are bound** (seen before v2.3; v2.3 fixed Collection List filter and sort props, so recheck on the first list you build); writing them to a list that already has bound children fails with a "[Conflict] component map" error. Delete and recreate the list if needed.
- **set_attributes / set_settings on an element with an empty attribute list fail** with "[Conflict] component map": build the HTML with an initial attribute, add the real ones, then remove the placeholder.
- **Radio group name.** The published `name` comes from the form input name, not the Designer groupName. `name` is a reserved attribute. Build radios with `data_whtml_builder` using `<input type="radio" name="category">`, then re-add custom attributes (the builder drops them).
- **Boolean attributes.** An empty `open=""` is dropped on publish. Use `open="open"` (native details/summary accordions).
- **Components with a live CMS Collection List cannot be converted to a component**; copy and paste the section instead.
- **Aligned before/after reveal.** Keep both photos full size. Slide a clipping panel with the handle and counter-position the after photo with a CSS variable (`left: calc(var(--p) * -100cqw)` on the image, slider is `container-type: inline-size`), set `--p` from the drag script.
- **Figma budget.** About 200 calls a day and 10 a minute per seat, shared by every agent; a 11-section Home plus 4 pages used most of a day. Plan spec extraction (3 calls per section) before building.
- **Reviewing Haiku specs against screenshots** catches real errors (heading weights, Theme Light/Dark colour modes, baked-in photo captions, hidden layers): always run it before building.
