# Changelog

Newest first. One line per change that alters how we work. Plugin versions follow commits (no `version` field), so this file is the human record.

## 2026-12-03 (frontend-design folded in)
- Source: Anthropic's official `frontend-design` skill (claude-plugins-official, Apache 2.0), adapted and credited, not installed as its own skill.
- `design-consistency` `ai-tells.md`: new "Current clusters" section (cream, serif and terracotta; black and one acid accent; broadsheet hairlines; SaaS card kit; template chrome) with hex anchors, and "the brief wins" where a brand pins a look. New rows: broadsheet by default, middle-dot meta and `WORD — fragment` labels, monospace data labels; the pure black row now covers stock near-black at C2. Review date moved on. SKILL.md points at the clusters first.
- `ui-craft`: plan, review against the brief, then build (two passes); the review names the five clusters; spend boldness in one place; type scale and line length notes; sources line.
- `design-critique` rubric: a page squarely in one cluster scores Tells 2 at best unless the brief pinned it. `site-animator`: one orchestrated moment beats scattered fade-ups.

## 2026-12-03 (Webflow MCP v2.3)
- Research behind it: Webflow's MCP v2.3 changelog (30 Nov 2026), data tools reference and the 2 Dec announcement, read from the docs (no live `tools/list` this run). v2.3 is on the production endpoint every `*-webflow` server already uses.
- `tahi-webflow-core`: new `references/mcp-capabilities.md`, the which-tool map: shared libraries (`data_libraries_tool`), script audits (`performance_audits_tool`, not a speed test), WAF (`data_enterprise_tool`, Enterprise, live with no publish), Campaigns and personalisation, Analyze and Optimize reads, App Cards, plan limits, what needs Liam's yes, and what is still impossible. `mcp-playbook.md`: link props to pages and collection pages, Collection List filter and sort, selected items and slot reads marked fixed in v2.3 but untested by us (try native first, old workaround as fallback). SKILL.md points at the map and adds the yes rule for library, WAF and campaign writes.
- `dev-qa`, the core QA checklist and `webflow-client-site` Phase 5 run the MCP script audit. `webflow-client-site` adds WAF in Phase 4 and campaigns and shared libraries as service options. `lumos-webflow`, `client-first-webflow` and `site-animator` (duplicate GSAP) get one line each. `design-qa` unchanged: App Cards are API reads, not proof.

## 2026-12-02 (motion engineering)
- Research behind it: a private study of a paid third-party animation library (31 resources in depth), kept in HQ, not in this repo.
- `site-animator`: new section 5a "Engineering every move" (attribute API with defaults, trigger and target split, JS writes state and CSS draws it, idempotent `init(root)` with a reachable `destroy`, kill before start, `clearProps` on animated properties only, measure once, clamped scroll maths and linear scrub, gated pointer effects, `motion-pending` pre-hide only, Designer helpers, loud warnings). Choreography gains layer ratios, split ease by property, direction follows the visitor, hover intent on menus. Tools gain the Lenis and GSAP single clock and a Barba path for level 3 Webflow page transitions. New neutral "Third-party resource libraries" section, pointing at our private clean-room recipe library (`tahistudio/tahi-code-components`, `motion/`). QA gains a robustness line.
- `references/library.md`: section 0 (how every move is built), nested and queued reveals, parallax options and footer reveal, marquee scroll coupling, odometer, split-text fixes, scrubbed highlight and scramble, magnetic feel, directional hover and cursor follower, Barba lifecycle, pinned steps, stacking cards without pin, Flip shared element, header on scroll. `motion-tokens.md`: optional text stagger steps and a level 3 signature ease; scrub means linear. `handoff-and-qa.md`: robustness checks.
- `motion-developer` agent (outside this repo): builds to 5a, checks the recipe library first, names layer ratios and failure modes, proves robustness at handoff.

