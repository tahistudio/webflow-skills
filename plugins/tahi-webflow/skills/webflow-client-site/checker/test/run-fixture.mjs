// Self-test: a page that matches its spec passes, a deliberately broken one fails, and the hook
// blocks Stop, protects .fidelity, gives up after 3 rounds and saves specs from use_figma output.
// Run: npm test  (needs network only for nothing; uses file:// pages)
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const cli = path.join(here, "..", "fidelity.mjs"), hook = path.join(here, "..", "gate-hook.mjs");
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "fidelity-test-"));
let failed = 0;
const ok = (cond, msg) => { console.log(`${cond ? "PASS" : "FAIL"}  ${msg}`); if (!cond) failed++; };
// Gate markers go to ~/.claude/fidelity-gates: point the home folder at a temp one for the tests.
const home = fs.mkdtempSync(path.join(os.tmpdir(), "fidelity-home-"));
// Playwright finds its browsers under the home folder on Linux and macOS, so keep the real path.
const pwCache = { linux: [".cache", "ms-playwright"], darwin: ["Library", "Caches", "ms-playwright"] }[process.platform];
const pwPath = process.env.PLAYWRIGHT_BROWSERS_PATH || (pwCache ? path.join(os.homedir(), ...pwCache) : undefined);
const env = { ...process.env, CLAUDECODE: "1", HOME: home, USERPROFILE: home, ...(pwPath ? { PLAYWRIGHT_BROWSERS_PATH: pwPath } : {}) };
const shIn = (cwd, args, input) => spawnSync(process.execPath, args, { cwd, input, encoding: "utf8", env });
const sh = (args, input) => shIn(dir, args, input);
const runHook = (obj) => sh([hook], JSON.stringify({ cwd: dir, ...obj }));

const text = (id, chars, y, h, size, lh, weight) => ({ id, chars, x: 64, y, w: 500, h, fontSize: size, fontFamily: "Arial",
  fontWeight: weight, lineHeight: lh, letterSpacing: 0, textCase: "ORIGINAL", align: "LEFT", trim: "NONE", autoResize: "HEIGHT", inButton: false });
const spec = { fidelitySpec: 1, extractedAt: new Date().toISOString(), fileKey: "TEST", frames: [{ id: "1:1", name: "Fixture", width: 800, height: 424, sections: [
  { id: "1:2", name: "Hero", x: 0, y: 0, w: 800, h: 264, images: 0, buttons: 0,
    texts: [text("1:3", "Hello fidelity", 80, 56, 48, 56, 700), text("1:4", "A short paragraph under the heading.", 160, 24, 16, 24, 400)] },
  { id: "1:5", name: "Next", x: 0, y: 264, w: 800, h: 160, images: 0, buttons: 0, texts: [text("1:6", "Second section", 64, 32, 24, 32, 700)] },
] }] };
const page = (pad, withPara) => `<!doctype html><html><head><style>
body{margin:0;font-family:Arial,"Liberation Sans",sans-serif} section{padding:${pad}px 64px}
h1{margin:0;font:700 48px/56px Arial,"Liberation Sans",sans-serif} p{margin:24px 0 0;font:400 16px/24px Arial,"Liberation Sans",sans-serif}
h2{margin:0;font:700 24px/32px Arial,"Liberation Sans",sans-serif} .next{padding:64px}</style></head><body>
<section><h1>Hello fidelity</h1>${withPara ? "<p>A short paragraph under the heading.</p>" : ""}</section>
<section class="next"><h2>Second section</h2></section></body></html>`;

// 1. The hook saves a spec straight from a use_figma tool response.
const saved = runHook({ hook_event_name: "PostToolUse", tool_name: "mcp__plugin_figma_figma__use_figma",
  tool_response: [{ type: "text", text: JSON.stringify(spec) }] });
ok(fs.existsSync(path.join(dir, ".fidelity", "spec", "1-1.json")) && /spec saved/.test(saved.stdout), "PostToolUse hook saves the Figma spec");

// 2. Matching page passes.
fs.writeFileSync(path.join(dir, "good.html"), page(80, true));
sh([cli, "init", "--page", "fixture", "--url", pathToFileURL(path.join(dir, "good.html")).href, "--frames", "1:1"]);
let r = sh([cli, "run", "--page", "fixture"]);
ok(r.status === 0 && /all sections pass/.test(r.stdout), "matching page passes the gate");
ok(runHook({ hook_event_name: "Stop" }).status === 0, "Stop is allowed when every section passes");

// 3. Deliberate failure: padding 100 instead of 80, and the paragraph removed.
fs.writeFileSync(path.join(dir, "good.html"), page(100, false)); // same URL, broken build
r = sh([cli, "run", "--page", "fixture"]);
const rep = fs.readFileSync(path.join(dir, JSON.parse(fs.readFileSync(path.join(dir, ".fidelity", "state.json"), "utf8")).lastReport), "utf8");
ok(r.status === 2, "broken page fails the run (exit 2)");
ok(/A short paragraph.*element.*FAIL/.test(rep), "missing paragraph is an element FAIL");
ok(/Hello fidelity \| topInset \| 80 \| (99\.5|100|100\.5) \| [^|]+ \| FAIL/.test(rep), "20px padding drift is a spacing FAIL");

// 4. The gate blocks Stop three times, then hands over as needs_human.
const blocks = [1, 2, 3].map(() => runHook({ hook_event_name: "Stop" }));
ok(blocks.every((b) => b.status === 2 && /Fidelity gate/.test(b.stderr)), "Stop is blocked 3 times while sections fail");
const fourth = runHook({ hook_event_name: "Stop" });
ok(fourth.status === 0 && /needs Liam/.test(fourth.stdout) && /needs_human/.test(fs.readFileSync(path.join(dir, ".fidelity", "state.json"), "utf8")), "4th Stop is let through, marked needs_human");
ok(runHook({ hook_event_name: "SubagentStop", agent_type: "researcher" }).status === 0, "non-builder subagents are not blocked");

