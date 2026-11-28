---
name: ux-critique
description: "UX at both ends of a design: a UX brief card before anyone designs or builds (who, the job, the primary action as a button label, what they need to see, click budget, states), and a short heuristic critique after (5-second read, walk the job, Nielsen and Laws of UX), capped at 10 findings. Use for 'what should this page do', 'who is it for', 'primary action', 'how many clicks', 'UX review', 'is this usable', 'CTAs are weak', 'lacks content depth', or before a new page or screen is briefed. States in Figma: flows-and-states. Full audits: the ui-ux-auditor agent."
---

# UX critique: decide the job first, check it last

Most UX problems are decided before any pixel: nobody wrote down who the page is for, what they came to do, or what they need to see to act. Then the critique at the end can only polish. This skill puts UX **at the brief** (a card, 10 minutes) and gives a **short critique** at the end that checks the page against that card.

Read `PROJECT.md` first (`tahi-core:tahi-project`), the sitemap or IA if there is one, and any analytics or client notes about the audience. Don't ask what those answer.

## 1. The UX brief card (before design or build)

One card per page or screen, in the brief or `docs/design/ux-{page}.md`. Every builder brief for visible work carries it.

```markdown
## UX card · {page or screen}
Who: {the main visitor or user, in one line; a second type if it really differs}
Arrives from: {search, an ad, the nav, an email link, a shared link, inside the app}
Job: {what they came to do, in their words: "find out if they can fix my deck", "approve this week's invoices"}
Primary action: {the one action: "Book a site visit"}
Secondary: {at most 2}
To act they need to see: {the proof and facts in order: what it is, for whom, price or effort, evidence, risk removed}
Click budget: {steps from arrival to the primary action done, e.g. 3}
States: {empty, loading, error, partial, success, first use, roles: the ones that apply}
Success signal: {what we'd measure or see: an enquiry, a completed task}
```

- **Content before layout.** The "need to see" list is the page's spine; sections come from it, in that order. That's where content depth comes from: a page that skips a step in that list feels thin however it looks.
- **The primary action is written as the button label** it will have. If you can't write the label, the job isn't clear yet.
- **Click budget:** count from arrival to done, compare with the best reference doing the same job (`tahi-design:ui-craft` `references/reference-set.md`, Mobbin or Page Flows for flows). Fewer steps beats more polish.
- **States** go to `tahi-design:flows-and-states` to be drawn, not invented by the builder.

## 2. The critique (a design or a built page)

Short, visible-first, from real screenshots (`tahi-design:design-critique` captures them) or Figma renders. Run it as UX row of the design-critique rubric, or on its own.

1. **5-second read.** Look at the first screen at 1440 and 390 for five seconds, then write: what is it, who is it for, what do I do next. Compare with the card. A mismatch is the top finding.
2. **Walk the job.** As the user on the card, from the "arrives from" point, step by step to the primary action done. Count steps, decisions, page loads and waits. Note every hesitation, dead end, lost context (filters reset, scroll lost, unsaved input) and surprise. Over the click budget is a finding.
3. **Check the "need to see" list** against the page in order: each item present, near the claim it supports, and before the ask.
4. **Heuristic pass.** Nielsen's 10 and the checkable Laws of UX as questions, each with what to look at: [references/heuristics.md](references/heuristics.md). Only report what you can point at.
5. **Lights and severity.** Each finding gets a light (from `tahi-design:design-partner`) mapped from NN/g severity:

| Light | NN/g severity | Means |
|---|---|---|
| 🔴 Red | 3 to 4, major or catastrophe | blocks or derails the job; a dead end; a missing error or empty state users reach |
| 🟡 Yellow | 1 to 2, cosmetic or minor | slows or confuses but they get there |
| 🟢 Green | 0 | checked, fine |

## Findings: short by default

- **At most 10 findings**, red first, unless a full audit was commissioned (then the `ui-ux-auditor` agent's full method applies and nothing is capped).
- Skip anything you can't point at in a screenshot, and anything under about 8px.
- Each finding: what the user hits, where (page, section, width, state, screenshot), the heuristic or law behind it, and the fix as a specific change ("Rename 'Learn more' to 'See pricing'; move the three client logos directly under the hero claim").
- At QA time, when Liam or the client has left comments, fix their comments; don't start a UX audit unless asked.

## Marketing pages: the extra checks

- The hero says what it is and for whom in plain words; no clever line that needs the subhead to explain it.
- Each claim has its proof beside it (a number, a logo, a quote, a photo of the real work), not in a separate band three sections down.
- The primary CTA repeats at natural decision points (after proof, at the end), with the same label; the page never has two different primaries competing.
- CTAs sell the next step and remove risk ("Book a free 20-minute call", "No card needed"), not "Get started".
- The page answers the top objections before the final ask (price, effort, time, trust).

## Product UI: the extra checks

- The most frequent task is the fewest clicks and visible without hunting.
- Bulk and repeated actions exist where users do something many times.
- Destructive actions are undoable or clearly confirmed; undo beats a confirm dialog for reversible ones.
- System status always visible: saving, saved, syncing, failed.
- Roles: each role sees what it can do, and a clear message where it can't.

## Reporting

Lead with the 5-second read and whether it matches the card, then the step count against the budget, then the findings (red first). End with the one change that would help the job most.
