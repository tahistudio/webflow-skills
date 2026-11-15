# Fidelity gate: Figma vs the built page, by machine

Builds from Figma skip sections, drop text and drift on padding, and agents skip the self-check they were told to do. This gate makes "matches the design" a measured result. The checker lives in `checker/` next to this skill (`node ~/.claude/skills/webflow-client-site/checker/fidelity.mjs`, shortened to `fidelity` below). The `fidelity-checker` agent runs it and reports; it never overrules a FAIL by eye.

## What it checks, per Figma section, at every Figma breakpoint frame

| Check | Level | How |
|---|---|---|
| Section found | FAIL | Figma section i maps to the page's i-th top-level section (or a selector in the map file) |
| Elements | FAIL | Every visible Figma text has a built counterpart in that section: the same text, or (copy changed) a built text of similar size near the same spot that shares a word (3+ letters) or a number with it, or sits within about 2 lines of where it should be and nearer that spot than any other Figma text's. "Where it should be" allows for the drift of the nearest matched text above. Nothing like that = "element missing" FAIL, naming the nearest built text (Liam can waive it if the text was dropped on purpose). In another section = FAIL. A Figma image or text button with none built = FAIL |
| Copy | WARN | Copy is a guide, not a rule (Liam, 14 Nov): changed wording is a WARN, never a FAIL |
| Placeholder | FAIL | Lorem ipsum (or "placeholder text") anywhere in the section, and Webflow's default text left in: "This is some text inside of a div block.", and a whole text that reads just "Heading", "Text Link", "Button Text", "Block Quote", "Field Label" or "Tab 1" (unless Figma has that exact text in the section). The one copy guardrail |
| Extra text | WARN | built text Figma doesn't have, sitting in a column between two Figma texts and overlapping both across (a row the client added, such as "Privacy policy" or a third contact). The gap below it is measured from the extra text, and the section height may grow by what the extra rows add, so a content change is never a spacing FAIL |
| Type | FAIL | font size, line height (multi-line text), weight, letter spacing, family. A rich text wrapper is read from its paragraphs |
| Spacing | FAIL | Text x position (by alignment), gap to the text above in the same column, top inset, bottom inset, section height |
| Counts | WARN | image and text-button counts that differ (zero built is the FAIL above). Controls (buttons with no text: slider arrows and dots, icon buttons, the nav menu button) are counted apart and only ever WARN. Webflow slider arrows and dots, `[role=button]` and `.w-nav-button` count as buttons |
| Order | WARN or FAIL | siblings built in another order (cards reordered). Same-style texts in a Figma row (same y) or column (same x) are compared in order; the top-most group built in another order gives the card anchors (usually the titles), and each other text joins the card of the one anchor above it in its column, up to the next text styled like that anchor (past the last anchor, only texts styled like another card's or within the tallest card's reach join, so a heading under the cards stays out). One WARN names both orders. Each card is judged in the slot it now sits in: its anchor at that slot's Figma x and against Figma's gap above that slot, its other texts (bullets, a line only one card has) at their own Figma spots moved by the card's x shift, with the gaps inside the card unchanged. Reordering alone, even with cards of different lengths, doesn't FAIL, but a card that is also off its slot, or spacing inside or between cards that differs from Figma, still FAILs. Where the text built straight above isn't the one Figma implies, the gap is a WARN left unchecked. A card's text built under another card's anchor (names reordered over bios that weren't) is a FAIL, "name and content no longer line up" (a WARN if the copy was changed, since the match is less certain). Any other text built above the one it follows in Figma is an order WARN with its gap unchecked |
| Visual | WARN | per-section pixelmatch against the Figma frame render (threshold 0.15, AA ignored); side-by-side sheet saved as evidence |

Leading trim: Figma text here is usually trimmed to cap height, CSS text isn't. When the build doesn't set `text-box-trim`, each spacing check is judged two ways and keeps the less severe result, with a note saying which reading passed: as CSS line boxes (padding and gaps copied from Figma pass) and on visible cap tops and baselines (a flex-centred nav, list row or button that looks exactly like Figma passes). Section height likewise passes at Figma's height or at Figma's height plus the extra height of the untrimmed line boxes stacked down the lowest text's column. The section also gets one WARN about the trim. Known blind spot: padding short by about the box-to-cap offset (around 7px on 24px text) can pass the inset on cap tops; the section height still FAILs it. When the build trims (`text-box: trim-both cap alphabetic`), only cap tops and baselines are compared. Which one is the Tahi standard is Liam's call.