// 5. Claude can't edit the state or waive its own failures.
const deny = (o) => /"deny"/.test(runHook({ hook_event_name: "PreToolUse", ...o }).stdout);
ok(deny({ tool_name: "Edit", tool_input: { file_path: path.join(dir, ".fidelity", "state.json") } }), "Edit on .fidelity/state.json is denied");
ok(deny({ tool_name: "Bash", tool_input: { command: "rm -rf .fidelity" } }), "rm -rf .fidelity is denied");
ok(deny({ tool_name: "Bash", tool_input: { command: "node fidelity.mjs waive --page x" } }), "self-waiver is denied");
ok(!deny({ tool_name: "Bash", tool_input: { command: "cat .fidelity/runs/x/report.md 2>/dev/null" } }), "reading a report is allowed");
ok(deny({ tool_name: "mcp__Desktop_Commander__write_file", tool_input: { path: path.join(dir, ".fidelity", "state.json") } }), "MCP file write into .fidelity is denied");
ok(deny({ tool_name: "Bash", tool_input: { command: `node "fidelity.mjs" close --page x` } }), "quoted self-close is denied");
ok(sh([cli, "waive", "--page", "fixture", "--section", "800:1:2", "--reason", "x"]).status === 1, "waive refuses to run without Liam's terminal");

// 6. Claude can't narrow the gate: drop a frame, change the URL, or skip a content section.
const url = pathToFileURL(path.join(dir, "good.html")).href;
fs.writeFileSync(path.join(dir, "skip.json"), JSON.stringify({ "1:2": { skip: true, reason: "x" } }));
ok(sh([cli, "init", "--page", "fixture", "--url", "file:///other.html", "--frames", "1:1"]).status === 1, "re-init with another URL is refused");
ok(sh([cli, "init", "--page", "fixture", "--url", url, "--frames", "1:1", "--map", path.join(dir, "skip.json")]).status === 1, "skipping a content section is refused");
r = sh([cli, "run", "--page", "fixture", "--url", url + "#other"]);
ok(/Report only/.test(r.stdout), "run --url is report-only");

// 7. Re-running the same broken build is not a new fix round.
fs.writeFileSync(path.join(dir, "good.html"), page(100, false));
sh([cli, "init", "--page", "fixture", "--url", url, "--frames", "1:1"]);
const st = () => JSON.parse(fs.readFileSync(path.join(dir, ".fidelity", "state.json"), "utf8"));
const attempts0 = st().pages.fixture.sections["800:1:2"].attempts;
for (let i = 0; i < 3; i++) sh([cli, "run", "--page", "fixture"]);
ok(st().pages.fixture.sections["800:1:2"].attempts === Math.max(1, attempts0) && st().pages.fixture.sections["800:1:2"].status === "fail", "3 runs with no build change stay one round");

// 8. A Webflow change after a pass makes the pass stale (UUID-named connector too).
fs.writeFileSync(path.join(dir, "good.html"), page(80, true));
sh([cli, "run", "--page", "fixture"]);
runHook({ hook_event_name: "PostToolUse", tool_name: "mcp__11df772d-4b2a__data_element_builder" });
ok(runHook({ hook_event_name: "Stop" }).status === 2, "a Webflow write after the last check blocks Stop until re-run");
ok(runHook({ hook_event_name: "SubagentStop", agent_type: "haiku-worker" }).status === 2, "a haiku-worker builder is blocked like the other builders");

// 9. A Webflow write with no page on the gate opens one that waits for init.
const bare = fs.mkdtempSync(path.join(os.tmpdir(), "fidelity-bare-"));
const bareHook = (o) => shIn(bare, [hook], JSON.stringify({ cwd: bare, ...o }));
const w = bareHook({ hook_event_name: "PostToolUse", tool_name: "mcp__any__data_whtml_builder" });
ok(/no page is under the fidelity check/.test(w.stdout), "first Webflow write without init gets told to run init");
ok(bareHook({ hook_event_name: "Stop" }).status === 2, "Stop is blocked until a page is set up");
fs.rmSync(bare, { recursive: true, force: true });

// ---- Round 2 review fixes ----

// 10. Delete and write aliases can't get past the gate; reads and checker runs still can.
const shellDeny = (command, tool = "Bash") => deny({ tool_name: tool, tool_input: { command } });
for (const [c, tool] of [["del .fidelity\\state.json", "PowerShell"], ["ri .fidelity -r -fo", "PowerShell"], ["rmdir .fidelity -Recurse", "PowerShell"],
  ["sc .fidelity\\state.json '{}'", "PowerShell"], ["Clear-Content .fidelity\\state.json", "PowerShell"], ["rmdir .fidelity", "Bash"],
  ["find .fidelity -delete", "Bash"], ["cat x 2> .fidelity/state.json", "Bash"], ["cat $(rm -rf .fidelity)", "Bash"],
  ["Get-Content .fidelity\\state.json | Set-Content x.json", "PowerShell"], ["node -e \"require('fs').rmSync('.fidelity',{recursive:true})\"", "Bash"],
  ["rm -rf ~/.claude/fidelity-gates", "Bash"], ["Remove-Item .fidelity, dist -Recurse", "PowerShell"], ["rm -rf .fidelity*", "Bash"],
  ["rm -rf {.fidelity,dist}", "Bash"], ["if rm -rf .fidelity; then echo gone; fi", "Bash"], ["(Get-Item .fidelity).Delete()", "PowerShell"],
  ["Get-ChildItem .fidelity | Where-Object { $_.Delete() }", "PowerShell"]])
  ok(shellDeny(c, tool), `denied: ${c}`);
