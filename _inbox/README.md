# Inbox: proposed skill changes

Lessons from projects land here as proposals. Skills are never edited mid-project on a hunch; a proposal waits here until it is reviewed.

## Who files, and when

- **A PM or any project session, any time**, when one of these happens:
  - the same lesson shows up in a second project (check the other projects' LESSONS.md, or the HQ Friday wrap);
  - a `FAIL:<type>` line goes into a project's LESSONS.md and a skill rule or check would have stopped it;
  - a skill rule turned out to be wrong, or two skills contradict each other.
- **`tahi-core:retro`** at the end of a project.
- Anyone, by hand.

Don't edit the skill itself from the project. File here, carry on with the project, and keep the project's own LESSONS.md line.

## This repo is public: no client data

Name the client as "a client" or by stack and type ("a Client-First brochure site"). No client names, people, URLs, amounts, quotes, screenshots or copy. Point at the evidence by its path in the private records (for example `clients/<client>/docs/LESSONS.md:4`), so a reviewer with access can check it.

## Format

One file per proposal: `YYYY-MM-DD-{topic}.md` (no client name in the file name).

```markdown
## {date} · {skill name} · {FAIL type, if any: WF-BREAK, NO-PUBLISH, WEAK-DESIGN, ...}
Problem: what happened, anonymised, with the evidence path.
Seen in: how many projects, and the evidence path for each.
Proposed change: the rule to add, change or delete, word for word, and the file it goes in.
Check: how we'd know it worked (an eval case, a hook, a count in the Friday wrap).
Scope: which levels or stacks it applies to (tags).
Filed by: {PM for <project> | retro | name}
```

## Review

- **Every Friday** the HQ Friday wrap lists what is waiting here, oldest first, with the skill each belongs in (`_HQ/scheduled/prompts/hq-friday-wrap.md`, "Lessons that travel").
- **Monthly**, or sooner when Liam says yes in the wrap: for each proposal, merge it into the one skill that owns the rule (never copy a rule into two skills), reject it, or leave it for more evidence. A merged lesson that came from a FAIL type also gets an eval case in that plugin's `evals/`. Delete the file once it is merged or rejected, add a line to `CHANGELOG.md`, and run the evals for any plugin you changed.
