#!/usr/bin/env node
/*
 * Render Figma frames to PNG through the Figma REST API, cached per file version.
 * For design QA side by sides and the fidelity checker's visual diff, past the MCP's
 * call and size limits.
 *
 * Usage:
 *   node figma-render.mjs --file <file key or figma URL> --nodes 12:34,56:78 [options]
 *
 * Options:
 *   --file key|url     the Figma file (a branch URL uses the branch key)
 *   --nodes ids        frame ids, comma separated ("12:34" or "12-34" both work).
 *                      Take them from docs/qa/frames.md, never type them from memory
 *   --scale n          1 (default) to 4. Use 1 for the fidelity checker; 2 for crisp side by sides
 *   --out dir          cache root (default docs/qa/figma)
 *   --version v        skip the version lookup and use this file version. This also
 *                      skips the last_touched_at freshness check, so use it only with
 *                      a version you have just looked up
 *   --force            re-render even if the cache has it
 *
 * Token: FIGMA_TOKEN, set once in the user environment (not typed before the
 * command, which puts it in shell history and the transcript). A personal access
 * token with two scopes: file_metadata:read (the version lookup) and
 * file_content:read (the renders). Personal tokens last 90 days at most: put the
 * expiry date in the HQ reminders when you make one. Never pass it on the command
 * line or write it to a file in a repo.
 *
 * Cache: <out>/<file key>/<version>/<node id>@<scale>x.png plus manifest.json.
 * Same version, same last_touched_at, same node and scale = no images call. A new
 * version gets a new folder; a changed last_touched_at re-renders in place (whether
 * every edit bumps the version is not documented, so both are checked). First run
 * with a real token: edit a frame, re-render, and check the edit shows. If it doesn't,
 * the version pin is returning an old checkpoint: drop it for /meta versions.
 * Renders use contents_only=true (the frame alone, Figma's REST default). The MCP
 * get_screenshot fallback includes overlapping layers, so the two can differ.
 *
 * Calls: one version lookup (/meta, Tier 3, cheap; skipped with --version) and one
 * images call per 50 nodes (Tier 1: about 10 to 20 a minute on Dev and Full seats on
 * paid plans, but only about 20 a MONTH on View and Collab seats and on Starter), so
 * render once per version and reuse. Figma scales renders over 32 megapixels down;
 * the PNG size is printed and kept in manifest.json, so check it. Image URLs expire
 * after 30 days, so the PNG is downloaded straight away.
 * Exit: 0 all rendered or cached, 1 error, 3 some nodes could not be rendered.
 */
import { mkdir, readFile, writeFile, rename } from 'node:fs/promises';
import path from 'node:path';

const API = process.env.FIGMA_API_BASE || 'https://api.figma.com';
const BATCH = 50;
const MAX_WAIT_S = 120; // longer Retry-After than this: stop and report, don't sit on it

function die(msg, code = 1) { console.error(`figma-render: ${msg}`); process.exit(code); }

function parseArgs(argv) {
  const a = { scale: 1, out: 'docs/qa/figma', force: false };
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i];
    const next = () => { const v = argv[++i]; if (v === undefined || v.startsWith('--')) die(`${k} needs a value`); return v; };
    if (k === '--file') a.file = next();
    else if (k === '--nodes') a.nodes = next();
    else if (k === '--scale') a.scale = Number(next());
    else if (k === '--out') a.out = next();
    else if (k === '--version') a.version = next();
    else if (k === '--force') a.force = true;
    else if (k === '--token') die('pass the token as FIGMA_TOKEN in the environment, not on the command line');
    else die(`unknown option ${k}`);
  }
  return a;
}

function fileKeyFrom(s) {
  const m = String(s).match(/figma\.com\/(?:design|file|proto)\/([A-Za-z0-9]+)(?:\/branch\/([A-Za-z0-9]+))?/);
  if (m) return m[2] || m[1];
  if (/^[A-Za-z0-9]+$/.test(s)) return s;
  return null;
}

function nodeIdsFrom(s) {
  return String(s).split(',').map((x) => x.trim()).filter(Boolean).map((x) => x.replace(/-/g, ':'));
}