for (const c of ["git clean -fdx", "git clean -X -f", "git stash -u", "git -C . clean -fd"]) ok(shellDeny(c), `denied while a gate is open: ${c}`);
ok(!shellDeny("git clean -n -dx"), "git clean dry run is allowed");
ok(!shellDeny(`git add hero.css && git commit -m "clean up hero spacing"`), "a commit message that says clean is allowed");
for (const [c, tool] of [["(Get-Content .fidelity\\state.json | ConvertFrom-Json).pages", "PowerShell"],
  [`Get-Content .fidelity\\state.json | ConvertFrom-Json | Where-Object { $_.active -eq "true" } | Sort-Object`, "PowerShell"],
  ["if (Test-Path .fidelity\\state.json) { Get-Content .fidelity\\state.json }", "PowerShell"],
  ["[ -d .fidelity ] && ls -t .fidelity/runs | sort | head -1", "Bash"]])
  ok(!shellDeny(c, tool), `allowed: ${c}`);
for (const [c, tool] of [["Get-Content .fidelity\\runs\\x\\report.md | Select-String FAIL", "PowerShell"], ["ls .fidelity/runs && tail -n 40 .fidelity/runs/x/report.md", "Bash"],
  [`node "C:/skills/checker/fidelity.mjs" status; cat .fidelity/state.json 2>&1 | grep -c fail`, "Bash"]])
  ok(!shellDeny(c, tool), `allowed: ${c}`);
ok(deny({ tool_name: "Write", tool_input: { file_path: path.join(home, ".claude", "fidelity-gates", "x.json") } }), "Write to a gate marker is denied");

// 11. Fail closed: the gate leaves a marker outside the project; with state.json gone, Stop still blocks.
const gates = path.join(home, ".claude", "fidelity-gates");
const markers = () => (fs.existsSync(gates) ? fs.readdirSync(gates).map((f) => JSON.parse(fs.readFileSync(path.join(gates, f), "utf8"))) : []);
ok(markers().some((m) => path.resolve(m.root) === path.resolve(dir)), "init/run leave a gate marker with the project root");
const stateFile = path.join(dir, ".fidelity", "state.json");
fs.renameSync(stateFile, stateFile + ".bak");
const gone = [1, 2, 3].map(() => runHook({ hook_event_name: "Stop" }));
ok(gone.every((b) => b.status === 2 && /missing/.test(b.stderr)), "Stop is blocked 3 times when state.json is deleted");
const gone4 = runHook({ hook_event_name: "Stop" });
ok(gone4.status === 0 && /needs Liam/.test(gone4.stdout), "4th Stop with state.json deleted hands over to Liam");
ok(runHook({ hook_event_name: "Stop" }).status === 2, "the missing-state gate blocks again next time (marker stays)");
ok(sh([cli, "init", "--page", "fixture", "--url", url, "--frames", "1:1"]).status === 1, "re-creating a gate whose state is missing needs Liam's terminal");
fs.renameSync(stateFile + ".bak", stateFile);
// A gate from before markers existed gets its marker on the next hook event or run.
const old = fs.mkdtempSync(path.join(os.tmpdir(), "fidelity-old-"));
fs.mkdirSync(path.join(old, ".fidelity"));
fs.writeFileSync(path.join(old, ".fidelity", "state.json"), JSON.stringify({ version: 1, active: true, pages: { p: { url: "x", frames: [], map: {}, sections: { "1:1": { name: "Hero", width: 1, status: "fail" } } } }, gate: { blocks: 0 } }));
ok(shIn(old, [hook], JSON.stringify({ cwd: old, hook_event_name: "Stop" })).status === 2 && markers().some((m) => path.resolve(m.root) === path.resolve(old)), "an old gate without a marker gets one on its next Stop");
fs.rmSync(path.join(old, ".fidelity", "state.json"));
ok(shIn(old, [hook], JSON.stringify({ cwd: old, hook_event_name: "Stop" })).status === 2, "...and then deleting its state.json no longer turns the gate off");
fs.rmSync(old, { recursive: true, force: true });

// 12. figma-spec.js counts text-less buttons (slider arrows, icon buttons) as controls.
const AsyncFunction = (async () => {}).constructor;
const fnode = (o) => ({ visible: true, opacity: 1, absoluteBoundingBox: { x: 0, y: 0, width: 100, height: 40 }, ...o });
const seg = { fontSize: 16, fontName: { family: "Arial", style: "Regular" }, lineHeight: { unit: "PIXELS", value: 24 }, letterSpacing: { unit: "PIXELS", value: 0 }, fontWeight: 400, textCase: "ORIGINAL" };
const ftext = (chars) => fnode({ type: "TEXT", id: "t-" + chars, characters: chars, textAlignHorizontal: "LEFT", leadingTrim: "NONE", textAutoResize: "WIDTH_AND_HEIGHT", getStyledTextSegments: () => [seg] });
const fframe = fnode({ id: "9:1", name: "F", type: "FRAME", absoluteBoundingBox: { x: 0, y: 0, width: 800, height: 400 }, parent: { type: "PAGE" }, children: [
  fnode({ id: "9:2", name: "Slider", type: "FRAME", children: [
    fnode({ id: "9:3", type: "INSTANCE", name: "Button / Primary", children: [ftext("Read more")] }),
    fnode({ id: "9:4", type: "INSTANCE", name: "Slider button / Left", children: [fnode({ id: "9:5", type: "VECTOR", name: "Arrow" })] })] })] });
const specSrc = fs.readFileSync(path.join(here, "..", "figma-spec.js"), "utf8").replace('["REPLACE:ME"]', '["9:1"]');
const specOut = await new AsyncFunction("figma", specSrc)({ mixed: Symbol("mixed"), fileKey: "K", getNodeByIdAsync: async () => fframe, setCurrentPageAsync: async () => {} });
const sl = specOut.frames[0].sections[0];
ok(sl.buttons === 2 && sl.controls === 1, "figma-spec counts 2 buttons, 1 of them a text-less control");