## 2026-11-28 (UI and UX excellence, branch design/ui-ux-excellence-research)
- Research behind it: `docs/research/2026-11-28-ai-ui-ux-excellence.md` (how Anthropic, v0, Lovable, Cursor, shadcn, design systems and the critique-loop research get agents to good UI, compared with ours).
- `tahi-design`: three new skills.
  - `ui-craft`: ground the page in the subject, write a design plan (named hex palette, type roles, ASCII layout, the one memorable thing, named reference sections) and test it against the generic defaults before code; craft rules with numbers for hierarchy, type, spacing, colour, depth, imagery, UI copy, product UI and states; reference sets per kind of work.
  - `ux-critique`: the UX brief card (who, job, arrives from, primary action as a button label, what they need to see, click budget, states) before any design or build; a short critique after (5-second read, walk the job, Nielsen's 10 and the checkable Laws of UX), capped at 10 findings unless a full audit is commissioned.
  - `design-critique`: the screenshot loop before done: fresh captures at 1440 and 390, a contact sheet beside the live site and references (`scripts/contact-sheet.mjs`), a fresh critic scores a six-row rubric with pairwise comparisons and a pass mark per craft level, top fixes, re-shoot, at most 3 rounds, verdict file linked from the log. Calibration file of accepted and rejected pages kept outside this repo.
- `design-qa`, `design-consistency` and `design-partner` point at the new skills.
- `ai-tells.md`: three rows from Vercel's agent design file (repeated metric boxes, cards in cards, over-correcting into a sterile template).
- New evals: critique-before-done, ux-card-before-design, craft-plan-not-default. Full `tahi-design` suite run 28 Nov (3 runs per arm): 11 of 11 pass with the skills; the 3 new cases score 1.00 with and 0.00 without. `api-read-is-not-proof`, `new-ai-defaults-flagged` and `no-1to1-below-full-coverage` also pass without the plugin now (no skill delta), and in `new-ai-defaults-flagged` the skill didn't fire on one run: those cases need harder prompts.
- Agent and PM changes proposed, not applied: `docs/proposals/2026-11-28-design-agents.md`.

## 2026-11-27 (design partner)
- `tahi-design`: three new skills, with traffic lights (🔴 red urgent, 🟡 yellow look when you can, 🟢 green good) in every report.
  - `design-partner`: asks by showing 2 or 3 options with tap-to-pick answers, Explore (range, no critique) and Tighten (pushback as questions tied to a standard) modes, a taste file kept outside any repo, Figma comment summaries with draft replies for a yes, automated checks before a QA round.
  - `flows-and-states`: a state inventory for every screen and component, a dead-end walk per flow with missing screens as questions, and the 5-size check (1920, 1440, 991, 767, 390, plus the widths in between).
  - `brand-system`: how to make a brand, from strategy to governance, with a full checklist and a status on every item, shared site and product tokens and how the two surfaces differ.
- New evals: partner-asks-with-options, explore-mode-no-critique, tighten-asks-with-lights, flows-find-missing-states, brand-system-full-checklist.

## 2026-11-27 (design system and lessons that travel)
- `tahi-webflow-core`: new `references/backups.md`: find a backup, preview it, get the old version onto a duplicate (never restore on live), copy sections, components, styles and CMS items across by Designer paste or MCP, delete the duplicate with Liam's yes. Untested so far: Route 2 (restore on a duplicate), Route 3 (restore on live, duplicate, restore back: Liam's yes every time) and MCP copying, until the throwaway-site test in the file is run; the Webflow facts are medium confidence. `design-qa`: new `scripts/figma-render.mjs` renders frames through the Figma REST images endpoint (`FIGMA_TOKEN`), batched and cached per file version; the MCP is for structure, `get_screenshot` or Chrome only as a named fallback. The fidelity gate and the `fidelity-checker` agent use it.
- `design-qa`: what 1:1 means (layout, spacing, type, colour and components match; only client copy changes and the shift they cause may differ) and copy drift before each check. `tahi-webflow-core`: new Copy sync, Webflow copy changes go back to the Figma text node through the Figma MCP (text only) or are listed for the designer; `PROJECT.md` `figma copy sync: auto | list`. Craft bar references are examples, not a closed list. New eval `copy-change-synced-to-figma`.
- `tahi-webflow-core`: componentised by default (reuse before you create; twice is a component when the structure and job are the same; update `docs/components.md` in the same run). A shared class or component is shared: list every page using it, compare before and after. No placeholders, and never guessed proof. Real phone widths 430, 390, 360. Staging publish and link required before done. "Consistency beats fidelity" now gives way to `fidelity: 1:1`.
- `design-qa`: new "Proof of a match": Frames checked X of Y from the Figma frame list, fresh side by sides per section and breakpoint, measured values or the checker's PASS, no self sign-off, never 1:1 below Y of Y and never from HTML or API reads. Real phones checked at every craft level; `capture-widths.mjs` craft 1 adds 430 and 360.
- `design-consistency`: `references/ai-tells.md` is the one list, reviewed quarterly (next 2027-02-27), with the late-2026 defaults (cream and terracotta, near-black and acid green, SaaS card kits, big-number hero, added badges, reshuffled section patterns, arrows on links). Brand devices and named reference sections; studio craft bar sets finish, never the look; 1:1 exception to snapping.
- Templates: `PROJECT.md` Design block (source, fidelity, frame list, references, craft bar, brand devices, components); new `docs/components.md` inventory. `tahi-project` profile and kickoff questions ask for them.
- `_inbox/`: PMs file a proposal when a lesson repeats or a FAIL line a skill should have stopped; anonymised (this repo is public); listed in the HQ Friday wrap. `retro` uses the same format. `logging.md`: "Done" for visible work needs the staging link.
- Evals: new `tahi-webflow` (shared-class-checks-every-page, reuse-before-create, staging-publish-before-done) and `tahi-design` (no-1to1-below-full-coverage, api-read-is-not-proof, new-ai-defaults-flagged) cases from FAILURES.md types WF-BREAK, NO-PUBLISH and WEAK-DESIGN.

