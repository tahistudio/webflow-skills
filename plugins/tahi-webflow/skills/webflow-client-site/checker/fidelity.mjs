#!/usr/bin/env node
// Tahi fidelity checker: Figma spec vs rendered page, per section, per Figma breakpoint.
// Usage: node fidelity.mjs <spec|png|init|map|run|status|dashboard|waive|close> [--flags]. See README.md.
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";
import { PNG } from "pngjs";
import pixelmatch from "pixelmatch";
import { listCandidates, measureSection } from "./lib/measure.js";
import { compareSection } from "./lib/compare.js";
import { DIR, findRoot, readState, writeState, findSpecs, saveSpecs, frameFile, OK, readMarker, removeMarker, findMarkedRoot, stateTampered } from "./lib/state.js";

const CANDIDATES = "section, footer, nav, header, .w-nav, [class*='section_'], [class*='section-']";
const CALM_CSS = "*,*::before,*::after{transition:none!important;animation:none!important;caret-color:transparent!important}" +
  ".w-webflow-badge{display:none!important}";
const MAX_WORKERS = Math.min(4, parseInt(process.env.FIDELITY_MAX_WORKERS, 10) || 4); // 4 until the second RAM stick is in
const DIFF_WARN = 0.12;

const [cmd, ...rest] = process.argv.slice(2);
const args = {};
for (let i = 0; i < rest.length; i++) {
  if (rest[i].startsWith("--")) { const k = rest[i].slice(2); args[k] = rest[i + 1] && !rest[i + 1].startsWith("--") ? rest[++i] : true; }
}
const die = (msg) => { console.error(`fidelity: ${msg}`); process.exit(1); };
const rootOrDie = () => findRoot() || die(findMarkedRoot(process.cwd())
  ? `a gate is open in ${findMarkedRoot(process.cwd())} but its .fidelity/state.json is missing. Restore .fidelity, or Liam runs \`fidelity close --all\` in his own terminal.`
  : "no .fidelity/state.json here or above. Run `fidelity init` first.");
const loadFrame = (root, id) => {
  const f = frameFile(root, id);
  if (!fs.existsSync(f)) die(`no spec for frame ${id}. Run figma-spec.js in use_figma for it first.`);
  return JSON.parse(fs.readFileSync(f, "utf8"));
};
const viewportName = (w) => (w >= 1680 ? "xl" : w >= 992 ? "desktop" : w >= 768 ? "tablet" : w >= 480 ? "mobile_l" : "mobile_p");
const requireTTY = (what) => {
  if (!process.stdin.isTTY || process.env.CLAUDECODE) die(`${what} is Liam's call. Run it yourself in a terminal, not through Claude.`);
};
// state.json no longer matches the fingerprint the checker saved: something else edited it. Only Liam,
// in his own terminal, may carry on from it (a run or init would otherwise bless the edit).
const checkTamper = (root) => {
  if (!stateTampered(root)) return;
  requireTTY(".fidelity/state.json was changed outside the checker. Accepting it");
  console.log("Note: .fidelity/state.json was changed outside the checker; carrying on from it as it is, at Liam's say-so.");
};