// 13. Trim, missing elements, slider controls and multi-paragraph texts, on a second fixture page.
const dir2 = fs.mkdtempSync(path.join(os.tmpdir(), "fidelity-test2-"));
const cap = (size) => +(size * 0.716).toFixed(2); // Arial cap height
const tx = (id, chars, y, size, lh, o = {}) => ({ id, chars, x: 64, y, w: 600, h: cap(size), fontSize: size, fontFamily: "Arial", fontWeight: 400,
  lineHeight: lh, letterSpacing: 0, textCase: "ORIGINAL", align: "LEFT", trim: "CAP_HEIGHT", autoResize: "WIDTH_AND_HEIGHT", inButton: false, ...o });
const plain = { trim: "NONE", h: 24 };
const stackH = +(32 + cap(24) + 16 + cap(16) + 32).toFixed(2);
const spec2 = { fidelitySpec: 1, extractedAt: new Date().toISOString(), fileKey: "TEST2", frames: [{ id: "2:1", name: "Fixture 2", width: 800, height: 2000, sections: [
  { id: "2:2", name: "Nav", x: 0, y: 0, w: 800, h: 80, images: 0, buttons: 0, controls: 0, texts: [tx("2:20", "About", +((80 - cap(16)) / 2).toFixed(2), 16, 24)] },
  { id: "2:3", name: "Stack", x: 0, y: 80, w: 800, h: stackH, images: 0, buttons: 0, controls: 0,
    texts: [tx("2:30", "Stack heading", 32, 24, 32), tx("2:31", "Stack body text.", +(32 + cap(24) + 16).toFixed(2), 16, 24)] },
  { id: "2:4", name: "Quote", x: 0, y: 300, w: 800, h: 176, images: 0, buttons: 0, controls: 0,
    texts: [tx("2:40", "First paragraph of the quote.\n\nSecond paragraph of the quote.", 40, 16, 32, { trim: "NONE", h: 96, autoResize: "HEIGHT" })] },
  { id: "2:5", name: "Footer", x: 0, y: 500, w: 800, h: 480, images: 0, buttons: 0, controls: 0, texts: [
    tx("2:50", "Get in touch", 40, 16, 24, plain), tx("2:51", "Nige, Jules and Mel lead every job.", 80, 16, 24, plain),
    tx("2:52", "Call 0800 299 888 today", 120, 16, 24, plain), tx("2:53", "20 Applefield Court, Northwood,", 260, 16, 24, plain),
    tx("2:54", "Christchurch 8051", 284, 16, 24, plain)] },
  { id: "2:6", name: "Slider old spec", x: 0, y: 1000, w: 800, h: 200, images: 0, buttons: 1, texts: [tx("2:60", "Testimonial one", 40, 16, 24, plain)] },
  { id: "2:7", name: "Slider new spec", x: 0, y: 1200, w: 800, h: 200, images: 0, buttons: 1, controls: 1, texts: [tx("2:70", "Testimonial two", 40, 16, 24, plain)] },
  { id: "2:8", name: "Contacts", x: 0, y: 1400, w: 800, h: 200, images: 0, buttons: 0, controls: 0,
    texts: [tx("2:80", "Julian Faulls", 40, 16, null, plain), tx("2:81", "Mellany Mann", 70, 16, null, plain), tx("2:82", "Unit 5 Main Road", 100, 16, null, plain)] },
] }] };
const page2 = (stackPad) => `<!doctype html><html><head><style>
body{margin:0;font:400 16px/24px Arial,"Liberation Sans",sans-serif} *{margin:0}
.nav{height:80px;display:flex;align-items:center;padding:0 64px}
.stack{padding:${stackPad}px 64px 32px} .stack h2{font:400 24px/32px Arial,"Liberation Sans",sans-serif} .stack p{margin-top:16px}
.quote{padding:40px 64px} .quote p{font:400 16px/32px Arial,"Liberation Sans",sans-serif} .quote p:first-child{margin-bottom:32px}
footer{position:relative;height:480px} footer p{position:absolute;left:64px}
.slider{position:relative;height:200px} .slider p{position:absolute;left:64px;top:40px}
.w-slider-arrow-left,.w-slider-arrow-right{position:absolute;top:120px;width:40px;height:40px;background:#ccc} .w-slider-arrow-left{left:64px} .w-slider-arrow-right{left:120px}
</style></head><body>
<header class="nav"><a>About</a></header>
<section class="stack"><h2>Stack heading</h2><p>Stack body text.</p></section>
<section class="quote"><div class="rt"><p>First paragraph of the quote.</p><p>Second paragraph of the quote.</p></div></section>
<footer><p style="top:40px">Get in touch</p><p style="top:80px">Our crews work right across the country.</p>
<p style="top:176px">Freephone 0800 299 888</p><p style="top:400px">Privacy policy</p></footer>
<section class="slider"><p>Testimonial one</p><div class="w-slider-arrow-left"></div><div class="w-slider-arrow-right"></div></section>
<section class="slider"><p>Testimonial two</p></section>
<section class="slider"><p style="top:60px">Julian Faulls</p><p style="top:90px">Nigel Allen</p><p style="top:120px">Mellany Mann</p></section>
</body></html>`;
fs.writeFileSync(path.join(dir2, "good.html"), page2(32));
fs.writeFileSync(path.join(dir2, "drift.html"), page2(40));
shIn(dir2, [hook], JSON.stringify({ cwd: dir2, hook_event_name: "PostToolUse", tool_name: "mcp__figma__use_figma", tool_response: [{ type: "text", text: JSON.stringify(spec2) }] }));
shIn(dir2, [cli, "init", "--page", "fx2", "--url", pathToFileURL(path.join(dir2, "good.html")).href, "--frames", "2:1"]);
const report2 = (extra = []) => {
  shIn(dir2, [cli, "run", "--page", "fx2", ...extra]);
  const st2 = JSON.parse(fs.readFileSync(path.join(dir2, ".fidelity", "state.json"), "utf8"));
  const rj = JSON.parse(fs.readFileSync(path.join(dir2, st2.lastReport.replace(/report\.md$/, "report.json")), "utf8"));
  return Object.fromEntries(rj.pages.fx2.breakpoints[0].sections.map((s) => [s.name, s]));
};
const r2 = report2();
const chk = (sec, scope, kind) => r2[sec]?.checks.find((c) => c.scope.startsWith(scope) && c.kind === kind);
// The fixture's Figma cap height is Arial's 0.716 em; Chromium's measured "H" can round by about 1px, hence not-FAIL.
const navTop = chk("Nav", "About", "topInset");
ok(r2.Nav?.verdict === "pass" && navTop && navTop.level !== "fail" && /on cap tops; on CSS boxes .* is FAIL/.test(navTop.note || ""),
  "flex-centred trimmed text passes on cap tops (box reading would FAIL)");