Text position is measured from the text itself (each text node's line boxes), never from the boxes of the paragraphs around it, so a multi-paragraph rich text sits where its first line's glyphs are.

Tolerance: within 1px passes; within max(4px, 5%) is a logged snap (WARN, so drift by design stays visible); more is FAIL. Letter spacing: 0.1px pass, 0.3px WARN. Weight must match.

Not covered: widths between frames, hover and open states, colours, real Safari, images' content. Say so in reports.

## Workflow for one page

Run from the client's project folder. The checker writes `.fidelity/` there (spec, renders, state, reports).

1. **Spec, once per Figma version.** For each breakpoint frame of the page (desktop, tablet, mobile), run `checker/figma-spec.js` in `use_figma` with `FRAME_IDS` set to that one frame (one frame per call; `use_figma` returns 48 KB at most). The skill's PostToolUse hook saves the result to `.fidelity/spec/` straight from the tool response, so you never retype it. If the hook didn't run, `fidelity spec --transcript <session.jsonl>` does the same from the transcript.
2. **Frame renders, for the visual evidence.** `get_screenshot` with `maxDimension` set to the frame's height (Figma caps exports at 4096px; the checker scales), then `fidelity png --frame <id> --url <url from the tool>`. Prefer `get_screenshot` to `download_assets`, which also lists every raw image. Cache both per Figma version: Figma MCP allows 200 calls a day on Dev and Full seats and 20 a month on View and Collab.
3. **Start the gate:** `fidelity init --page <slug> --url https://<site>.webflow.io/<path> --frames <desktopId>,<mobileId>`. From now on the gate is on in this folder.
4. **Check the mapping:** `fidelity map --page <slug>` lists Figma sections next to the page's top-level sections. If the order or count differs, write a map file `{ "<figma section id>": "section.section_x", "<id>": { "skip": true, "reason": "global nav, checked on Home" } }` and re-run init with `--map map.json`. Claude may skip only sections named nav or footer; skipping anything else, dropping a frame or changing the page URL needs Liam's terminal. Skips show in every report and on the dashboard.
5. **Build a section, publish to staging** (`.webflow.io` only, Liam's standing yes of 13 Nov; never a custom domain), **run** `fidelity run --page <slug>` (exit 0 = all pass, 2 = gate closed). `--url` runs against another address as a report only and never changes the gate. Read the report path it prints. Fix each FAIL at the property and breakpoint it names. Re-run. A fix in one section can break another, so the run always covers the whole page.
6. **Three failed fix rounds on a section** make it `needs_human`: stop and put it on Liam's list with the numbers. A round is a run after a recorded Webflow change; re-running the same build doesn't count.
7. **Post the result** to the client's Tahi Dashboard QA round (below), then `opus-reviewer` re-runs at least one section and checks the numbers.

## The hooks (registered by this skill's frontmatter for the rest of the session)

- **PostToolUse:** saves fidelity specs from `use_figma` output (any Figma connector); records the time of every Webflow write (matched by tool name, any connector), so a pass from before a change is stale. A Webflow write with no page on the gate opens one that blocks "done" until `fidelity init` runs.
- **PreToolUse:** Claude's file tools (Write, Edit, Desktop Commander) can't touch `.fidelity/` or the gate markers, and Claude can't run `waive` or `close`. A shell command that names either folder is an allow-list: every part of it must only read (cat, type, gc, Get-Content, ls, dir, gci, head, tail, grep, rg, Select-String, ConvertFrom-Json, Where-Object, sort, test and similar; no method calls) or run the checker (`fidelity.mjs run|status|map|dashboard|png|spec|init`). So `del`, `ri`, `rmdir`, `sc`, `Clear-Content`, `find -delete`, redirects into the folder and `node -e` are all denied without listing each alias. While a gate is open, `git clean` (anything but a dry run `-n`) and stashing untracked files are denied too (as git subcommands only, so a commit message saying "clean" is fine), since either can delete `.fidelity`. A determined script could still get round it: the gate stops honest mistakes and skipped checks, and opus-reviewer re-runs the checker before sign-off.
- **Stop, SubagentStop (builder agents: webflow-developer, frontend-developer, motion-developer, webflow-template-builder, general-purpose, haiku-worker, sonnet-worker, opus-worker, claude), TaskCompleted:** blocked while any section is not pass, waived or skipped, or the build changed after the last run. After 3 blocks the open sections become `needs_human` and Claude may stop, saying so.
- **Fail closed:** an open gate also keeps a marker outside the project, `~/.claude/fidelity-gates/<hash of the project root>.json`, written by `init`, `run` and the hook, and removed only by `close`. If `.fidelity/state.json` goes missing, becomes unreadable or is switched off without `close`, Stop still blocks (same 3 rounds, then "needs Liam"), and `init` there needs Liam's terminal. A gate opened before markers existed gets its marker on its next run or hook event.
- **Tamper evidence:** every checker write of `state.json` (init, run, waive, close, the hook) saves a sha256 of the file in the marker. If `state.json` no longer matches (edited behind the checker's back, say a status set to waived), Stop, builder SubagentStop and build TaskCompleted block with the same 3 rounds, a hook write doesn't overwrite it, and `fidelity run` or `init` through Claude refuses to carry on from it. Liam accepts or resets it by running `fidelity run` (or `close`) in his own terminal, which saves a fresh fingerprint. A marker from before fingerprints gets one on its next write.

Only Liam waives a section or closes a page, in his own terminal: `fidelity waive --page about --section 1440:8438:14228 --reason "..."`, `fidelity close --page about` (or `--all`, which also clears a gate waiting for init, or a gate whose state is missing).

## Posting to the Tahi Dashboard (Site QA)

`fidelity dashboard --page <slug>` writes `.fidelity/dashboard-<slug>.json`: page status, viewport ticks and one comment per failing section per breakpoint, with the section's selector. Then with the Tahi Dashboard MCP:

1. `list_qa_sites` for the client's site (create it with `create_qa_site` only with Liam's yes).
2. Use the open internal round, or `start_qa_round` named `Fidelity check <page> <date>` on `staging`, chromium only.
3. `get_qa_round` to find the page's `round_page_id` (`add_qa_page` if the path isn't on the site yet).
4. `update_qa_round_page` with the status, note and viewport ticks; `add_qa_comment` for each comment.

Viewport names: 1680px and up = xl, 992 = desktop, 768 = tablet, 480 = mobile_l, under 480 = mobile_p. Posting needs Liam's dated yes in the brief, and never goes on a client-visible round.

## Where it runs

- **PC:** the inner loop, as above.
- **workvm (NUC):** pinned Chromium (Playwright 1.65.0) for stable baselines and parallel breakpoint renders. The checker lives at `~/Projects/fidelity-checker` (copied from this repo; re-copy after changes, `npm test` there). Copy `.fidelity/` to `~/qa/<client>-<page>/` and run the same command there. Max 4 workers until the second RAM stick is in (`FIDELITY_MAX_WORKERS`).
