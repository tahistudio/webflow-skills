# Backups: find one, open it, copy from it without rolling back

Use this when someone wants something back from an older version of a site: a deleted section, an old style, a component before it was changed, or CMS items. **Never restore a backup on the live project to get at old work.** A restore replaces the whole project, CMS included, and that is a rollback. Get the old version onto a separate site and copy across from there.

> **Status (27 Nov 2026): not yet tested.**
> - The Webflow facts below are medium confidence. They come from search snippets and secondary guides, because Webflow's help centre blocked automated reads. Sources: `_HQ/projects/hq-upgrade/research-backups-and-figma-renders.md`.
> - Route 2 depends on whether a duplicated site keeps the original's backups, which Webflow doesn't document.
> - Copying by MCP into or out of a duplicate is also untested.
> - Until the test at the end has been run and recorded here, treat Routes 2 and 3 as unproven, and say so to anyone relying on them.

## What Webflow keeps

- **Where:** in the Designer, Settings (the gear) > Backups. The same list is also under Site settings > Backups.
- **When it saves one:** every 50th auto-save, whenever a backup is restored (it saves the current version first), and by hand with Ctrl or Cmd+Shift+S (add a description). There are no scheduled backups, so a quiet site may have very few.
- **How many:** paid site plans (Basic, CMS, Business, Enterprise) keep them all. A free Starter site in a free Workspace can only restore the 2 most recent.
- **What a restore does:** it overwrites the whole project with the old version, CMS included (most likely pages, styles, components, interactions and some site settings too; Webflow's wording is "whole project"). CMS items made since that backup are gone, every item's "Published on" date resets and scheduled items go back into the queue. Backups from before 25 Mar 2024 also give collections and items new IDs. It also resets the reCAPTCHA keys (Site settings > Forms). On ecommerce sites it asks whether to include inventory, and saying no resets stock levels and turns tracking off. Sites with extra locales can have publishing disabled. A restore doesn't publish anything by itself.
- **The API and the MCP can't do any of this.** The Webflow MCP and the Data API have no backup, restore or duplicate actions. Finding, previewing, duplicating and restoring are done in the browser, by Liam or a session with a browser signed in to Webflow. The copying (Step 3) should work through the MCP, as long as it can see the duplicate. That's unverified until the test has been run.

## Step 1: find the backup

1. Open the **live** site's Designer > Settings > Backups. Find the backup by date and description. Write down its date, time and description.
2. Hover over it and click the eye icon to **preview** it. The preview opens read-only in a new tab and changes nothing. Check that it holds what you're after.
3. Before you do anything else, make a manual backup of the live site now (Ctrl or Cmd+Shift+S, "before copying from backup {date}"). This is free and changes nothing.

## Step 2: get the old version somewhere safe. Pick the smallest route that works

**Route 1: preview only (no restore).** Use this for a few texts, values or one section you can rebuild. Read what you need from the read-only preview, such as copy, class names, spacing and the element structure, then rebuild it on the live site with existing classes and components (Step 3). Webflow doesn't let you copy elements out of a read-only view, so this means reading and rebuilding, not pasting.

**Route 2: duplicate, then restore on the duplicate.** Use this for whole sections, pages, components or CMS items, once the test below says a duplicate keeps its backups.
1. Dashboard > the site's menu > Duplicate. Name it `{site} backup {date} DELETE AFTER`, in the same Workspace and with no hosting plan. On a Starter Workspace, check there's a free site slot first.
2. If you'll copy by MCP, check the MCP can see the duplicate (`data_sites_tool` > `list_sites`) and note its site ID. A client's MCP connection may only cover that client's sites.
3. Open the duplicate's Designer > Settings > Backups. Find the backup by its date and description and restore it **there**.
4. Check the site name in the Designer's top bar before you click Restore. It must say the duplicate.
5. Never publish the duplicate, and never connect a domain to it.

**Route 3: restore on live, duplicate, restore back. This is the rollback Liam asked to avoid.** Use it only if Route 2 fails and Route 1 isn't enough, and only with **Liam's yes every time**. When you ask, list the side effects (What a restore does, above), so he knows what he's agreeing to. The live project is rolled back while it runs, and one publish by anyone during that window puts the old site on the live domain.
1. **Snapshot first:** duplicate the live site as it is now (`{site} snapshot {date} DELETE AFTER`). If anything goes wrong, this is the copy you rebuild from.
2. **Freeze writes:** pick a time when nobody is editing. Tell the client's Editors not to touch the site. Pause anything that writes to the CMS or publishes (Zapier or Make, API integrations, scheduled items, Webflow Cloud jobs). Don't publish until the end.
3. Export every CMS collection to CSV, and note each collection's item count.
4. Make a manual backup ("before route 3, {date}").
5. Restore the old backup on live, then duplicate the site (the duplicate now holds the old version). Then restore live from your manual backup from step 4 (Webflow also saves one automatically at the first restore).
6. **Check live is back before you unfreeze:**
   - the latest page edits;
   - CMS item counts against step 3;
   - the item IDs the site's integrations use;
   - the reCAPTCHA keys (Site settings > Forms; restores reset them);
   - ecommerce stock and tracking;
   - that locales can still publish.
7. Unfreeze, and log it in `docs/log.md` with the times.
8. CMS "Published on" dates will have reset on live. Say so in the report.
9. The snapshot is deleted with the duplicate (Step 4).

## Step 3: copy from the duplicate into the live site

Copy into the **current** build, following its rules: reuse the inventory in `docs/components.md`, use existing classes and variables, and make no new near-duplicates (SKILL.md, Components).

| What | How | Watch for |
|---|---|---|
| A section or page | Designer: right-click the element on the duplicate > Copy to another site, or copy and paste between the two Designers open in the same browser. You need access to both sites, and you can't copy from a read-only view. Or by MCP: read the structure from the duplicate (`data_element_tool`, element snapshot) and rebuild it on live with the live site's classes | Pasted classes that clash get a number suffix (`card 1`): rename them to the existing class and delete the copy. Variables may arrive as fixed values: bind them again. Your own components arrive as plain elements: swap in the live component instance. CMS bindings, code components and base tag styles don't carry. GSAP interactions do carry. |
| A component as it was | Rebuild the old version as a **variant** or a prop change on the live component, not a second component, unless the inventory says it is different on purpose | Every page that uses it (the "Used on" column). Check each one at every breakpoint |
| A style value | Read it on the duplicate (`get_styles`), then set it on the live class | A shared class changes everywhere it is used: check the pages listed for it in the inventory |
| CMS items | MCP: list the items on the duplicate (`data_cms_tool`) and create them on live **as drafts**. Match reference and multi-reference fields by slug, because IDs differ between sites. Re-upload images to live assets. For plain fields, a CSV export and import also works | Slug clashes with items made since. Drafts until the owner checks them. Never overwrite a live item without a yes |

Then publish to **staging** only, check it like any other change (`qa-checklist.md`, every breakpoint), log what came from which backup in `docs/log.md`, and update `docs/components.md` if a component or shared class changed.

## Step 4: clean up

- Leave the duplicate (and any Route 3 snapshot) in place until the owner has checked staging.
- **Deleting needs Liam's yes.** Ask with each site's exact name, and check that it is the duplicate or snapshot, not the live site, before deleting.

## Test (run once, then record the result here)

Liam names the site. The brief says "the Sandbox site". If there isn't one, use a new throwaway site in Tahi's Workspace, never a client site. Someone with a browser signed in to Webflow runs steps 1 to 4, 6 and 7. An agent can run the MCP half of step 5.
1. Make a site with one page, one form and two CMS items. Make manual backup A ("test A").
2. Change the heading, add a third CMS item, and make backup B.
3. **Route 2:** duplicate the site. Open the duplicate's Settings > Backups. **Does it list A and B?** If it does, Route 2 is proven.
4. On the duplicate, restore A. Check the original still shows B's heading and all three CMS items.
5. Copy A's heading section back into the original, once with Designer copy and once by MCP. For the MCP, check first that `list_sites` shows the duplicate. Note which class suffixes and variable bindings needed fixing.
6. **Route 3 dry run** (on the throwaway, the same day):
   - Note the reCAPTCHA keys, item IDs and Published-on dates.
   - Restore A on the original, duplicate, then restore B.
   - Record what came back and what didn't: heading, item count, item IDs, Published-on dates, reCAPTCHA keys.
7. Record the date, who ran it and each result in the status note at the top of this file. Then delete the test sites, with Liam's yes.