async function main() {
  switch (cmd) {
    case "spec": { // Pull fidelity specs out of a Claude Code transcript (fallback when the hook didn't run).
      const file = args.transcript || die("--transcript <session.jsonl> needed");
      const specs = [];
      for (const line of fs.readFileSync(file, "utf8").split("\n")) if (line.includes("fidelitySpec")) findSpecs(line, specs);
      const root = findRoot() || process.cwd();
      const saved = saveSpecs(root, specs);
      console.log(saved.length ? `Saved:\n${saved.join("\n")}` : "No fidelity spec found in that transcript.");
      break;
    }
    case "png": { // Save a frame export (Figma download_assets URL at scale 1, or a local file).
      const root = findRoot() || process.cwd();
      const id = args.frame || die("--frame <figma frame id> needed");
      let buf;
      if (args.url) { const r = await fetch(args.url); if (!r.ok) die(`download failed: ${r.status}`); buf = Buffer.from(await r.arrayBuffer()); }
      else if (args.file) buf = fs.readFileSync(args.file); else die("--url or --file needed");
      const png = PNG.sync.read(buf);
      const out = path.join(root, DIR, "png", id.replace(/[:;]/g, "-") + ".png");
      fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, buf);
      console.log(`Saved ${out} (${png.width} x ${png.height})`);
      break;
    }
    case "init": {
      const page = args.page || die("--page <slug> needed");
      const url = args.url || die("--url <staging page url> needed");
      const frames = String(args.frames || die("--frames <id,id> needed")).split(",").map((s) => s.trim());
      const root = findRoot() || process.cwd();
      checkTamper(root);
      // Starting over where a gate's state went missing would reset its rounds and frames: Liam's call.
      if (!fs.existsSync(path.join(root, DIR, "state.json")) && findMarkedRoot(root)) requireTTY("Re-creating a gate whose state is missing");
      const map = args.map ? JSON.parse(fs.readFileSync(args.map, "utf8")) : {};
      const state = fs.existsSync(path.join(root, DIR, "state.json")) ? readState(root) : { version: 1, active: true, pages: {}, gate: { blocks: 0 } };
      const prev = state.pages[page], old = prev?.sections || {};
      // Narrowing the gate is Liam's call: fewer frames, a new URL, or skipping anything but global nav and footer.
      const names = Object.fromEntries(frames.flatMap((id) => loadFrame(root, id).sections.map((s) => [s.id, s.name])));
      const oldSkips = new Set(Object.keys(prev?.map || {}).filter((k) => prev.map[k]?.skip));
      const newSkips = Object.keys(map).filter((k) => map[k]?.skip && !oldSkips.has(k));
      const narrowing = (prev && (prev.frames.some((f) => !frames.includes(f)) || prev.url !== url)) ||
        newSkips.some((k) => !/(nav|navbar|navigation|footer)/i.test(names[k] || ""));
      if (narrowing) requireTTY("Dropping frames, changing the URL or skipping a content section");
      const sections = {};
      for (const id of frames) {
        const f = loadFrame(root, id);
        for (const s of f.sections) {
          const key = `${f.width}:${s.id}`, m = map[s.id];
          sections[key] = { name: s.name, width: f.width, frame: f.id, status: m?.skip ? "skipped" : (old[key]?.status === "waived" ? "waived" : "pending"),
            attempts: old[key]?.attempts || 0, waiver: old[key]?.waiver, skipReason: m?.skip ? m.reason || "no reason given" : undefined };
        }
      }
      state.pages[page] = { url, frames, map, sections, createdAt: state.pages[page]?.createdAt || new Date().toISOString() };
      state.active = true; delete state.needsInit;
      fs.mkdirSync(path.join(root, DIR), { recursive: true });
      writeState(root, state);
      console.log(`Page "${page}": ${Object.keys(sections).length} section checks across ${frames.length} breakpoints. Gate is on.`);
      break;
    }
    case "map": { // Show Figma sections next to the page's section candidates, to write a map file.
      const root = rootOrDie(), st = readState(root), p = st.pages[args.page] || die("unknown --page");
      const browser = await chromium.launch();
      for (const id of p.frames) {
        const f = loadFrame(root, id);
        const pg = await (await browser.newContext({ viewport: { width: f.width, height: 900 } })).newPage();
        await pg.goto(p.url, { waitUntil: "load", timeout: 60000 });
        const cands = await pg.evaluate(listCandidates, CANDIDATES);
        console.log(`\n${f.name} (${f.width}px)`);
        const n = Math.max(f.sections.length, cands.length);
        for (let i = 0; i < n; i++) {
          const s = f.sections[i], c = cands[i], m = s && p.map[s.id];
          console.log(`${String(i).padStart(2)}  ${(s ? `${s.id} ${s.name} (h ${s.h})` : "-").padEnd(56)} ${m ? "MAP " + JSON.stringify(m) : c ? `${c.tag}.${String(c.cls).split(" ")[0]} (h ${c.h}) "${c.text}"` : "-"}`);
        }
      }
      await browser.close();
      break;
    }
    case "run": await run(); break;
    case "status": {
      const root = rootOrDie(), st = readState(root);
      for (const [page, p] of Object.entries(st.pages)) {
        console.log(`\n${page}  ${p.url}${p.closed ? "  (closed)" : ""}`);
        for (const [k, s] of Object.entries(p.sections))
          console.log(`  ${s.status.padEnd(11)} ${String(s.width).padEnd(5)} ${s.name}${s.fails ? `  (${s.fails} fails)` : ""}${s.attempts ? `  attempt ${s.attempts}` : ""}`);
      }
      if (stateTampered(root)) console.log("\nWARNING: .fidelity/state.json was changed outside the checker. Stop stays blocked until Liam runs `fidelity run` or `close` in his own terminal.");
      console.log(`\nLast run: ${st.lastRunAt || "never"}. Last Webflow change: ${st.lastWebflowWriteAt || "none recorded"}. Report: ${st.lastReport || "-"}`);
      break;
    }
    case "waive": {
      requireTTY("Waiving a section");
      const root = rootOrDie(), st = readState(root), p = st.pages[args.page] || die("unknown --page");
      const s = p.sections[args.section] || die("unknown --section key (see `status`, e.g. 1440:8438:14228)");
      s.status = "waived"; s.waiver = { reason: args.reason || die("--reason needed"), at: new Date().toISOString(), by: process.env.USERNAME || process.env.USER };
      writeState(root, st); console.log(`Waived ${args.section}.`);
      break;
    }
    case "close": {
      requireTTY("Closing a page's gate");
      let st = null;
      const root = findRoot();
      if (root) { try { st = readState(root); } catch { st = null; } }
      if (!st) { // state.json gone or unreadable: closing all clears the marker that keeps the gate shut
        const marked = (root && readMarker(root) ? root : null) || findMarkedRoot(process.cwd());
        if (!marked || !args.all) die(marked ? `the gate's state is missing in ${marked}; only \`close --all\` can clear it` : "no gate here");
        removeMarker(marked); console.log(`Gate marker for ${marked} removed. Gate off.`);
        break;
      }
      if (args.all) { Object.values(st.pages).forEach((p) => { p.closed = true; }); delete st.needsInit; }
      else (st.pages[args.page] || die("unknown --page (or --all)")).closed = true;
      st.active = Object.values(st.pages).some((p) => !p.closed);
      writeState(root, st);
      if (!st.active) removeMarker(root);
      console.log(`Closed ${args.all ? "all pages" : args.page}. Gate ${st.active ? "still on for other pages" : "off"}.`);
      break;
    }
    case "dashboard": dashboard(); break;
    default:
      console.log("fidelity <spec|png|init|map|run|status|dashboard|waive|close>  (see README.md)");
  }
}

