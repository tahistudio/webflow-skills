// Shared state helpers for the CLI and the hook. The .fidelity folder belongs to the checker:
// the PreToolUse hook stops Claude from editing it by hand.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";

export const DIR = ".fidelity";

// Fail closed: an open gate also leaves a marker outside the project, in
// ~/.claude/fidelity-gates/<hash of the project root>. Only `fidelity close` removes it, so if
// .fidelity/state.json disappears the Stop hook still finds the gate and keeps blocking.
export const gatesDir = () => path.join(os.homedir(), ".claude", "fidelity-gates");
const normRoot = (root) => { const r = path.resolve(root); return process.platform === "win32" ? r.toLowerCase() : r; };
export const markerPath = (root) => path.join(gatesDir(), crypto.createHash("sha256").update(normRoot(root)).digest("hex").slice(0, 16) + ".json");
export function readMarker(root) {
  try { return JSON.parse(fs.readFileSync(markerPath(root), "utf8")); } catch { return null; }
}
export function writeMarker(root, extra = {}) {
  const prev = readMarker(root);
  fs.mkdirSync(gatesDir(), { recursive: true });
  fs.writeFileSync(markerPath(root), JSON.stringify({ ...prev, root: path.resolve(root), openedAt: prev?.openedAt || new Date().toISOString(), blocks: prev?.blocks || 0, ...extra }, null, 2));
}
export function removeMarker(root) { fs.rmSync(markerPath(root), { force: true }); }
// The gate root a marker records for this folder or any folder above it (nearest first).
export function findMarkedRoot(start) {
  let dir = path.resolve(start || process.cwd());
  for (let i = 0; i < 8; i++) {
    const m = readMarker(dir);
    if (m && normRoot(m.root) === normRoot(dir)) return dir;
    const up = path.dirname(dir); if (up === dir) break; dir = up;
  }
  return null;
}

export function findRoot(start) {
  let dir = path.resolve(start || process.cwd());
  for (let i = 0; i < 8; i++) {
    if (fs.existsSync(path.join(dir, DIR, "state.json"))) return dir;
    const up = path.dirname(dir); if (up === dir) break; dir = up;
  }
  return null;
}

export const statePath = (root) => path.join(root, DIR, "state.json");
export const readState = (root) => JSON.parse(fs.readFileSync(statePath(root), "utf8"));
const sha = (text) => crypto.createHash("sha256").update(text).digest("hex");
export function writeState(root, s) {
  const p = statePath(root), tmp = p + ".tmp", text = JSON.stringify(s, null, 2);
  fs.writeFileSync(tmp, text); fs.renameSync(tmp, p);
  // Every write of an open gate (init, run, the hook) records a fingerprint of state.json in its marker,
  // outside the project, so an edit made behind the checker's back shows (see stateTampered). A gate
  // opened before markers existed gets its marker on its next run or hook event.
  if (s.active || readMarker(root)) writeMarker(root, { stateHash: sha(text) });
}
// True when the marker holds a fingerprint and state.json no longer matches it: something other than
// the checker wrote the file. A marker from before fingerprints existed doesn't count until its next write.
export function stateTampered(root) {
  const m = readMarker(root);
  if (!m?.stateHash) return false;
  try { return sha(fs.readFileSync(statePath(root), "utf8")) !== m.stateHash; } catch { return false; }
}

// Find every fidelity spec object inside any JSON-ish value (MCP tool responses, transcript lines).
export function findSpecs(value, out = []) {
  if (typeof value === "string") {
    if (value.includes("fidelitySpec")) {
      try { findSpecs(JSON.parse(value), out); } catch { /* not JSON */ }
    }
  } else if (Array.isArray(value)) value.forEach((v) => findSpecs(v, out));
  else if (value && typeof value === "object") {
    if (value.fidelitySpec === 1 && Array.isArray(value.frames)) out.push(value);
    else Object.values(value).forEach((v) => findSpecs(v, out));
  }
  return out;
}

export const frameFile = (root, id) => path.join(root, DIR, "spec", id.replace(/[:;]/g, "-") + ".json");

export function saveSpecs(root, specs) {
  const saved = [];
  for (const s of specs) for (const f of s.frames) {
    if (f.error || !f.sections) continue;
    const file = frameFile(root, f.id);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, JSON.stringify({ fileKey: s.fileKey, extractedAt: s.extractedAt, ...f }, null, 2));
    saved.push(`${f.id} ${f.name} (${f.width}px, ${f.sections.length} sections)`);
  }
  return saved;
}

export const OK = new Set(["pass", "waived"]);
export function openSections(state) {
  const list = [];
  for (const [page, p] of Object.entries(state.pages || {}))
    for (const [key, s] of Object.entries(p.sections)) if (!OK.has(s.status)) list.push({ page, key, ...s });
  return list;
}