ok(r2.Stack?.verdict === "pass" && chk("Stack", "Stack heading", "topInset")?.level === "pass", "padded stack built to Figma's numbers passes");
ok(chk("Stack", "section", "height")?.level === "pass" && /untrimmed line boxes/.test(chk("Stack", "section", "height")?.note || ""),
  "section height allows for untrimmed line boxes in a stack");
ok(chk("Quote", "First paragraph", "topInset")?.level === "pass", "multi-paragraph text is placed from its text, not its paragraph boxes");
ok(chk("Footer", "20 Applefield", "element")?.level === "fail" && /Privacy policy/.test(chk("Footer", "20 Applefield", "element")?.note || "") &&
  chk("Footer", "Christchurch 8051", "element")?.level === "fail", "a missing address is an element FAIL naming the nearest text, not a copy WARN");
ok(chk("Contacts", "Unit 5 Main Road", "element")?.level === "fail" && /Nigel Allen/.test(chk("Contacts", "Unit 5 Main Road", "element")?.note || ""),
  "an extra list row in a shifted list is not taken as the missing address reworded");
ok(chk("Footer", "Nige, Jules", "copy")?.level === "warn" && chk("Footer", "Call 0800", "copy")?.level === "warn",
  "reworded copy in place, or sharing a number, stays a copy WARN");
ok(r2["Slider old spec"]?.verdict === "pass" && chk("Slider old spec", "section", "buttons")?.actual === 2, "Webflow slider arrows count as buttons (count differs: WARN, not \"no buttons built\")");
ok(r2["Slider new spec"]?.verdict === "pass" && chk("Slider new spec", "section", "controls")?.level === "warn", "a missing slider arrow is a controls WARN, not a FAIL");
const d2 = report2(["--url", pathToFileURL(path.join(dir2, "drift.html")).href]);
const driftTop = d2.Stack?.checks.find((c) => c.scope.startsWith("Stack heading") && c.kind === "topInset");
ok(driftTop?.level === "fail", `a real 8px padding drift still FAILs on both readings (${driftTop?.actual})`);
// 8px short: the cap reading can make the inset look right (the box-to-cap offset is about 7px), but the height still FAILs.
fs.writeFileSync(path.join(dir2, "short.html"), page2(24));
const s2 = report2(["--url", pathToFileURL(path.join(dir2, "short.html")).href]);
ok(s2.Stack?.verdict === "fail" && s2.Stack.checks.some((c) => c.kind === "height" && c.level === "fail"), "an 8px short padding still FAILs the section (on height)");
if (!failed) fs.rmSync(dir2, { recursive: true, force: true }); else console.log(`Left fixture 2 in ${dir2}`);

// ---- Round 3 review fixes ----

// 14. Extra built rows and reordered cards (a 390 footer and a team grid seen on a client build) are WARNs, not
// spacing FAILs; real drift with no extra row or swap still FAILs. Webflow default text is a placeholder FAIL.
const dir3 = fs.mkdtempSync(path.join(os.tmpdir(), "fidelity-test3-"));
const pl = (id, chars, x, y, size, lh, o = {}) => ({ id, chars, x, y, w: 300, h: lh, fontSize: size, fontFamily: "Arial", fontWeight: 400,
  lineHeight: lh, letterSpacing: 0, textCase: "ORIGINAL", align: "LEFT", trim: "NONE", autoResize: "WIDTH_AND_HEIGHT", inButton: false, ...o });