function pngSize(buf) {
  const sig = '89504e470d0a1a0a';
  if (buf.length < 24 || buf.subarray(0, 8).toString('hex') !== sig) return null;
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function api(pathname, token) {
  for (let attempt = 0; attempt < 3; attempt++) {
    const r = await fetch(API + pathname, { headers: { 'X-Figma-Token': token } });
    if (r.status === 429) {
      const wait = Number(r.headers.get('retry-after') || 60);
      if (wait > MAX_WAIT_S) die(`Figma rate limit hit; it says retry in ${wait}s (${Math.round(wait / 3600)}h). Stop and use the cache or the MCP get_screenshot fallback. Seat type: ${r.headers.get('x-figma-plan-tier') || '?'} ${r.headers.get('x-figma-rate-limit-type') || ''}`);
      console.error(`rate limited, waiting ${wait}s`);
      await sleep(wait * 1000);
      continue;
    }
    if (r.status === 403) {
      const scope = pathname.startsWith('/v1/images') ? 'file_content:read' : 'file_metadata:read';
      die(`403 from Figma on ${pathname.split('?')[0]}: the token needs ${scope}, may have expired (90 days at most), or this account cannot open the file`);
    }
    if (r.status === 404) die('404 from Figma: wrong file key, or the token\'s account cannot see the file');
    if (!r.ok) die(`Figma API ${r.status} on ${pathname.split('?')[0]}: ${(await r.text()).slice(0, 200)}`);
    return r.json();
  }
  die('still rate limited after 3 tries');
}

async function validPng(p) {
  try {
    const b = await readFile(p);
    // Signature and size in the header, and the IEND chunk at the end, so a cut-short file is re-rendered.
    return !!pngSize(b) && b.length >= 36 && b.subarray(b.length - 8, b.length - 4).toString('latin1') === 'IEND';
  } catch { return false; }
}

async function main() {
  const a = parseArgs(process.argv.slice(2));
  const token = process.env.FIGMA_TOKEN;
  if (!token) die('set FIGMA_TOKEN in the user environment (personal access token with file_metadata:read and file_content:read). Without one, use the Figma MCP get_screenshot fallback and say so in the report');
  const key = fileKeyFrom(a.file || die('--file needed')) || die('could not read a file key from --file');
  const ids = nodeIdsFrom(a.nodes || die('--nodes needed'));
  if (!ids.length) die('no node ids');
  if (!(a.scale >= 0.01 && a.scale <= 4)) die('--scale must be between 0.01 and 4');

  let version = a.version;
  let fileName = '';
  let touched = null;
  if (!version) {
    const meta = await api(`/v1/files/${key}/meta`, token);
    const f = meta.file || meta;
    version = f.version;
    fileName = f.name || '';
    touched = f.last_touched_at || f.lastTouchedAt || null;
    if (!version) die('no version in the file meta response');
  }

  const dir = path.join(a.out, key, String(version));
  await mkdir(dir, { recursive: true });
  const manifestPath = path.join(dir, 'manifest.json');
  let manifest = { fileKey: key, version, fileName, contentsOnly: true, renders: {} };
  try { manifest = JSON.parse(await readFile(manifestPath, 'utf8')); } catch {}
  // Same version but touched since a render: that render may be stale. Checked per render.
  const isStale = (id) => {
    const r = manifest.renders[`${id}@${a.scale}x`];
    return !!(touched && (!r || r.lastTouchedAt !== touched));
  };
  const saveManifest = () => writeFile(manifestPath, JSON.stringify(manifest, null, 2) + '\n');

  const fname = (id, scale) => `${id.replace(/[:;]/g, '-')}@${scale}x.png`;
  const todo = [];
  for (const id of ids) {
    const p = path.join(dir, fname(id, a.scale));
    const ok = await validPng(p);
    if (!a.force && ok && !isStale(id)) console.log(`cached  ${id}  ${p}`);
    else { if (ok && isStale(id)) console.log(`stale   ${id}  (file touched since this render)`); todo.push(id); }
  }

  const failed = [];
  for (let i = 0; i < todo.length; i += BATCH) {
    const batch = todo.slice(i, i + BATCH);
    const q = new URLSearchParams({ ids: batch.join(','), format: 'png', scale: String(a.scale), version: String(version), contents_only: 'true' });
    const res = await api(`/v1/images/${key}?${q}`, token);
    if (res.err) die(`Figma render error: ${res.err}`);
    for (const id of batch) {
      const url = res.images?.[id];
      if (!url) { failed.push(id); continue; }
      // Image URLs expire, so download now; never store the URL as the evidence.
      const r = await fetch(url);
      if (!r.ok) { failed.push(id); continue; }
      const buf = Buffer.from(await r.arrayBuffer());
      const size = pngSize(buf);
      if (!size) { failed.push(id); continue; }
      const p = path.join(dir, fname(id, a.scale));
      await writeFile(p + '.part', buf);
      await rename(p + '.part', p); // never leave a half-written PNG that looks cached
      manifest.renders[`${id}@${a.scale}x`] = { node: id, scale: a.scale, lastTouchedAt: touched, ...size, file: path.basename(p), renderedAt: new Date().toISOString() };
      console.log(`render  ${id}  ${p}  (${size.width} x ${size.height})`);
    }
    await saveManifest(); // after every batch, so a later failure keeps what was rendered
  }
  await saveManifest();

  if (failed.length) {
    console.error(`not rendered: ${failed.join(', ')}. Figma returns no image for nodes that are too large to render, invisible or missing. Try --scale 0.5, check the id in frames.md, or fall back to the MCP get_screenshot (and say so in the report).`);
    process.exit(3);
  }
}

// Run unconditionally: a path check here fails through the ~/.claude/skills symlink and on Windows.
main().catch((e) => die(e.message));
