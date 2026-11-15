#!/usr/bin/env node
// Claude Code hook for the fidelity gate. Registered by the webflow-client-site skill frontmatter.
// - PostToolUse (use_figma): saves fidelity specs straight from the tool response, so Claude never retypes them.
// - PostToolUse (Webflow write tools): records the time of the last build change, so an old pass goes stale.
//   With no page on the gate yet, it opens a gate that waits for `fidelity init`.
// - PreToolUse: Claude may not write, move or delete in .fidelity/ (state, specs, waivers) or the gate
//   markers, or waive and close. A shell command that names either may only read or run the checker.
// - Stop / SubagentStop / TaskCompleted: block "done" while any section check is not pass, waived or skipped,
//   or while a gate's marker says it is open but its state.json is gone, or was edited behind the
//   checker's back (it doesn't match the fingerprint in the marker). Fail closed.
import fs from "node:fs";
import path from "node:path";
import { findRoot, readState, writeState, findSpecs, saveSpecs, openSections, findMarkedRoot, readMarker, writeMarker, stateTampered } from "./lib/state.js";

const MAX_BLOCKS = 3; // then the open sections become needs_human and Claude may stop, saying so
const BUILDERS = /^(webflow-developer|frontend-developer|motion-developer|webflow-template-builder|general-purpose|haiku-worker|sonnet-worker|opus-worker|claude)$/;
// Match on the tool name, not the server name: connectors can be named by UUID.
const WEBFLOW_WRITE = new RegExp("^mcp__.+__(" + [
  "data_element_builder", "data_element_tool", "data_element_settings_tool", "data_whtml_builder", "data_style_tool",
  "data_component_builder", "data_component_tool", "data_component_props_tool", "data_component_variants_tool",
  "data_variable_tool", "data_pages_tool", "data_cms_tool", "data_interactions_tool", "data_assets_tool",
  "data_scripts_tool", "designer_tool", "data_sites_tool",
].join("|") + ")$", "i");
const FIGMA_SPEC = /^mcp__.+__use_figma$/i;
const FILE_TOOLS = /^(Write|Edit|MultiEdit|NotebookEdit)$|^mcp__.*(Desktop_Commander|filesystem).*__(write_file|edit_block|move_file|create_directory|edit_file)$/i;
const SHELL = /^(Bash|PowerShell)$|^mcp__.*Desktop_Commander.*__(start_process|interact_with_process)$/i;
const RUN = "node ~/.claude/skills/webflow-client-site/checker/fidelity.mjs";

