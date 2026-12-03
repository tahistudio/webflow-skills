# Webflow MCP capability map (v2.3, 30 Nov 2026)

What the hosted Webflow MCP can do, which tool does it, and the limits. Built against **MCP v2.3** (changelog 30 Nov 2026, announced 2 Dec 2026). The build gotchas live in [mcp-playbook.md](mcp-playbook.md); this file is the "which tool, and may I" map.

Sources: [v2.3 changelog](https://developers.webflow.com/home/changelog/2026/11/30), [data tools reference](https://developers.webflow.com/mcp/tools/data-tools), [utility tools](https://developers.webflow.com/mcp/tools/utility-tools), [beta install page](https://developers.webflow.com/mcp/installing/beta), [announcement](https://webflow.com/updates/mcp-libraries-app-cards). Read 3 Dec 2026 from the docs, not from a live `tools/list`. When a session's tool list disagrees, the session wins: note it here.

## Endpoint

- Production: `https://mcp.webflow.com/mcp` (EU: `https://mcp.eu.webflow.com/mcp`). v2.3 is on production; no beta flag. Every Tahi per-client `*-webflow` server and the claude.ai Webflow connector point at the same hosted server, so they all get v2.3. They differ only in which sites the OAuth grant covers.
- Beta: `https://mcp.webflow.com/beta/mcp`. Don't use it for client work.
- v2.3 is additive: no tool or action was renamed. App Cards may need the connector reconnected once.

## Session start

1. `webflow_guide_tool` (`get_guidelines`, no parameters, read-only). Call it first; it is the server's own rules for the version you are connected to.
2. `data_sites_tool list_sites`, then `data_pages_tool list_pages`. Never guess ids.
3. `get_more_tools` if a tool you expect is missing from the session.

## What changed in v2.3

| Capability | Tool and actions | Limits and rules | Status for us |
|---|---|---|---|
| Component props: Link props to pages, files, sections and collection pages; Collection List filter and sort; selected items; props bound to Custom Elements | `data_component_props_tool` (`create_prop`, `update_prop`, `get_component_instance_props`, `set_component_instance_prop_values`, `reset_all_props_value`); bindings through `data_element_settings_tool` (`get_bindable_sources`, `set_settings`) | Webflow lists these as "component prop fixes"; the payload per prop type isn't documented. Run `get_bindable_sources` on the element first to see what it accepts | Untested by us. Try the native way first; keep the old workaround (playbook Known limits) as the fallback and record which worked |
| Read elements inside component slots | `data_element_tool` (`get_all_elements`, `query_elements`); the action isn't named in the docs | Reading only. Inserting into a slot was already `data_component_builder insert_in_slot` (component instances only) | Untested by us |
| Shared libraries | `data_libraries_tool` (18 actions): `list_libraries`, `list_installed_libraries`, `install_library` (also updates), `uninstall_library`, `share_library`, `push_library_updates`, `update_library_settings`, `import_library_resources`, changelog starters and `get_library_*_status` pollers, `get_site_library` | Install, share, import and changelogs run in the background: poll the status action. `409 library_task_in_progress` means another library job (even one in the Designer) is running: poll, then retry. Run the changelog and show it before `install_library` or `share_library`. Library components show in `data_component_tool` as `library:<libraryId>:<componentId>`; import them before placing. Libraries only move between sites in the same workspace. Plan limits ([Libraries API](https://developers.webflow.com/data/reference/libraries/overview)): sharing past the workspace's shared-library limit returns 402 `library_limit_reached`; auto-install, push updates and installing a code-component library return 403 `library_forbidden` on plans without them. Writes share 10 requests a minute per site; changelog previews have their own 10 | Read freely. **Liam's yes** before install, update, uninstall, share, push or unshare: they change other sites or remove content |
| Site performance audit | `performance_audits_tool audit_site_performance` (`site_id`, optional `type`: `syncScript`, `googleTagManager`, `duplicateLibrary`; optional `page_id`) | Reads saved Custom Code, GTM containers and script sets only. Finds render-blocking scripts, GTM in custom code, duplicate libraries (including a second jQuery or GSAP). **Does not** measure load time, Core Web Vitals or Lighthouse. `page_id` filters the results, not the audit | Read-only, run it in every dev QA pass. Still run Lighthouse or PageSpeed for speed |
| Web Application Firewall | `data_enterprise_tool`: `get_waf_rules`, `suggest_waf_changes`, `validate_waf_rule`, `test_waf_rules`, `test_waf_settings`, `update_waf_rule`, `update_waf_settings`, `delete_waf_rule` | MCP docs: Enterprise plan (Webflow's WAF update page says latest Scale and Enterprise plans; check the site). Rule types: IP, country, ASN, User-Agent. Bot bypass is two settings, `bypassVerifiedBots` and `bypassAuthorizedBots`. Needs a custom domain on Webflow's Cloudflare infrastructure: webflow.io and legacy domains aren't supported, so WAF only applies after go-live. You need permission to manage the site's custom domains. Flow: read (gives `siteStateHash`), test (gives a short-lived `previewToken`), apply. Each `update_waf_rule` replaces the whole config of that rule type: start from the `get_waf_rules` output and edit it, never write a fresh config. A preview checks the config, not traffic: it can't say which visitors a rule blocks. Turning off `bypassVerifiedBots` applies the rules to search crawlers and can hurt indexing. **Changes hit live traffic with no publish.** MCP can't create or revoke bot tokens | Reads and `validate`/`test`/`suggest` are fine. Any update or delete is a live site change: **Liam's yes every time**, with the test output shown |
| Campaigns and personalisation | `data_campaigns_tool` (24 actions): `list_campaign_hub_sites`, `list_campaigns`, `create_campaign` (from a confirmed markdown brief), page variations, `personalize_element` (bind a PlainText or ImageRef campaign field to a setting on a plain element), `personalize_property` (the same, to a prop on a component instance), `publish_campaign`, `publish_page_variations`, unpublish actions, results (`get_time_series`, `get_form_submissions_count`, `get_engaged_accounts`, `get_opportunity_summary`) | Needs Webflow Campaigns (MCP docs say Early Access; Webflow's Oct 2026 update says it can be bought: check the workspace). Create and publish are async: poll `get_campaign_task_status`. 1 campaign publish and 1 unpublish a minute per site; variations 30 requests a minute, up to 100 per call. Forms and ad-platform pushes stay in the Campaigns UI | Drafting campaigns and variations is fine on a sandbox. **Publish, unpublish and delete need Liam's yes** (publish can target a custom domain) |
| Optimize results | `data_optimize_tool` (8 read actions) | Needs the Webflow Optimize add-on. Read-only | Read freely when the client has it |
| Analyze reports | `data_analyze_tool` (12 read actions: traffic, top pages, dimensions, page flow, scroll depth, time on page, events, goals) | Needs the Webflow Analyze add-on. Read-only. Call `get_query_guide` first | Read freely when the client has it |
| App Cards (CMS tables, Analyze charts, asset galleries, site and page cards; side pane and fullscreen) | No separate tool: results from CMS, Analyze, assets and sites render as cards | Webflow lists Claude, ChatGPT and Grok Build (formerly Cursor). Untested by us whether Claude Code in a terminal shows cards | Handy for showing a client or Liam CMS items and assets in chat. Not QA evidence: a card is an API read, not a rendered page |

## Older tools worth knowing (pre-v2.3)

- `data_cms_tool list_collection_items` filters and sorts on custom fields (`filter[slug][op]`, `sort[slug]`; up to 10 filters and 3 sorts). This is the API item list, not a Collection List element's filter.
- `data_enterprise_tool` (Enterprise): 301 redirects, `robots.txt`, `/.well-known/` files, activity logs.
- `data_aeo_tool` (AEO add-on), `data_members_tool` (Enterprise), `data_comments_tool` (read threads, post replies), `data_sitemap_tool`, `data_localization_tool`, `data_fonts_tool`, `data_forms_tool`, `data_apps_tool` (Webflow Cloud).
- Utility: `ask_webflow_ai` (not on the EU server), `get_asset_preview` (by asset id).

## Still Designer-bound

`designer_tool`, `element_snapshot_tool` and `asset_tool upload_image_by_url` need the Designer open with the MCP Bridge App. Everything in the v2.3 table runs headless.

## Still not possible through the MCP (as of v2.3)

Unchanged by v2.3, so the playbook workarounds stand: native Navbar, Slider slides, Tabs, Dropdown, Lightbox; Classic (IX2) interactions; Initial Appearance; visibility conditions beyond a static or bound boolean (`set_visibility`; untested by us); slot restrictions and Marketer visibility; variant-type and visibility props (`update_prop` refuses them); bot tokens; backups and restores. If a later version fixes one, update this file and the playbook row in the same commit.