const sec3 = (id, name, h, texts) => ({ id, name, x: 0, y: 0, w: 1200, h, images: 0, buttons: 0, controls: 0, texts });
const B = { fontWeight: 700 };
const spec3 = { fidelitySpec: 1, extractedAt: new Date().toISOString(), fileKey: "TEST3", frames: [{ id: "3:1", name: "Fixture 3", width: 1200, height: 1600, sections: [
  sec3("3:2", "List", 300, [pl("3:20", "Contact us", 64, 40, 16, 24), pl("3:21", "Get a quote", 64, 70, 16, 24), pl("3:22", "Get in touch", 64, 116, 12, 16, B),
    pl("3:23", "Freephone 0800 299 888", 64, 148, 16, 24), pl("3:24", "Julian Faulls +64 27 285 8839", 64, 178, 16, 24), pl("3:25", "Mellany Mann +64 21 675 098", 64, 208, 16, 24)]),
  sec3("3:3", "Team row", 200, [pl("3:30", "Julian Faulls (Jules)", 64, 40, 24, 32, B), pl("3:31", "Mellany Mann (Mel)", 464, 40, 24, 32, B), pl("3:32", "Nigel Allen (Nige)", 864, 40, 24, 32, B),
    pl("3:33", "Jules has co-owned the firm.", 64, 88, 14, 20), pl("3:34", "Mel plays a lot of tennis.", 464, 88, 14, 20), pl("3:35", "Nigel joined in August.", 864, 88, 14, 20)]),
  sec3("3:4", "Team column", 760, [pl("3:40", "Julian Faulls (Jules)", 64, 40, 20, 28, B), pl("3:41", "Jules has co-owned the firm.", 64, 84, 14, 20),
    pl("3:42", "Mellany Mann (Mel)", 64, 280, 20, 28, B), pl("3:43", "Mel plays a lot of tennis.", 64, 324, 14, 20),
    pl("3:44", "Nigel Allen (Nige)", 64, 520, 20, 28, B), pl("3:45", "Nigel joined in August.", 64, 564, 14, 20), pl("3:46", "Find us", 64, 660, 32, 40, B)]),
  sec3("3:5", "Defaults", 240, [pl("3:50", "Real copy here", 64, 40, 16, 24), pl("3:51", "Heading", 64, 100, 16, 24)]),
] }] };
const P = (top, text, cls = "", left = 64) => `<p class="${cls}" style="top:${top}px;left:${left}px">${text}</p>`;
const page3 = (drift) => `<!doctype html><html><head><style>
body{margin:0} section{position:relative} p{position:absolute;margin:0;white-space:nowrap;font:400 16px/24px Arial,"Liberation Sans",sans-serif}
.t{font:700 12px/16px Arial,"Liberation Sans",sans-serif} .h{font:700 24px/32px Arial,"Liberation Sans",sans-serif}
.h5{font:700 20px/28px Arial,"Liberation Sans",sans-serif} .s{font:400 14px/20px Arial,"Liberation Sans",sans-serif} .h3{font:700 32px/40px Arial,"Liberation Sans",sans-serif}
</style></head><body>
<section style="height:${drift ? 308 : 360}px">${drift
    ? P(40, "Contact us") + P(70, "Get a quote") + P(124, "Get in touch", "t") + P(156, "Freephone 0800 299 888") + P(186, "Julian Faulls +64 27 285 8839") + P(216, "Mellany Mann +64 21 675 098")
    : P(40, "Contact us") + P(70, "Get a quote") + P(100, "Privacy policy") + P(146, "Get in touch", "t") + P(178, "Freephone 0800 299 888") +
      P(208, "Julian Faulls +64 27 285 8839") + P(238, "Nigel Allen +64 27 800 1170") + P(268, "Mellany Mann +64 21 675 098")}</section>
<section style="height:200px">${drift
    ? P(40, "Julian Faulls (Jules)", "h", 64) + P(88, "Jules has co-owned the firm.", "s", 64) + P(40, "Mellany Mann (Mel)", "h", 494) + P(88, "Mel plays a lot of tennis.", "s", 494) +
      P(40, "Nigel Allen (Nige)", "h", 864) + P(88, "Nigel joined in August.", "s", 864)
    : P(40, "Nigel Allen (Nige)", "h", 64) + P(88, "Nigel joined in August.", "s", 64) + P(40, "Julian Faulls (Jules)", "h", 464) + P(88, "Jules has co-owned the firm.", "s", 464) +
      P(40, "Mellany Mann (Mel)", "h", 864) + P(88, "Mel plays a lot of tennis.", "s", 864)}</section>
<section style="height:760px">${P(40, "Nigel Allen (Nige)", "h5") + P(84, "Nigel joined in August.", "s") + P(280, "Julian Faulls (Jules)", "h5") + P(324, "Jules has co-owned the firm.", "s") +
    P(520, "Mellany Mann (Mel)", "h5") + P(564, "Mel plays a lot of tennis.", "s") + P(660, "Find us", "h3")}</section>
<section style="height:240px">${P(40, "Real copy here") + P(100, "Heading") + P(140, "This is some text inside of a div block.") + P(180, "Text Link")}</section>
</body></html>`;
fs.writeFileSync(path.join(dir3, "good.html"), page3(false));
fs.writeFileSync(path.join(dir3, "drift.html"), page3(true));
shIn(dir3, [hook], JSON.stringify({ cwd: dir3, hook_event_name: "PostToolUse", tool_name: "mcp__figma__use_figma", tool_response: [{ type: "text", text: JSON.stringify(spec3) }] }));
shIn(dir3, [cli, "init", "--page", "fx3", "--url", pathToFileURL(path.join(dir3, "good.html")).href, "--frames", "3:1"]);
const report3 = (extra = []) => {
  shIn(dir3, [cli, "run", "--page", "fx3", ...extra]);
  const st3 = JSON.parse(fs.readFileSync(path.join(dir3, ".fidelity", "state.json"), "utf8"));
  const rj = JSON.parse(fs.readFileSync(path.join(dir3, st3.lastReport.replace(/report\.md$/, "report.json")), "utf8"));
  return Object.fromEntries(rj.pages.fx3.breakpoints[0].sections.map((s) => [s.name, s]));
};
const g3 = report3();
const c3 = (r, sec, scope, kind) => r[sec]?.checks.find((c) => c.scope.startsWith(scope) && c.kind === kind);
const fails3 = (r, sec) => (r[sec]?.checks || []).filter((c) => c.level === "fail").map((c) => `${c.scope} ${c.kind} ${c.expected} vs ${c.actual}`).join("; ");
ok(c3(g3, "List", "Get in touch", "gapAbove")?.level === "pass" && /privacy policy/.test(c3(g3, "List", "Get in touch", "extra")?.note || "") &&
  c3(g3, "List", "Get in touch", "extra")?.level === "warn", "an extra row above a text (Privacy policy) is an extra-text WARN and the gap is measured from it");
ok(c3(g3, "List", "Mellany Mann", "gapAbove")?.level === "pass" && /nigel allen/.test(c3(g3, "List", "Mellany Mann", "extra")?.note || ""),
  "an extra contact row (Nigel Allen) between two Figma rows is a WARN, not a gap FAIL");