async function run() {
  const root = rootOrDie();
  checkTamper(root);
  const st = readState(root);
  const pages = args.page ? [args.page] : Object.keys(st.pages).filter((k) => !st.pages[k].closed);
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const outDir = path.join(root, DIR, "runs", stamp);
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch();
  const report = { ranAt: new Date().toISOString(), browser: `chromium ${browser.version()}`, pages: {} };
  // A re-run with no Webflow change since the last run is not a new fix round.
  // Only a recorded Webflow change since the last run starts a new fix round; re-running the same build doesn't.
  const newRound = !!(st.lastWebflowWriteAt && (!st.lastRunAt || st.lastWebflowWriteAt > st.lastRunAt));
  // A run against another URL (a fixture, a branch) is a report only: it never changes the gate.
  const reportOnly = !!args.url;
  if (reportOnly) console.log("Report only: --url differs from the gated page, so the gate state is not changed.");
  try {
    for (const page of pages) {
      const p = st.pages[page] || die(`unknown page ${page}`);
      const url = (args.url || p.url) + ((args.url || p.url).includes("?") ? "&" : "?") + "fid=" + Date.now();
      const jobs = p.frames.map((id) => () => checkBreakpoint(browser, root, outDir, p, loadFrame(root, id), url));
      const results = [];
      const workers = Math.max(1, Math.min(MAX_WORKERS || 4, parseInt(args.workers, 10) || MAX_WORKERS || 4));
      for (let i = 0; i < jobs.length; i += workers) results.push(...(await Promise.all(jobs.slice(i, i + workers).map((j) => j()))));
      report.pages[page] = { url: p.url, breakpoints: results };
      for (const bp of results) for (const r of bp.sections) {
        const s = p.sections[r.key]; if (!s || s.status === "skipped") continue;
        if (args.only && !r.key.endsWith(args.only)) continue;
        if (s.status === "waived" && r.verdict === "fail") { s.fails = r.fails; continue; }
        if (reportOnly) continue;
        s.attempts = r.verdict === "pass" ? 0 : (s.attempts || 0) + (newRound || !s.attempts ? 1 : 0);
        s.status = r.verdict === "pass" ? "pass" : s.attempts >= 3 ? "needs_human" : "fail";
        Object.assign(s, { fails: r.fails, warns: r.warns, diff: r.diff, lastRun: report.ranAt });
      }
    }
  } finally { await browser.close(); }
  fs.writeFileSync(path.join(outDir, "report.json"), JSON.stringify(report, null, 2));
  fs.writeFileSync(path.join(outDir, "report.md"), toMarkdown(report, st));
  const fresh = readState(root); // the hook may have written lastWebflowWriteAt meanwhile
  if (!reportOnly) for (const page of pages) fresh.pages[page] = st.pages[page];
  Object.assign(fresh, reportOnly ? {} : { lastRunAt: report.ranAt }, { lastReport: path.relative(root, path.join(outDir, "report.md")).split(path.sep).join("/") });
  writeState(root, fresh);
  const all = Object.values(fresh.pages).filter((p) => !p.closed).flatMap((p) => Object.values(p.sections));
  const open = all.filter((s) => !OK.has(s.status) && s.status !== "skipped");
  const skipped = all.filter((s) => s.status === "skipped").length;
  console.log(toMarkdown(report, fresh).split("\n## Failures")[0]);
  console.log(`\nReport: ${path.join(outDir, "report.md")}`);
  console.log(open.length ? `GATE: ${open.length} section checks not passing.` : `GATE: all sections pass or are waived${skipped ? ` (${skipped} skipped, listed in the report)` : ""}.`);
  const runFails = Object.values(report.pages).flatMap((p) => p.breakpoints.flatMap((b) => b.sections)).filter((x) => x.verdict === "fail").length;
  process.exitCode = (reportOnly ? runFails : open.length) ? 2 : 0;
}

