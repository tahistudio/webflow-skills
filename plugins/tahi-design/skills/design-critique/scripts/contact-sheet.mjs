#!/usr/bin/env node
/*
 * Contact sheet: put build screenshots next to the live site and reference
 * screenshots in one HTML page (and optionally one PNG), so a critic judges
 * them side by side instead of one at a time from memory.
 *
 * Usage:
 *   node contact-sheet.mjs [options] <label=path> [label=path ...]
 *
 *   Each argument is a label and an image path, e.g.
 *     "Build 1440=docs/qa/shots/home-1440.png"
 *     "Live site 1440=docs/qa/refs/live-home-1440.png"
 *     "Ref: pricing table (example.com/pricing)=docs/design/refs/pricing.png"
 *
 * Options:
 *   --out file.html      where to write the sheet (default docs/qa/critique/sheet.html)
 *   --title "Home, pass 1"
 *   --cols 3             images per row (default: number of images, max 4)
 *   --fold 900           crop each image to its first N source px (above the fold); 0 = full
 *   --png                also render the sheet to a PNG next to the HTML (needs Playwright)
 *   --width 2400         viewport width used for the PNG (default 2400)
 *
 * Every image is shown at the same scale (fitted so the widest fills one column),
 * so a 390 shot sits at its true size next to a 1440 one instead of being blown up.
 * PNG sizes are read from the file header; non-PNG images fall back to column width.
 *
 * Images are referenced by relative path, so keep the sheet in the project's
 * docs/qa folder. Nothing is uploaded anywhere. Read-only apart from the files
 * it writes. Like capture-widths.mjs, Playwright (for --png) resolves from this
 * script's folder: install it where the script lives, or copy the script into
 * a project that has Playwright.
 */
import { writeFile, mkdir, access, open } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

function parseArgs(argv) {
  const o = { out: 'docs/qa/critique/sheet.html', title: 'Contact sheet', cols: 0, fold: 0, png: false, width: 2400, items: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--out') o.out = argv[++i];
    else if (a === '--title') o.title = argv[++i];
    else if (a === '--cols') o.cols = Number(argv[++i]);
    else if (a === '--fold') o.fold = Number(argv[++i]);
    else if (a === '--png') o.png = true;
    else if (a === '--width') o.width = Number(argv[++i]);
    else if (a === '-h' || a === '--help') { o.help = true; }
    else {
      const eq = a.lastIndexOf('=');
      if (eq < 1) throw new Error(`Expected label=path, got: ${a}`);
      o.items.push({ label: a.slice(0, eq), file: a.slice(eq + 1) });
    }
  }
  return o;
}

async function pngSize(file) {
  const fh = await open(file, 'r');
  try {
    const buf = Buffer.alloc(24);
    await fh.read(buf, 0, 24, 0);
    if (buf.toString('ascii', 1, 4) !== 'PNG') return null;
    return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
  } finally { await fh.close(); }
}

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

async function main() {
  const o = parseArgs(process.argv.slice(2));
  if (o.help || o.items.length === 0) {
    console.log('Usage: node contact-sheet.mjs [--out f.html] [--title t] [--cols n] [--fold px] [--png] label=path ...');
    process.exit(o.help ? 0 : 1);
  }
  const outDir = path.dirname(path.resolve(o.out));
  await mkdir(outDir, { recursive: true });

  const missing = [];
  for (const it of o.items) {
    try { await access(it.file); } catch { missing.push(it.file); }
  }
  if (missing.length) {
    console.error(`Missing images (a sheet with gaps is not evidence):\n  ${missing.join('\n  ')}`);
    process.exit(2);
  }

  const cols = o.cols || Math.min(o.items.length, 4);
  for (const it of o.items) it.size = await pngSize(it.file);
  const sized = o.items.filter((it) => it.size);
  const maxW = sized.length ? Math.max(...sized.map((it) => it.size.w)) : 0;
  // One scale for every image: the widest image fills one column of the sheet.
  const colPx = Math.floor((o.width - 48 - (cols - 1) * 16) / cols) - 16;
  const scale = maxW ? Math.min(1, colPx / maxW) : 1;
  const cells = o.items.map((it) => {
    const rel = path.relative(outDir, path.resolve(it.file)).split(path.sep).join('/');
    let frameStyle = '';
    let imgStyle = 'width: 100%;';
    if (it.size) {
      const w = Math.round(it.size.w * scale);
      const shownH = o.fold ? Math.min(o.fold, it.size.h) : it.size.h;
      frameStyle = `width: ${w}px; height: ${Math.round(shownH * scale)}px;`;
      imgStyle = `width: ${w}px; height: ${Math.round(it.size.h * scale)}px;`;
    } else if (o.fold) {
      frameStyle = `max-height: ${o.fold}px;`;
    }
    const note = it.size ? `${it.size.w}×${it.size.h}px${o.fold && it.size.h > o.fold ? `, first ${o.fold}px shown` : ''}` : 'size unknown (not a PNG)';
    return `<figure><figcaption>${esc(it.label)}</figcaption><div class="frame" style="${frameStyle}"><img src="${esc(rel)}" alt="${esc(it.label)}" style="${imgStyle}"></div><div class="path">${esc(it.file)}, ${esc(note)}, scale ${scale.toFixed(2)}</div></figure>`;
  }).join('\n');

  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>${esc(o.title)}</title>
<style>
  body { margin: 0; padding: 24px; font: 14px/1.4 system-ui, sans-serif; background: #e9e9e9; color: #111; }
  h1 { font-size: 18px; margin: 0 0 16px; }
  .grid { display: grid; grid-template-columns: repeat(${cols}, max-content); gap: 16px; align-items: start; }
  figure { margin: 0; background: #fff; padding: 8px; max-width: ${colPx}px; }
  figcaption { font-weight: 600; margin-bottom: 6px; }
  .frame { overflow: hidden; border: 1px solid #ccc; }
  img { display: block; max-width: none; }
  .path { color: #666; font-size: 11px; margin-top: 4px; word-break: break-all; }
</style></head>
<body><h1>${esc(o.title)}</h1><div class="grid">
${cells}
</div></body></html>
`;
  await writeFile(o.out, html);
  console.log(`Wrote ${o.out}`);

  if (o.png) {
    let chromium;
    try { ({ chromium } = await import('playwright')); }
    catch { console.error('Playwright not found: npm i -D playwright && npx playwright install chromium. HTML sheet still written.'); process.exit(3); }
    const browser = await chromium.launch();
    const page = await browser.newPage({ viewport: { width: o.width, height: 400 } });
    await page.goto(pathToFileURL(path.resolve(o.out)).href);
    await page.waitForLoadState('load');
    const png = o.out.replace(/\.html?$/i, '') + '.png';
    await page.screenshot({ path: png, fullPage: true });
    await browser.close();
    console.log(`Wrote ${png}`);
  }
}

main().catch((e) => { console.error(e.message || e); process.exit(1); });