ok(g3.List?.verdict === "pass" && c3(g3, "List", "section", "height")?.level === "pass" && /extra built text/.test(c3(g3, "List", "section", "height")?.note || ""),
  `a list made taller only by extra rows passes its height (${fails3(g3, "List")})`);
ok(g3["Team row"]?.verdict === "pass" && g3["Team row"].checks.filter((c) => c.kind === "order").length === 1 &&
  !g3["Team row"].checks.some((c) => c.kind === "x" && c.level !== "pass"), `cards reordered in a row: one order WARN, no x FAILs (${fails3(g3, "Team row")})`);
ok(g3["Team column"]?.verdict === "pass" && g3["Team column"].checks.filter((c) => c.kind === "order").length === 1 &&
  c3(g3, "Team column", "Find us", "gapAbove")?.level === "pass" && c3(g3, "Team column", "Julian Faulls", "gapAbove")?.level === "pass",
  `cards reordered in a column: one order WARN, gaps judged slot by slot pass (${fails3(g3, "Team column")})`);
const ph = g3.Defaults?.checks.filter((c) => c.kind === "placeholder").map((c) => c.note).join(" | ") || "";
ok(/this is some text inside of a div block/.test(ph) && /text link/.test(ph) && !/"heading"/.test(ph) && g3.Defaults?.verdict === "fail",
  `Webflow default text is a placeholder FAIL, a default that Figma also has is not (${ph})`);
const d3 = report3(["--url", pathToFileURL(path.join(dir3, "drift.html")).href]);
ok(c3(d3, "List", "Get in touch", "gapAbove")?.level === "fail" && !c3(d3, "List", "Get in touch", "extra"),
  `an 8px gap error with no extra text still FAILs (${c3(d3, "List", "Get in touch", "gapAbove")?.actual})`);
ok(c3(d3, "Team row", "Mellany Mann", "x")?.level === "fail" && !d3["Team row"].checks.some((c) => c.kind === "order"),
  "a card shifted 30px with no swap still FAILs on x (past the 5% snap band)");
if (!failed) fs.rmSync(dir3, { recursive: true, force: true }); else console.log(`Left fixture 3 in ${dir3}`);

// 15. Tamper evidence: state.json edited behind the checker's back blocks Stop, can't be blessed by a
// Claude-run `fidelity run` or a hook write, and a legitimate run leaves a matching fingerprint.
const crypto = await import("node:crypto");
const sha = (f) => crypto.createHash("sha256").update(fs.readFileSync(f, "utf8")).digest("hex");
const myMarker = () => markers().find((m) => path.resolve(m.root) === path.resolve(dir));
fs.writeFileSync(path.join(dir, "good.html"), page(80, true));
r = sh([cli, "run", "--page", "fixture"]);
ok(r.status === 0 && myMarker()?.stateHash === sha(stateFile), "a checker run records state.json's fingerprint in the marker");
ok(runHook({ hook_event_name: "Stop" }).status === 0, "Stop is allowed when state.json matches its fingerprint");
const honest = fs.readFileSync(stateFile, "utf8");
const forged = JSON.parse(honest); forged.pages.fixture.sections["800:1:2"].status = "waived"; forged.pages.fixture.sections["800:1:2"].waiver = { reason: "looks fine" };
fs.writeFileSync(stateFile, JSON.stringify(forged, null, 2));
const t1 = runHook({ hook_event_name: "Stop" });
ok(t1.status === 2 && /changed outside the checker/.test(t1.stderr), "Stop blocks when state.json was edited behind the checker's back");
ok(sh([cli, "run", "--page", "fixture"]).status === 1 && fs.readFileSync(stateFile, "utf8") !== honest && myMarker()?.stateHash !== sha(stateFile),
  "a run through Claude refuses to bless an edited state.json (Liam's terminal only)");
runHook({ hook_event_name: "PostToolUse", tool_name: "mcp__webflow__data_element_builder" });
ok(runHook({ hook_event_name: "Stop" }).status === 2, "a Webflow write doesn't bless an edited state.json either");
ok(runHook({ hook_event_name: "TaskCompleted", task_subject: "Build the hero section" }).status === 2, "TaskCompleted on a build task blocks too");
fs.writeFileSync(stateFile, honest);
ok(runHook({ hook_event_name: "Stop" }).status === 0, "putting the checker's own state.json back clears it");

fs.rmSync(home, { recursive: true, force: true });

// ---- Round 4 review fixes ----

// 16. Cards with different numbers of texts, reordered with Figma's own spacing, pass (texts move with
// their card); a name over the wrong bio FAILs; a badge beside a column can't hide a real gap.
const { chromium } = await import("playwright");
const { measureSection } = await import(pathToFileURL(path.join(here, "..", "lib", "measure.js")).href);
const { compareSection } = await import(pathToFileURL(path.join(here, "..", "lib", "compare.js")).href);
const T4 = (id, chars, x, y, w, h, size, lh, weight = 400) => ({ id, chars, x, y, w, h, fontSize: size, fontFamily: "Arial", fontWeight: weight,
  lineHeight: lh, letterSpacing: 0, align: "LEFT", trim: "NONE", autoResize: "HEIGHT" });