async function checkBreakpoint(browser, root, outDir, p, frame, url) {
  const ctx = await browser.newContext({ viewport: { width: frame.width, height: 900 }, deviceScaleFactor: 1, reducedMotion: "reduce" });
  const pg = await ctx.newPage();
  const sections = [];
  try {
    await pg.goto(url, { waitUntil: "load", timeout: 60000 });
    await pg.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {});
    await pg.addStyleTag({ content: CALM_CSS });
    await pg.evaluate(async () => { // settle lazy images and scroll reveals
      for (let y = 0; y < document.body.scrollHeight; y += innerHeight * 0.8) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 120)); }
      scrollTo(0, 0); await document.fonts.ready;
      await Promise.all([...document.images].filter((i) => !i.complete).map((i) => new Promise((r) => { i.onload = i.onerror = r; setTimeout(r, 5000); })));
    });
    await pg.waitForTimeout(600);
    const shot = PNG.sync.read(await pg.screenshot({ fullPage: true }));
    const figPath = path.join(root, DIR, "png", frame.id.replace(/[:;]/g, "-") + ".png");
    const fig = fs.existsSync(figPath) ? PNG.sync.read(fs.readFileSync(figPath)) : null;
    const k = fig ? fig.width / frame.width : 0; // Figma caps exports at 4096px, so tall frames come scaled down
    let autoIndex = 0;
    for (const s of frame.sections) {
      const key = `${frame.width}:${s.id}`, m = p.map[s.id];
      if (m?.skip) { sections.push({ key, name: s.name, verdict: "skipped", fails: 0, warns: 0, checks: [], note: m.reason }); continue; }
      const sel = typeof m === "string" ? m : m?.selector;
      const dom = await pg.evaluate(measureSection, { sel, autoIndex, candidateSelector: CANDIDATES, texts: s.texts });
      if (!sel) autoIndex++;
      const { verdict, checks } = compareSection(s, dom);
      let diff = null;
      if (!dom.error && fig) diff = visualDiff(fig, k, s, shot, dom.box, path.join(outDir, `${frame.width}-${s.id.replace(/[:;]/g, "-")}.png`));
      if (diff && diff.ratio > DIFF_WARN) checks.push({ scope: "section", kind: "visual", level: "warn", actual: +(diff.ratio * 100).toFixed(1), note: `pixel diff ${(diff.ratio * 100).toFixed(1)}%` });
      sections.push({ key, name: s.name, selector: dom.cls ? `${dom.tag}.${dom.cls.split(" ")[0]}` : dom.selector, verdict, diff,
        fails: checks.filter((c) => c.level === "fail").length, warns: checks.filter((c) => c.level === "warn").length, checks,
        coverage: dom.texts ? `${dom.texts.filter((t) => !["missing", "elsewhere"].includes(t.match)).length}/${s.texts.length}` : "0/" + s.texts.length });
    }
    return { width: frame.width, frame: frame.id, name: frame.name, figmaPng: fig ? `${fig.width} x ${fig.height} (scale ${k.toFixed(2)})` : "missing, visual skipped", sections };
  } finally { await ctx.close(); }
}