// The checker's folders: .fidelity in the project and the gate markers in ~/.claude/fidelity-gates.
const PROTECTED = /(^|[\s'"=\\/(:{,@])(\.fidelity|fidelity-gates)([\\/\s'");|&,*{}]|$)/i;
// A shell command that names a protected folder is an allow-list: every part of it must only read,
// or run the checker itself. Everything else (del, ri, rmdir, sc, Clear-Content, find -delete, a
// redirect, node -e, ...) is denied, so new delete aliases don't need adding one by one.
const READERS = new Set(["cat", "type", "gc", "get-content", "ls", "dir", "gci", "get-childitem", "get-item", "gi", "head", "tail",
  "grep", "egrep", "fgrep", "rg", "select-string", "sls", "test-path", "resolve-path", "wc", "jq", "findstr", "select-object",
  "format-table", "ft", "format-list", "fl", "measure-object", "convertfrom-json", "out-string", "less", "more", "stat", "file",
  "cut", "column", "diff", "cmp", "find", "cd", "pushd", "popd", "set-location", "sl", "echo", "write-output", "write-host",
  "pwd", "get-location", "realpath", "basename", "dirname", "true", "sort", "sort-object", "where-object", "test", "[", "[["]);
// Shell keywords that only start or join a command; the command after them is checked on its own.
const KEYWORDS = new Set(["if", "then", "else", "elif", "fi", "do", "done", "while", "until", "!", "]", "]]"]);
const CHECKER_RUN = /^(run|status|map|dashboard|png|spec|init)$/;
const FIND_WRITES = /^-(delete|exec|execdir|ok|okdir|fprint|fprint0|fprintf|fls)$/i;
// Split a command into the simple commands it runs. Single-quoted text is literal in bash and
// PowerShell, so separators inside it don't count; `$(...)`, backticks and parentheses do.
function parts(cmd) {
  const s = cmd.replace(/'[^']*'/g, (q) => q.replace(/[;&|()`{}$\n]/g, " "));
  return s.split(/\r?\n|;|&&|\|\||\||\$\(|`|\(|\)|\{|\}|(?<![0-9>])&(?![>&\d])/).map((x) => x.trim()).filter(Boolean);
}
// Output redirects other than to /dev/null, $null or NUL, or into another stream (2>&1), write a file.
const badRedirect = (seg) => [...seg.replace(/"[^"]*"|'[^']*'/g, "''").matchAll(/(?:\d|&|\*)?>>?\s*(&\d|[^\s;|&<>]+)?/g)]
  .some((m) => !/^(&\d|\/dev\/null|\$null|nul)$/i.test(m[1] || ""));
function readOnlyPart(seg) {
  if (/^\$env:\w+\s*=/i.test(seg)) return /^\$env:\w+\s*=\s*("[\w.:\\/ -]*"|'[\w.:\\/ -]*'|[\w.:\\/-]+)$/i.test(seg);
  const words = (seg.match(/"[^"]*"|'[^']*'|\S+/g) || []).map((w) => w.replace(/^["']|["']$/g, ""));
  while (words.length && (/^[A-Za-z_]\w*=/.test(words[0]) || KEYWORDS.has(words[0].toLowerCase()))) words.shift(); // VAR=value, if, then
  if (!words.length) return true;
  // PowerShell property access left over from (Get-Content x | ConvertFrom-Json).pages, and a
  // Where-Object comparison on $_. Method calls are refused for the whole command in readOnly.
  if (/^\.[A-Za-z_]\w*(\.\w+|\[\d+\])*$/.test(seg)) return true;
  if (/^\$_(\.\w+)*(\s+-(eq|ne|like|notlike|match|notmatch|gt|lt|ge|le)\s+("[^"]*"|'[^']*'|[\w.]+))?$/i.test(seg)) return true;
  if (badRedirect(seg)) return false;
  const verb = words[0].split(/[\\/]/).pop().toLowerCase().replace(/\.exe$/, "");
  if (verb === "node") return /(^|[\\/])fidelity\.mjs$/i.test(words[1] || "") && CHECKER_RUN.test(words[2] || "");
  if (!READERS.has(verb)) return false;
  if (verb === "find" && words.some((w) => FIND_WRITES.test(w))) return false;
  if (verb === "rg" && words.some((w) => /^--pre(=|$)/.test(w))) return false;
  if (verb === "sort" && words.some((w) => /^(-o|--output)/.test(w))) return false;
  return true;
}
// A method call such as $_.Delete() or (Get-Item x).Delete() can write: refuse it outright.
const readOnly = (cmd) => !/[\w\])]\.\w+\s*\(/.test(cmd.replace(/'[^']*'/g, "''")) && parts(cmd).every(readOnlyPart);
// git clean (any form but a dry run) deletes untracked files, and with -x or -X ignored ones too:
// either can take .fidelity with it. So can stashing untracked files.
// Matched only as the git subcommand, so a commit message that says "clean" is fine.
const GIT_SUB = (p, sub) => new RegExp(`^git(\\s+(-C|-c)\\s+\\S+|\\s+--?[\\w-]+(=\\S+)?)*\\s+${sub}\\b`, "i").test(p);
const GIT_WIPE = (cmd) => parts(cmd).some((p) => (
  (GIT_SUB(p, "clean") && !/(^|\s)(-[a-zA-Z]*n[a-zA-Z]*|--dry-run)(\s|$)/.test(p)) ||
  (GIT_SUB(p, "stash") && /(^|\s)(-[a-zA-Z]*[ua][a-zA-Z]*|--include-untracked|--all)(\s|$)/.test(p))));

let input = {};
try { input = JSON.parse(fs.readFileSync(0, "utf8") || "{}"); } catch { process.exit(0); }
const ev = input.hook_event_name;
const cwd = input.cwd || process.cwd();
const root = findRoot(cwd);
const json = (o) => { process.stdout.write(JSON.stringify(o)); process.exit(0); };
const block = (msg) => { process.stderr.write(msg); process.exit(2); };
const deny = (why) => json({ hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: why } });
// A gate is open here if the state says so, or if a marker says so (state.json gone or unreadable).
const gateOpen = () => {
  try { if (root && readState(root).active) return true; } catch { return true; }
  return !!findMarkedRoot(cwd);
};

if (ev === "PreToolUse") {
  const t = input.tool_name || "", ti = input.tool_input || {};
  const target = [ti.file_path, ti.notebook_path, ti.path, ti.source, ti.destination].filter(Boolean).join(" ");
  const cmd = String(ti.command || "");
  const OWNED = "The .fidelity folder and the gate markers belong to the fidelity checker. Change the build and re-run `fidelity run`; waivers and closing a page are Liam's to do in his own terminal.";
  if (FILE_TOOLS.test(t) && PROTECTED.test(target)) deny(OWNED);
  if (SHELL.test(t)) {
    if (/fidelity(\.mjs)?["']?\s+(waive|close)\b/.test(cmd)) deny(OWNED);
    if (PROTECTED.test(cmd) && !readOnly(cmd)) deny(OWNED + " A command that names .fidelity may only read it (cat, type, Get-Content, ls, dir, head, tail, grep, rg, Select-String) or run the checker (run, status, map, dashboard, png, spec, init).");
    if (GIT_WIPE(cmd) && gateOpen()) deny("A fidelity gate is open in this folder, and git clean or stashing untracked files would delete .fidelity with the rest. Use a dry run (-n), or leave it to Liam.");
  }
  process.exit(0);
}

if (ev === "PostToolUse") {
  const t = input.tool_name || "";
  if (FIGMA_SPEC.test(t)) {
    const specs = findSpecs(input.tool_response);
    if (specs.length) {
      const saved = saveSpecs(root || cwd, specs);
      json({ hookSpecificOutput: { hookEventName: "PostToolUse", additionalContext: `Fidelity spec saved by the hook: ${saved.join("; ")}.` } });
    }
  } else if (WEBFLOW_WRITE.test(t)) {
    if (root) {
      let st = null; try { st = readState(root); } catch { /* unreadable: the Stop hook fails closed */ }
      // An edited state.json is left as it is, so Stop still sees the edit (writing would bless it).
      if (st?.active && !stateTampered(root)) { st.lastWebflowWriteAt = new Date().toISOString(); writeState(root, st); }
    } else {
      fs.mkdirSync(path.join(cwd, ".fidelity"), { recursive: true });
      writeState(cwd, { version: 1, active: true, needsInit: true, pages: {}, gate: { blocks: 0 }, lastWebflowWriteAt: new Date().toISOString() });
      json({ hookSpecificOutput: { hookEventName: "PostToolUse", additionalContext:
        "Fidelity gate: Webflow changed but no page is under the fidelity check. Before reporting any section done, set it up from this client folder as ~/.claude/skills/webflow-client-site/references/fidelity-gate.md says (figma-spec.js, then fidelity init)." } });
    }
  }
  process.exit(0);
}

let st = null;
if (root) { try { st = readState(root); } catch { st = null; } }
// Fail closed: the marker says a gate is open here but its state is gone, unreadable or switched
// off without `fidelity close`, or state.json doesn't match the fingerprint the checker last wrote.
// Block "done" the same way, with the same 3-round hand-over to Liam.
const marked = findMarkedRoot(cwd);
const tampered = !!(root && st && stateTampered(root));
const broken = root && (!st || tampered) ? root : marked && (!root || root === marked) && !st?.active ? marked : null;
if (broken) {
  if (ev === "SubagentStop" && !BUILDERS.test(input.agent_type || "")) process.exit(0);
  const why = tampered
    ? `Fidelity gate: .fidelity/state.json in ${broken} was changed outside the checker (it doesn't match the fingerprint the checker saved in ~/.claude/fidelity-gates). ` +
      "Don't report the build as done, and don't edit .fidelity. Liam re-runs `fidelity run` (or `fidelity close`) in his own terminal to accept or reset it."
    : `Fidelity gate: the gate in ${broken} is open (its marker in ~/.claude/fidelity-gates says so), but .fidelity/state.json is missing, unreadable or was switched off without \`fidelity close\`. ` +
      "Don't report the build as done. Restore .fidelity (git, a backup or the NUC copy) and re-run the checker, or Liam closes the gate in his own terminal with `fidelity close --all`.";
  if (ev === "TaskCompleted") {
    if (/\b(section|page|build)\b/.test(`${input.task_subject || ""} ${input.task_description || ""}`.toLowerCase())) block(why);
    process.exit(0);
  }
  if (ev !== "Stop" && ev !== "SubagentStop") process.exit(0);
  const blocks = (readMarker(broken)?.blocks || 0) + 1;
  if (blocks > MAX_BLOCKS) { writeMarker(broken, { blocks: 0 }); json({ systemMessage: `${why} Still like this after ${MAX_BLOCKS} rounds: needs Liam.` }); }
  writeMarker(broken, { blocks });
  block(`${why} (Round ${blocks} of ${MAX_BLOCKS}.)`);
}
if (!st || !st.active) process.exit(0);
if (!readMarker(root)) writeMarker(root); // a gate opened before markers existed gets one now
const active = Object.fromEntries(Object.entries(st.pages).filter(([, p]) => !p.closed));
const noPage = st.needsInit && !Object.keys(active).length
  ? [{ page: "(none)", key: "init", width: "-", name: "no page set up, run fidelity init", status: "pending" }] : [];
const open = noPage.concat(openSections({ pages: active }).filter((s) => s.status !== "skipped" && s.status !== "needs_human"));
const human = openSections({ pages: active }).filter((s) => s.status === "needs_human");
const stale = st.lastWebflowWriteAt && (!st.lastRunAt || st.lastWebflowWriteAt > st.lastRunAt) && !noPage.length;
const list = (arr) => arr.slice(0, 15).map((s) => `- ${s.page} ${s.width}px "${s.name}": ${s.status}${s.fails ? ` (${s.fails} fails)` : ""}`).join("\n");

if (ev === "TaskCompleted") {
  const text = `${input.task_subject || ""} ${input.task_description || ""}`.toLowerCase();
  const esc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const named = (n) => n.length >= 4 && new RegExp(`\\b${esc(n)}\\b`).test(text);
  const hit = open.filter((s) => named(s.name.toLowerCase().trim()) || (s.key !== "init" && text.includes(s.key.split(":").slice(1).join(":"))));
  if (hit.length || ((stale || noPage.length) && /\b(section|page|build)\b/.test(text)))
    block(`Fidelity gate: this task can't close yet.\n${hit.length ? list(hit) : stale ? "The build changed after the last check." : list(noPage)}\nRun \`${RUN} run\` and fix every FAIL first.`);
  process.exit(0);
}

if (ev === "Stop" || ev === "SubagentStop") {
  if (ev === "SubagentStop" && !BUILDERS.test(input.agent_type || "")) process.exit(0);
  if (!open.length && !stale) {
    if (st.gate?.blocks) { st.gate.blocks = 0; writeState(root, st); }
    if (human.length) json({ systemMessage: `Fidelity gate: ${human.length} section checks need Liam (3 fix rounds failed):\n${list(human)}` });
    process.exit(0);
  }
  st.gate = st.gate || { blocks: 0 };
  st.gate.blocks = (st.gate.blocks || 0) + 1;
  if (st.gate.blocks > MAX_BLOCKS) {
    for (const s of open) if (s.key !== "init") st.pages[s.page].sections[s.key].status = "needs_human";
    st.gate.blocks = 0; writeState(root, st);
    json({ systemMessage: `Fidelity gate: still failing after ${MAX_BLOCKS} rounds. Not done, needs Liam:\n${list(open)}${stale ? "\n(The build also changed after the last check.)" : ""}` });
  }
  writeState(root, st);
  block(`Fidelity gate (round ${st.gate.blocks} of ${MAX_BLOCKS}): the build is not done.\n` +
    (stale ? "The Webflow build changed after the last check: publish to staging and re-run the checker.\n" : "") +
    (open.length ? `Open section checks:\n${list(open)}\n` : "") +
    `Fix each FAIL in ${st.lastReport || "the report"}, publish to staging, then run \`${RUN} run\`. Don't report the page as done.`);
}
process.exit(0);
