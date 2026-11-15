// Runs inside the page (page.evaluate). Must stay self-contained: no imports, no closures.

// List the page's top-level section candidates, in document order.
export function listCandidates(selector) {
  const vis = (el) => el.getClientRects().length && el.getBoundingClientRect().height > 4 &&
    getComputedStyle(el).display !== "none" && getComputedStyle(el).visibility !== "hidden";
  const all = [...document.querySelectorAll(selector)].filter(vis);
  const top = all.filter((el) => !all.some((o) => o !== el && o.contains(el)));
  return top.map((el, i) => {
    const r = el.getBoundingClientRect();
    return { index: i, tag: el.tagName.toLowerCase(), cls: el.className && String(el.className).slice(0, 80),
      top: Math.round(r.top + scrollY), h: Math.round(r.height), text: el.innerText.replace(/\s+/g, " ").slice(0, 60) };
  });
}

// Measure one section against the Figma texts it should contain.
export function measureSection({ sel, autoIndex, candidateSelector, texts }) {
  const norm = (s) => (s || "").normalize("NFKC")
    .replace(/[‘’‚′`]/g, "'").replace(/[“”„″]/g, '"')
    .replace(/[‐-―−]/g, "-").replace(/[   ​]/g, " ")
    .replace(/[▾▼↓]/g, "").replace(/\s+/g, " ").trim().toLowerCase();
  const visible = (el) => el.getClientRects().length > 0 &&
    el.checkVisibility({ opacityProperty: true, visibilityProperty: true });
  let root;
  if (sel) root = document.querySelector(sel);
  else {
    const all = [...document.querySelectorAll(candidateSelector)].filter((el) => el.getClientRects().length &&
      el.getBoundingClientRect().height > 4 && getComputedStyle(el).display !== "none" && getComputedStyle(el).visibility !== "hidden");
    root = all.filter((el) => !all.some((o) => o !== el && o.contains(el)))[autoIndex];
  }
  if (!root) return { error: `section not found (${sel || "auto #" + autoIndex})` };
  const rr = root.getBoundingClientRect();
  const skip = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "TEMPLATE"]);
  const els = [root, ...root.querySelectorAll("*")].filter((el) => !skip.has(el.tagName) && !(el instanceof SVGElement) && visible(el));
  const textOf = new Map(els.map((el) => [el, norm(el.innerText)]));
  const used = new Set();
  const ctx = document.createElement("canvas").getContext("2d");
  const bigrams = (s) => { const m = new Map(); for (let i = 0; i < s.length - 1; i++) { const b = s.slice(i, i + 2); m.set(b, (m.get(b) || 0) + 1); } return m; };
  const dice = (a, b) => {
    if (a === b) return 1; if (a.length < 2 || b.length < 2) return 0;
    const A = bigrams(a), B = bigrams(b); let hit = 0;
    for (const [k, n] of A) hit += Math.min(n, B.get(k) || 0);
    return (2 * hit) / (a.length - 1 + b.length - 1);
  };
  const deepest = (list) => list.filter((el) => !list.some((o) => o !== el && el.contains(o)));
  const free = (el) => ![...used].some((u) => u === el || u.contains(el) || el.contains(u));

  // Both readings of a text's vertical extent: the visible cap-top-to-baseline span (what Figma's
  // cap-height trim shows) and the CSS line boxes (what a builder sets with padding and gaps).
  // Font metrics of the element that holds a text node: ascent and descent of the content area,
  // cap height, and the half-leading that puts the CSS line box around it.
  const metricsOf = new Map();
  const metrics = (holder) => {
    if (metricsOf.has(holder)) return metricsOf.get(holder);
    const cs = getComputedStyle(holder), size = parseFloat(cs.fontSize);
    ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${size}px ${cs.fontFamily}`;
    const m = ctx.measureText("H");
    const asc = m.fontBoundingBoxAscent, desc = m.fontBoundingBoxDescent, cap = m.actualBoundingBoxAscent;
    const lh = cs.lineHeight === "normal" ? null : parseFloat(cs.lineHeight);
    const out = { cs, size, asc, desc, cap, lh, half: lh ? (lh - (asc + desc)) / 2 : 0 };
    metricsOf.set(holder, out); return out;
  };
  function geometry(el) {
    // Rects from the text nodes only: a Range over the whole element also returns the border boxes
    // of child blocks (the paragraphs of a rich text), whose tops are line-box tops, not glyph tops.
    // Each rect keeps the metrics of the element that holds its text.
    const rects = [];
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (!n.textContent.trim() || !n.parentElement || !visible(n.parentElement)) continue;
      const range = document.createRange(); range.selectNodeContents(n);
      for (const r of range.getClientRects()) if (r.width > 0.5 && r.height > 0.5) rects.push({ r, holder: n.parentElement });
    }
    if (!rects.length) return null;
    // Type is read from the element itself when it holds text directly, else from the element holding
    // its first text (a rich text wrapper takes its paragraphs' type, not the wrapper's).
    const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    const M = metrics(own ? el : rects[0].holder), cs = M.cs;
    const family = cs.fontFamily.split(",")[0].replace(/["']/g, "").trim();
    const first = rects.reduce((a, b) => (b.r.top < a.r.top ? b : a)), last = rects.reduce((a, b) => (b.r.top > a.r.top ? b : a));
    const F = metrics(first.holder), L = metrics(last.holder);
    const tops = [...new Set(rects.map((x) => Math.round(x.r.top)))].sort((p, q) => p - q);
    let lines = 1; for (let i = 1; i < tops.length; i++) if (tops[i] - tops[i - 1] > M.size * 0.6) lines++;
    // Range rects cover the font content area (ascent + descent); baseline = top + ascent.
    const base1 = first.r.top + F.asc, baseN = last.r.top + L.asc;
    const left = Math.min(...rects.map((x) => x.r.left)), right = Math.max(...rects.map((x) => x.r.right));
    const trimProp = cs.textBoxTrim || cs.getPropertyValue("text-box-trim") || "none";
    return {
      x: left - rr.left, right: right - rr.left, lines,
      capTop: base1 - F.cap - rr.top, baseline: baseN - rr.top,
      boxTop: base1 - F.asc - F.half - rr.top, boxBottom: baseN + L.desc + L.half - rr.top,
      asc: M.asc, desc: M.desc, cap: M.cap, trimmed: trimProp !== "none" && trimProp !== "",
      fontSize: M.size, lineHeight: M.lh, fontWeight: parseInt(cs.fontWeight, 10), fontFamily: family,
      letterSpacing: cs.letterSpacing === "normal" ? 0 : parseFloat(cs.letterSpacing),
      textTransform: cs.textTransform, tag: el.tagName.toLowerCase(), cls: String(el.className || "").slice(0, 80),
    };
  }

  const out = [];
  const missing = [];
  for (const t of texts) {
    const want = norm(t.chars);
    if (!want) { out.push({ id: t.id, match: "empty" }); continue; }
    let match = "exact";
    let el = deepest(els.filter((e) => textOf.get(e) === want && free(e)))[0];
    if (!el && want.length >= 3) {
      const c = deepest(els.filter((e) => textOf.get(e).includes(want) && free(e)))[0];
      if (c) { el = c; match = "contained"; }
    }
    if (!el) {
      let best = null, score = 0;
      for (const e of els) {
        const s2 = textOf.get(e); if (!s2 || !free(e)) continue;
        const r = s2.length / want.length; if (r < 0.6 || r > 1.6) continue;
        const d = dice(want, s2); if (d > score) { score = d; best = e; }
      }
      if (best && score >= 0.85) { el = best; match = "changed"; }
    }
    if (!el) { missing.push(t); continue; }
    used.add(el);
    const g = geometry(el);
    out.push({ id: t.id, match, text: match === "exact" ? undefined : textOf.get(el).slice(0, 120),
      measurable: !!g && (match !== "contained" || textOf.get(el).length <= want.length * 1.3), ...g });
  }
  // Copy may differ from Figma (it's a guide); a missing element may not. For each unmatched Figma
  // text, look for an unclaimed built text of similar size near the same place that is plausibly the
  // same element reworded: it shares a word (3+ letters) or a number with the Figma text, or it sits
  // within about 2 lines of the Figma position and nearer it than any other Figma text. Anything else
  // is a missing element (FAIL, naming the nearest built text), not a copy edit.
  const STOP = new Set(["the", "and", "for", "with", "our", "you", "your", "are", "from", "that", "this", "all", "has", "have", "was", "its", "can", "not", "but"]);
  const tokens = (s) => new Set((norm(s).match(/[\p{L}]{3,}|\d+/gu) || []).filter((w) => !STOP.has(w)));
  const leaves = els.filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()));
  const topOf = (fig, g) => (fig.trim === "CAP_HEIGHT" ? g.capTop : g.boxTop);
  const cols = (a, b) => Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) > 4;
  for (const t of missing.sort((p, q) => p.y - q.y)) {
    const want = tokens(t.chars);
    const near = 2 * (t.lineHeight || t.fontSize * 1.25);
    // Where this text should be in the build: its Figma spot moved by the drift of the nearest matched
    // text above it (same column first), so a section built 40px lower doesn't skew the comparison.
    const above = texts.filter((o) => o.y < t.y && out.some((x) => x.id === o.id && x.measurable && x.boxTop != null))
      .sort((a, b) => (cols(b, t) - cols(a, t)) || b.y - a.y)[0];
    const ax = above && out.find((x) => x.id === above.id);
    const shift = above ? topOf(above, ax) - above.y : 0;
    let best = null, dist = Infinity, nearest = null, nd = Infinity;
    for (const e of leaves) {
      if (!free(e)) continue;
      const g = geometry(e); if (!g) continue;
      if (Math.abs(g.fontSize - t.fontSize) / t.fontSize > 0.3) continue;
      const dy = topOf(t, g) - shift - t.y;
      if (Math.abs(dy) > Math.max(160, rr.height * 0.2)) continue;
      const d = Math.abs(dy) + Math.abs(g.x - t.x) / 4;
      if (d < nd) { nd = d; nearest = { text: e.innerText.replace(/\s+/g, " ").trim().slice(0, 60), dy: Math.round(dy) }; }
      const shared = [...tokens(textOf.get(e))].some((w) => want.has(w));
      // On position alone, it must also sit nearer this Figma text's spot than any other's: a built
      // list with an extra row puts that row one pitch from the Figma text it pushed down.
      const spot = (o) => Math.abs(topOf(o, g) - shift - o.y) + Math.abs(g.x - o.x) / 4;
      if (!shared && (Math.abs(dy) > near || texts.some((o) => o !== t && norm(o.chars) && spot(o) < d))) continue;
      if (d < dist) { dist = d; best = { e, g }; }
    }
    if (best) {
      used.add(best.e);
      out.push({ id: t.id, match: "replaced", text: textOf.get(best.e).slice(0, 120), measurable: true, ...best.g });
    } else {
      const w = norm(t.chars);
      const elsewhere = [...document.querySelectorAll("body *")].some((e) => !root.contains(e) && visible(e) && norm(e.innerText) === w);
      out.push({ id: t.id, match: elsewhere ? "elsewhere" : "missing", nearest: elsewhere ? undefined : nearest });
    }
  }
  // Placeholder text: lorem ipsum anywhere, and Webflow's default text for a new element (a text block,
  // heading, link, button, tab, quote or form label left as dropped in). A default that is also the
  // Figma text here was meant, so it doesn't count.
  const figNorm = new Set(texts.map((t) => norm(t.chars)));
  const WF_DEFAULT = /^(heading|text link|button text|block quote|field label|tab \d+)$/;
  const placeholders = leaves.map((e) => textOf.get(e)).filter((s2) => /lorem ipsum|dolor sit amet|consectetur adipiscing|placeholder text|this is some text inside of a div block/.test(s2) ||
    (WF_DEFAULT.test(s2) && !figNorm.has(s2))).map((s2) => s2.slice(0, 80));
  // Built text Figma doesn't have (a row the client added, say), with its geometry, so the comparison
  // can measure a gap from it instead of reading the extra row as a spacing error.
  const extras = [];
  for (const e of leaves) {
    if (!free(e) || !textOf.get(e)) continue;
    const g = geometry(e); if (!g) continue;
    extras.push({ text: textOf.get(e).slice(0, 60), x: g.x, right: g.right, capTop: g.capTop, baseline: g.baseline,
      boxTop: g.boxTop, boxBottom: g.boxBottom, trimmed: g.trimmed, fontSize: g.fontSize });
    if (extras.length >= 300) break;
  }

  const docTop = rr.top + scrollY;
  const imgs = [...root.querySelectorAll("img, picture, video")].filter((e) => visible(e) && e.getBoundingClientRect().width >= 8);
  const bgs = els.filter((e) => /url\(/.test(getComputedStyle(e).backgroundImage) && e.getBoundingClientRect().width >= 40);
  // Buttons, including Webflow's slider arrows and dots and the nav menu button. Controls are the
  // ones with no visible text (arrows, dots, icon buttons): Figma counts those apart, as a WARN only.
  const btnAll = [...root.querySelectorAll("button, a[class*='button'], a[class*='btn'], [class*='button'], [role=button], " +
    ".w-slider-arrow-left, .w-slider-arrow-right, .w-slider-dot, .w-nav-button")].filter(visible);
  const btns = btnAll.filter((e) => !btnAll.some((o) => o !== e && o.contains(e)));
  const controls = btns.filter((e) => !norm(e.innerText)).length;
  return {
    box: { x: rr.left, y: docTop, w: rr.width, h: rr.height },
    selector: sel || `auto #${autoIndex}`, tag: root.tagName.toLowerCase(), cls: String(root.className || "").slice(0, 80),
    images: imgs.filter((e) => e.tagName !== "PICTURE" || !e.querySelector("img")).length + bgs.length,
    buttons: btns.length, controls, texts: out, placeholders, extras,
  };
}