function visualDiff(fig, k, s, shot, box, file) {
  const crop = (img, x, y, w, h) => { const out = new PNG({ width: w, height: h }); PNG.bitblt(img, out, x, y, w, h, 0, 0); return out; };
  const shrink = (img, w, h) => { // area-average downscale of the built crop to the Figma export's scale
    if (img.width === w && img.height === h) return img;
    const out = new PNG({ width: w, height: h }), sx = img.width / w, sy = img.height / h;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const acc = [0, 0, 0, 0]; let n = 0;
      for (let yy = Math.floor(y * sy); yy < Math.min(img.height, Math.floor((y + 1) * sy) || 1); yy++)
        for (let xx = Math.floor(x * sx); xx < Math.min(img.width, Math.floor((x + 1) * sx) || 1); xx++) {
          const i = (yy * img.width + xx) * 4; for (let c = 0; c < 4; c++) acc[c] += img.data[i + c]; n++;
        }
      const o = (y * w + x) * 4; for (let c = 0; c < 4; c++) out.data[o + c] = n ? Math.round(acc[c] / n) : 255;
    }
    return out;
  };
  const bx = Math.max(0, Math.round(box.x)), by = Math.round(box.y);
  const bw = Math.min(Math.round(box.w), shot.width - bx), bh = Math.min(Math.round(box.h), shot.height - by);
  const fx = Math.round(s.x * k), fy = Math.round(s.y * k);
  const w = Math.min(Math.round(s.w * k), fig.width - fx, Math.round(bw * k));
  const h = Math.min(Math.round(s.h * k), fig.height - fy, Math.round(bh * k));
  if (w < 8 || h < 8) return null;
  const built = shrink(crop(shot, bx, by, bw, bh), Math.round(bw * k), Math.round(bh * k));
  const a = crop(fig, fx, fy, w, h), b = crop(built, 0, 0, w, h), d = new PNG({ width: w, height: h });
  const n = pixelmatch(a.data, b.data, d.data, w, h, { threshold: 0.15, includeAA: false });
  const sheet = new PNG({ width: w * 3 + 16, height: h }); sheet.data.fill(255);
  PNG.bitblt(a, sheet, 0, 0, w, h, 0, 0); PNG.bitblt(b, sheet, 0, 0, w, h, w + 8, 0); PNG.bitblt(d, sheet, 0, 0, w, h, 2 * w + 16, 0);
  fs.writeFileSync(file, PNG.sync.write(sheet));
  return { ratio: +(n / (w * h)).toFixed(4), scale: +k.toFixed(2), heightDelta: Math.round(box.h - s.h), image: path.basename(file) };
}