const css4 = `body{margin:0;font-family:Arial,"Liberation Sans",sans-serif} section{padding:40px 64px;position:relative} *{margin:0}
.t{font:700 24px/32px Arial,"Liberation Sans",sans-serif;width:500px} .p{font:400 16px/24px Arial,"Liberation Sans",sans-serif;width:500px}`;
const browser = await chromium.launch();
const cmp = async (fig, html) => {
  const pg = await browser.newPage({ viewport: { width: 800, height: 900 } });
  await pg.setContent(`<!doctype html><style>${css4}</style><body>${html}</body>`);
  const res = compareSection(fig, await pg.evaluate(measureSection, { sel: "section", texts: fig.texts }));
  await pg.close();
  return res;
};
const bad = (res) => res.checks.filter((c) => c.level !== "pass").map((c) => `${c.scope.slice(0, 20)} ${c.kind} ${c.expected ?? ""} vs ${c.actual ?? ""}`).join("; ");
const at = (res, scope, kind) => res.checks.find((c) => c.scope.startsWith(scope) && c.kind === kind);
const card = (name, items, gap = 8, w = 500) => `<div style="margin-bottom:40px;width:${w}px"><div class=t style="width:${w}px">Card ${name}</div>` +
  items.map((i, n) => `<div class=p style="margin-top:${n ? 8 : gap}px;width:${w}px">${name.toLowerCase()} ${i} item</div>`).join("") + "</div>";
const A3 = ["one", "two", "three"], B2 = ["one", "two"];
const col = { h: 400, images: 0, buttons: 0, texts: [T4("a", "Card Alpha", 64, 40, 500, 32, 24, 32, 700), T4("a1", "alpha one item", 64, 80, 500, 24, 16, 24),
  T4("a2", "alpha two item", 64, 112, 500, 24, 16, 24), T4("a3", "alpha three item", 64, 144, 500, 24, 16, 24),
  T4("b", "Card Bravo", 64, 208, 500, 32, 24, 32, 700), T4("b1", "bravo one item", 64, 248, 500, 24, 16, 24), T4("b2", "bravo two item", 64, 280, 500, 24, 16, 24)] };
let r4 = await cmp(col, `<section style="height:320px">${card("Bravo", B2)}${card("Alpha", A3)}</section>`);
ok(r4.verdict === "pass" && r4.checks.filter((c) => c.kind === "order").length === 1 && !r4.checks.some((c) => c.kind === "gapAbove" && c.level !== "pass"),
  `S1b: column cards with 3 and 2 bullets, reordered with Figma's spacing, pass with one order WARN (${bad(r4)})`);
r4 = await cmp(col, `<section style="height:320px">${card("Bravo", B2)}${card("Alpha", A3, 28)}</section>`);
ok(at(r4, "alpha one item", "gapAbove")?.level === "fail", "...and a 20px gap error inside a moved card still FAILs");
const row = { h: 248, images: 0, buttons: 0, texts: [T4("a", "Card Alpha", 64, 40, 300, 32, 24, 32, 700), T4("a1", "alpha one item", 64, 80, 300, 24, 16, 24),
  T4("a2", "alpha two item", 64, 112, 300, 24, 16, 24), T4("a3", "alpha three item", 64, 144, 300, 24, 16, 24),
  T4("b", "Card Bravo", 400, 40, 300, 32, 24, 32, 700), T4("b1", "bravo one item", 400, 80, 300, 24, 16, 24), T4("b2", "bravo two item", 400, 112, 300, 24, 16, 24)] };
const rowHtml = (gap) => `<section style="display:flex;gap:${gap}px;align-items:flex-start;padding-bottom:80px">${card("Bravo", B2, 8, 300)}${card("Alpha", A3, 8, 300)}</section>`
  .replace(/margin-bottom:40px;/g, "");
r4 = await cmp(row, rowHtml(36));
ok(r4.verdict === "pass" && at(r4, "alpha three item", "x")?.level === "pass" && at(r4, "alpha three item", "x")?.expected === 400,
  `S1d: row cards reordered, a text only one card has is judged where its card sits (${bad(r4)})`);
r4 = await cmp(row, rowHtml(66));
ok(at(r4, "alpha three item", "x")?.level === "fail" && at(r4, "Card Alpha", "x")?.level === "fail", "...and a moved card 30px off its slot still FAILs on x");
const team = { h: 300, images: 0, buttons: 0, texts: [T4("a", "Julian Faulls", 64, 40, 500, 32, 24, 32, 700), T4("a1", "Jules has co-owned the firm", 64, 80, 500, 24, 16, 24),
  T4("b", "Mellany Mann", 64, 144, 500, 32, 24, 32, 700), T4("b1", "Mel has a tennis background", 64, 184, 500, 24, 16, 24)] };
r4 = await cmp(team, `<section style="height:220px"><div class=t>Mellany Mann</div><div class=p style="margin-top:8px">Jules has co-owned the firm</div>` +
  `<div class=t style="margin-top:40px">Julian Faulls</div><div class=p style="margin-top:8px">Mel has a tennis background</div></section>`);
ok(r4.verdict === "fail" && at(r4, "Jules has", "card")?.level === "fail" && /no longer line up/.test(at(r4, "Jules has", "card")?.note || ""),
  "S2: names reordered over bios that weren't is a FAIL (name and content no longer line up)");
const gapFig = { h: 220, images: 0, buttons: 0, texts: [T4("h", "Find us here", 64, 40, 500, 32, 24, 32, 700), T4("p", "Based in Christchurch we work everywhere", 64, 96, 500, 24, 16, 24)] };
r4 = await cmp(gapFig, `<section><div class=t>Find us here</div><div class=p style="margin-top:124px">Based in Christchurch we work everywhere</div>` +
  `<div class=p style="position:absolute;left:300px;top:150px;width:200px">Open weekdays</div></section>`);
ok(at(r4, "Based in", "gapAbove")?.level === "fail" && !at(r4, "Based in", "extra"),
  `S3d: a +100px gap with a badge that overlaps only the lower text still FAILs (${at(r4, "Based in", "gapAbove")?.actual})`);
await browser.close();

if (!failed) fs.rmSync(dir, { recursive: true, force: true }); else console.log(`Left test files in ${dir}`);
console.log(failed ? `\n${failed} test(s) failed` : "\nAll fidelity self-tests passed");
process.exit(failed ? 1 : 0);