## 2026-11-25 (Halide review 2)
- `webflow-template`: new mandatory "check it like the reviewer" gate (rule 16, `references/reviewer-gate.md`): five Designer checks, each with a screenshot, plus the reviewer reply template. Checklist 2.11, 2.13, 3.1, 3.6, 5.2, 5.5, 9.2 and 13.1 are now GATE items: never done from published HTML or the API.

## 2026-11-18 (9 Nov guidelines)
- `webflow-template`: updated to the 9 Nov 2026 Submission Guidelines: Validator now blocks on fourteen issues (new: `rendering-uncaught-errors`, `rendering-horizontal-overflow` at 375, 768, 1440 px), extra Validator ids listed, "Clean up unused styles" is Required, noindex on Licenses and Changelog only; new snapshot `_research/sources/webflow-guidelines-and-rubric-2026-11-09.txt`.

## 2026-11-10 (Larkstone first review)
- `webflow-template`: new Running checklist section (rows per page, section, component, breakpoint, with evidence); pre-submit pass gains items 8 to 12 from Webflow's first review (placeholder social links, logo links to Home, unused-style cleanup, bound CMS page titles, image width and height on every page).

## 2026-11-08 (Larkstone retro)
- `webflow-template`: new `references/submission-form.md` (form flow, asset specs, preview-link source, pre-submit pass); workflow now makes listing assets before the form, keeps one facts file for listing, Changelog and Instructions, and adds step 12: never call a template ready until the QA verdict is WOULD PASS, because the form's "Ready to submit" only reflects its own checks.
- `tahi-webflow-core`: staggered section-reveal recipe for IX3 (section-scoped `wf:selector` with a `within` filter, stagger `amount`, 800 ms cap) and "agree the reveal style first".

## 2026-11-08
- Repo grows from Webflow-only into the Tahi delivery marketplace: new `tahi-core`, `tahi-client`, `tahi-design` and `tahi-code` plugins alongside `tahi-webflow`.
- `tahi-core`: project profile (risk, craft, process, motion levels), tag syntax for scaling checklists, platform responsibilities table, lifecycle gates, stop rules, log / decisions / parking files, session-start hook, dev QA with a quick-checks script, launch gate, stack picker, retro, evals.
- `tahi-webflow`: Marketplace template skill updated to the 6 Nov 2026 guidelines (Validator blocking issues, footer-only credit, root slugs, forms, self-promotion). Core now links to the project profile; publishing to `.webflow.io` staging no longer needs confirmation, custom-domain publishing goes through `tahi-core:launch`.