function toMarkdown(report, st) {
  const L = [`# Fidelity report ${report.ranAt}`, `Browser: ${report.browser}. Tolerance: 1px pass, max(4px, 5%) snap (WARN), else FAIL. Pixel diff is evidence only (WARN over ${DIFF_WARN * 100}%).`];
  const fails = [];
  for (const [page, r] of Object.entries(report.pages)) {
    L.push(`\n## ${page}  ${r.url}`);
    for (const bp of r.breakpoints) {
      L.push(`\n### ${bp.name} (${bp.width}px). Figma PNG: ${bp.figmaPng}`, "| Section | DOM | Coverage | Fails | Warns | Diff | Verdict |", "|---|---|---|---|---|---|---|");
      for (const s of bp.sections) {
        const status = st.pages[page].sections[s.key]?.status || s.verdict;
        L.push(`| ${s.name} | ${s.selector || "-"} | ${s.coverage || "-"} | ${s.fails} | ${s.warns} | ${s.diff ? (s.diff.ratio * 100).toFixed(1) + "%" : "-"} | ${status.toUpperCase()} |`);
        for (const c of s.checks.filter((c) => c.level !== "pass")) fails.push(`| ${bp.width} | ${s.name} | ${c.scope} | ${c.kind} | ${c.expected ?? ""} | ${c.actual ?? ""} | ${c.delta ?? ""} | ${c.level.toUpperCase()} | ${c.note || c.selector || ""} |`);
      }
    }
  }
  L.push("\n## Failures and warnings", "| Width | Section | Element | Check | Figma | Built | Delta | Level | Note |", "|---|---|---|---|---|---|---|---|---|", ...fails);
  L.push("\nNot covered: widths between the Figma frames, hover and open states, real Safari, colours.");
  return L.join("\n");
}

function dashboard() {
  const root = rootOrDie(), st = readState(root), page = args.page || die("--page needed"), p = st.pages[page] || die("unknown page");
  const rep = JSON.parse(fs.readFileSync(path.join(root, st.lastReport.replace(/report\.md$/, "report.json")), "utf8"));
  const r = rep.pages[page] || die("last run did not include this page");
  const comments = [], viewports = {};
  for (const bp of r.breakpoints) {
    const vp = viewportName(bp.width);
    viewports[vp] = bp.sections.every((s) => s.verdict !== "fail");
    for (const s of bp.sections.filter((s) => s.verdict === "fail")) {
      const lines = s.checks.filter((c) => c.level === "fail").slice(0, 25)
        .map((c) => `- ${c.scope}: ${c.kind} ${c.expected ?? ""}${c.actual != null ? ` -> ${c.actual}` : ""}${c.note ? ` (${c.note})` : ""}`);
      comments.push({ viewport: vp, selector: s.selector, body: `Fidelity check FAIL at ${bp.width}px vs Figma "${s.name}" (${s.key}).\n${lines.join("\n")}`.slice(0, 3900) });
    }
  }
  const open = Object.values(p.sections).filter((s) => !OK.has(s.status) && s.status !== "skipped").length;
  const skipped = Object.values(p.sections).filter((s) => s.status === "skipped").map((s) => `${s.width} ${s.name}: ${s.skipReason}`);
  const payload = {
    page, path: new URL(p.url).pathname, status: open ? "fail" : "pass", viewports,
    note: `Machine fidelity check ${rep.ranAt} (${rep.browser}). ${open} of ${Object.keys(p.sections).length} section checks open.` +
      (skipped.length ? ` Skipped: ${skipped.join("; ")}.` : "") + ` Report: ${st.lastReport}`,
    comments,
  };
  const out = path.join(root, DIR, `dashboard-${page}.json`);
  fs.writeFileSync(out, JSON.stringify(payload, null, 2));
  console.log(JSON.stringify(payload, null, 2));
}

main().catch((e) => { console.error(e); process.exit(1); });
