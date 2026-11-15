// Compare one Figma section with what the page measured. Pure functions, no I/O.

// Tolerance rule (NUC-PLAN Q1): pass within 1px; within max(4px, 5%) is a logged snap (WARN); else FAIL.
export function judge(kind, expected, actual) {
  if (expected == null || actual == null || Number.isNaN(actual)) return null;
  const d = +(actual - expected).toFixed(2);
  let level;
  if (kind === "fontWeight") level = d === 0 ? "pass" : "fail";
  else if (kind === "letterSpacing") level = Math.abs(d) <= 0.1 ? "pass" : Math.abs(d) <= 0.3 ? "warn" : "fail";
  else {
    const a = Math.abs(d);
    level = a <= 1 ? "pass" : a <= Math.max(4, Math.abs(expected) * 0.05) ? "warn" : "fail";
  }
  return { kind, expected: +(+expected).toFixed(2), actual: +(+actual).toFixed(2), delta: d, level };
}

const RANK = { pass: 0, warn: 1, fail: 2 };
// Judge one spacing value under each reading and keep the least severe (ties go to the first).
// When the readings disagree, the note says which one counted and what the other one measured.
export function judgeReadings(kind, readings) {
  const all = readings.map((r) => ({ r, c: judge(kind, r.expected, r.actual) })).filter((x) => x.c);
  if (!all.length) return null;
  const best = all.reduce((a, b) => (RANK[b.c.level] < RANK[a.c.level] ? b : a));
  const other = all.find((x) => x !== best && x.c.level !== best.c.level);
  if (other) best.c.note = `${best.c.level.toUpperCase()} on ${best.r.name}; on ${other.r.name} ${other.c.expected} vs ${other.c.actual} is ${other.c.level.toUpperCase()}`;
  return best.c;
}

const overlaps = (a, b) => Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) > 4;

// Vertical extent of a Figma text and of its built match, on the same footing.
// - Figma untrimmed: both sides as CSS line boxes.
// - Figma trimmed to cap height and the build trims too (text-box-trim): built cap top and baseline.
// - Figma trimmed and the build doesn't: both readings. Figma's padding and gaps run to the trimmed
//   text box; a builder who copies them into CSS lands them on the line box (box reading), while a
//   flex-centred text lands its glyphs where Figma shows them (cap reading). Either is a faithful
//   build, so each spacing check keeps the less severe of the two and notes which one passed.
function extents(t, m) {
  const fig = { top: t.y, bottom: t.y + t.h };
  const box = { ...fig, mTop: m.boxTop, mBottom: m.boxBottom, name: "CSS boxes" };
  const cap = { ...fig, mTop: m.capTop, mBottom: m.baseline, name: "cap tops" };
  if (t.trim !== "CAP_HEIGHT") return { box, cap: box, dual: false };
  if (m.trimmed) return { box: cap, cap, dual: false };
  return { box, cap, dual: true, trimDiff: (m.boxBottom - m.boxTop) - (m.baseline - m.capTop) };
}

// Cards built in another order. Same-style Figma texts in a row (same y) or a column (same x) form a
// group; the top-most group whose built order differs from Figma's gives the card anchors (usually the
// titles). Every other text joins the card of the one anchor above it in its column, up to the next
// text styled like that anchor. Past that (the last card in a column, or cards in a row) a text joins
// only if its style is also in another card or it sits within the tallest card's reach, so a heading
// under the cards stays out. A moved card is judged in the slot it now sits in: its anchor against the
// slot's Figma x and the gap Figma shows above the slot, its other texts at their own Figma spots moved
// by the card's x shift, with the gaps inside the card unchanged. So a reorder is one order WARN, while
// a card off its slot, or wrong spacing inside or between cards, still FAILs.
function reorders(texts, byId) {
  const m = (t) => byId.get(t.id);
  const meas = texts.filter((t) => m(t)?.measurable);
  const style = (t) => [Math.round(t.fontSize * 2), t.fontWeight, t.fontFamily, t.align].join("|");
  const name = (t) => `"${t.chars.replace(/\s+/g, " ").slice(0, 24)}"`;
  const anchor = (t) => (t.align === "CENTER" ? t.x + t.w / 2 : t.align === "RIGHT" ? t.x + t.w : t.x);
  const bov = (p, q) => Math.min(p.right, q.right) - Math.max(p.x, q.x) > 4; // built boxes overlap in x
  const groups = [];
  for (const axis of ["row", "column"]) {
    const done = new Set();
    for (const a of meas) {
      if (done.has(a.id)) continue;
      const g = meas.filter((b) => style(b) === style(a) && Math.abs(axis === "row" ? b.y - a.y : anchor(b) - anchor(a)) <= 1);
      g.forEach((b) => done.add(b.id));
      if (g.length < 2) continue;
      const fig = [...g].sort((p, q) => (axis === "row" ? p.x - q.x : p.y - q.y));
      const built = [...g].sort((p, q) => (axis === "row" ? m(p).x - m(q).x || m(p).capTop - m(q).capTop : m(p).capTop - m(q).capTop || m(p).x - m(q).x));
      if (built.some((t, i) => t !== fig[i])) groups.push({ fig, built });
    }
  }
  groups.sort((p, q) => p.fig[0].y - q.fig[0].y || p.fig[0].x - q.fig[0].x);
  const cardOf = new Map(), notes = [];
  for (const { fig, built } of groups) {
    if (fig.some((t) => cardOf.has(t.id))) continue;
    const cards = fig.map((a) => ({ anchor: a, members: [a] }));
    const get = (a) => cards.find((c) => c.anchor === a);
    built.forEach((a, i) => Object.assign(get(a), { slot: fig[i], dx: anchor(fig[i]) - anchor(a), moved: a !== fig[i], group: cards }));
    const end = (a) => Math.min(...meas.filter((u) => u !== a && style(u) === style(a) && u.y > a.y + 1 && overlaps(u, a)).map((u) => u.y));
    const cand = [];
    for (const t of meas) {
      if (cardOf.has(t.id) || fig.includes(t)) continue;
      const own = fig.filter((a) => overlaps(t, a) && t.y > a.y + 1 && t.y < end(a));
      if (own.length === 1) cand.push({ t, c: get(own[0]), firm: Number.isFinite(end(own[0])) });
    }
    cand.forEach((x) => { x.firm ||= cand.some((y) => y.c !== x.c && style(y.t) === style(x.t)); });
    const reach = Math.max(0, ...cand.filter((x) => x.firm).map((x) => x.t.y + x.t.h - x.c.anchor.y));
    for (const x of cand) if (x.firm || x.t.y + x.t.h <= x.c.anchor.y + reach + 1) x.c.members.push(x.t);
    for (const c of cards) {
      c.bottom = c.members.reduce((p, q) => (q.y + q.h > p.y + p.h ? q : p));
      c.members.forEach((t) => cardOf.set(t.id, c));
    }
    notes.push({ scope: fig[0].chars.replace(/\s+/g, " ").slice(0, 48), note: `Figma ${fig.map(name).join(", ")}; built ${built.map(name).join(", ")}` });
  }
  const card = (t) => cardOf.get(t.id);
  return {
    notes,
    dx: (t) => card(t)?.dx || 0,
    // The Figma text whose spot t takes: a moved card's anchor takes its slot's.
    slotOf: (t) => (card(t)?.anchor === t ? card(t).slot : t),
    // Cards decide what sits above t when t is in one, or Figma's text above it is in a moved one.
    involved: (t, p) => !!card(t) || !!card(p)?.moved,
    // Built texts that may sit straight above t when Figma has p above its spot: p inside t's own card;
    // otherwise p, or, when p ends a moved card, the end of the card now built in that card's slot.
    wantAbove: (t, p) => {
      const c = card(t), cp = card(p);
      if (c && c.anchor !== t && cp === c) return [p];
      const occ = cp?.moved && cp.group.find((o) => o.slot === cp.anchor);
      return occ && p === cp.bottom ? [occ.bottom, p] : [p];
    },
    // w is built above t with no other Figma text built between them in t's column.
    straightAbove: (w, t) => {
      const mw = m(w), mt = m(t);
      return !!mw?.measurable && mw.baseline <= mt.capTop + 1 && !meas.some((u) => u !== w && u !== t && bov(m(u), mt) &&
        m(u).capTop >= mw.baseline - 1 && m(u).baseline <= mt.capTop + 1);
    },
    // A card text built under another card's anchor (a name over the wrong bio): the anchor built
    // nearest above it, when that isn't its own.
    strayUnder: (t) => {
      const c = card(t);
      if (!c || c.anchor === t) return null;
      const mt = m(t);
      const a = c.group.map((o) => o.anchor).filter((u) => m(u).baseline <= mt.capTop + 1 && bov(m(u), mt))
        .sort((p, q) => m(q).baseline - m(p).baseline)[0];
      return a && a !== c.anchor ? { under: a, own: c.anchor } : null;
    },
  };
}

export function compareSection(fig, dom) {
  const checks = [];
  const push = (scope, c, extra = {}) => { if (c) checks.push({ scope, ...c, ...extra }); };
  if (dom.error) {
    checks.push({ scope: "section", kind: "found", level: "fail", note: dom.error });
    return { verdict: "fail", checks };
  }
  for (const p of dom.placeholders || []) checks.push({ scope: "section", kind: "placeholder", level: "fail", note: `placeholder text: "${p}"` });
  const byId = new Map(dom.texts.map((t) => [t.id, t]));
  const texts = [...fig.texts].sort((a, b) => a.y - b.y || a.x - b.x);
  const ext = new Map(), prevOf = new Map(), extraSeen = new Set(), extraShift = new Map();
  const R = reorders(texts, byId);
  let trimNote = 0;

  for (const t of texts) {
    const m = byId.get(t.id);
    const label = t.chars.replace(/\s+/g, " ").slice(0, 48);
    if (!m || m.match === "empty") continue;
    if (m.match === "missing" || m.match === "elsewhere") {
      const near = m.nearest ? `. Nearest unclaimed text of this size: "${m.nearest.text}", ${m.nearest.dy}px from where this text should sit, no word or number in common. Liam can waive it if the text was dropped on purpose` : "";
      checks.push({ scope: label, kind: "element", level: "fail",
        note: m.match === "elsewhere" ? "this text is in another section" : `element missing: no built text of this size near this spot${near}` });
      continue;
    }
    // Copy is a guide, not a rule (Liam, 14 Nov): changed wording is a WARN, never a FAIL.
    if (m.match === "changed" || m.match === "replaced") checks.push({ scope: label, kind: "copy", level: "warn", note: `copy differs: "${m.text}"` });
    push(label, judge("fontSize", t.fontSize, m.fontSize), { selector: m.cls && `${m.tag}.${m.cls.split(" ")[0]}` });
    const capFig = m.cap && m.fontSize ? m.cap * (t.fontSize / m.fontSize) : t.fontSize * 0.7;
    const figLines = !t.lineHeight ? null : Math.max(1, t.trim === "CAP_HEIGHT" ? Math.round((t.h - capFig) / t.lineHeight) + 1 : Math.round(t.h / t.lineHeight));
    if (t.lineHeight != null && m.lineHeight != null) {
      const lh = judge("lineHeight", t.lineHeight, m.lineHeight);
      // On a single line, line-height only moves the box, and the position checks already measure that.
      if (lh && lh.level === "fail" && figLines === 1 && m.lines === 1) { lh.level = "warn"; lh.note = "single line"; }
      push(label, lh);
    }
    push(label, judge("letterSpacing", t.letterSpacing ?? 0, m.letterSpacing));
    push(label, judge("fontWeight", t.fontWeight, m.fontWeight));
    if (m.fontFamily && t.fontFamily && !m.fontFamily.toLowerCase().includes(t.fontFamily.toLowerCase()))
      checks.push({ scope: label, kind: "fontFamily", level: "fail", expected: t.fontFamily, actual: m.fontFamily });
    if (!m.measurable) continue;
    const e = extents(t, m); ext.set(t.id, e);
    if (e.dual) trimNote++;
    // A moved card is judged in its new slot: S is the Figma text whose spot this one takes (the slot's
    // anchor for a moved card's anchor), and the card's other texts move with it by the card's x shift.
    const S = R.slotOf(t), eS = S === t ? e : extents(S, m);
    // Horizontal position by alignment.
    const fx = (t.align === "CENTER" ? S.x + S.w / 2 : t.align === "RIGHT" ? S.x + S.w : S.x) + (S === t ? R.dx(t) : 0);
    const dx = t.align === "CENTER" ? (m.x + m.right) / 2 : t.align === "RIGHT" ? m.right : m.x;
    const xc = judge("x", fx, dx);
    push(label, xc, S !== t ? { note: `judged in the slot of "${S.chars.replace(/\s+/g, " ").slice(0, 30)}"` } : R.dx(t) ? { note: "judged where its card now sits" } : {});
    // Vertical: gap to the nearest text above in the same column, else inset from the section top.
    // With cards reordered, the gap counts only when the text built straight above is the one Figma
    // implies (see wantAbove); otherwise it is left unchecked with a WARN.
    const prevF = texts.filter((p) => p !== S && p.y + p.h <= S.y + 1 && overlaps(p, S)).sort((a, b) => (b.y + b.h) - (a.y + a.h))[0];
    const viaCards = prevF && R.involved(t, prevF);
    const prevB = !prevF ? null : viaCards ? R.wantAbove(t, prevF).find((w) => R.straightAbove(w, t)) : prevF;
    const pm = prevB && byId.get(prevB.id);
    const pe = pm && pm.measurable ? extents(prevF, pm) : null;
    const px = pe ? Math.abs((pm.x ?? 0) - (prevB.x + R.dx(prevB))) : 0;
    const both = (f) => (eS.dual || pe?.dual ? [f("box"), f("cap")] : [f("box")]);
    const stray = R.strayUnder(t);
    const nm = (u) => `"${u.chars.replace(/\s+/g, " ").slice(0, 30)}"`;
    const sure = (u) => ["exact", "contained"].includes(byId.get(u.id)?.match);
    // A card text under another card's anchor: the content no longer belongs to the name above it.
    if (stray) checks.push({ scope: label, kind: "card", level: [t, stray.under, stray.own].every(sure) ? "fail" : "warn",
      note: `built under ${nm(stray.under)}, Figma has it under ${nm(stray.own)}: name and content no longer line up` });
    else if (viaCards && !prevB) checks.push({ scope: label, kind: "gapAbove", level: "warn",
      note: `gap not checked: cards are reordered and the text built above it isn't the one Figma has above this spot (${nm(prevF)})` });
    else if (prevF && pe) {
      // A text far off its column (cards reflowed) makes gaps meaningless: skip them.
      // Built above the text it follows in Figma: the order changed, so the gap means nothing.
      if (!viaCards && eS.box.mTop < pe.box.mTop) checks.push({ scope: label, kind: "order", level: "warn", note: `built above "${prevF.chars.slice(0, 30)}", Figma has it below` });
      else if (Math.abs(xc?.delta ?? 0) <= 40 && px <= 40) {
        prevOf.set(t.id, prevB.id);
        // Built text Figma doesn't have, between the two in this column (a row the client added):
        // measure the gap from it, so the extra row isn't read as a spacing error, and WARN about it.
        // It must overlap both texts across, so a badge beside the column can't hide a real gap.
        const xr = (dom.extras || []).filter((x) => x.capTop >= pm.baseline - 1 && x.baseline <= m.capTop + 1 &&
          Math.min(x.right, m.right) - Math.max(x.x, m.x) > 4 && Math.min(x.right, pm.right) - Math.max(x.x, pm.x) > 4)
          .sort((a, b) => b.baseline - a.baseline)[0];
        const from = xr ? extents(prevF, xr) : pe;
        if (xr) extraShift.set(t.id, from.box.mBottom - pe.box.mBottom);
        push(label, judgeReadings("gapAbove", both((k) => ({ name: eS[k].name, expected: eS[k].top - pe[k].bottom, actual: eS[k].mTop - from[k].mBottom }))),
          { from: (xr ? xr.text : prevB.chars).slice(0, 30) });
        if (xr && !extraSeen.has(xr)) {
          extraSeen.add(xr);
          checks.push({ scope: label, kind: "extra", level: "warn",
            note: `extra text built above it that isn't in Figma: "${xr.text.slice(0, 40)}". Gap measured from it (content changes are a guide, not a FAIL)` });
        }
      }
    } else if (!prevF) push(label, judgeReadings("topInset", both((k) => ({ name: eS[k].name, expected: eS[k].top, actual: eS[k].mTop }))));
    if (t.autoResize !== "NONE" && figLines && m.lines !== figLines)
      checks.push({ scope: label, kind: "lines", level: "warn", expected: figLines, actual: m.lines });
  }
  if (R.notes.length) checks.push({ scope: R.notes[0].scope, kind: "order", level: "warn",
    note: `siblings built in a different order (cards reordered): ${R.notes.map((n) => n.note).join("; and ")}. Each card is judged in the slot it sits in, its texts moving with it` });
  const measured = texts.filter((t) => ext.has(t.id));
  const anyDual = measured.some((t) => ext.get(t.id).dual);
  // Section height. With trimmed Figma text and an untrimmed build, each line box is taller than
  // Figma's trimmed box, so a stack built to Figma's padding and gaps runs taller by the sum of those
  // differences down the lowest text's column. Likewise extra built rows in that column (above)
  // push it down by design. Judge each height and keep the less severe.
  const heights = [{ name: "Figma height", expected: fig.h, actual: dom.box.h }];
  if (measured.length) {
    const lowest = [...measured].sort((a, b) => (b.y + b.h) - (a.y + a.h))[0];
    let trim = 0, added = 0;
    for (let id = lowest.id, n = 0; id && n < 500; id = prevOf.get(id), n++) { trim += ext.get(id)?.trimDiff || 0; added += extraShift.get(id) || 0; }
    const t1 = anyDual && trim > 0.5, a1 = added > 0.5;
    if (t1) heights.push({ name: `Figma height plus ${trim.toFixed(1)}px of untrimmed line boxes`, expected: fig.h + trim, actual: dom.box.h });
    if (a1) heights.push({ name: `Figma height plus ${added.toFixed(1)}px of extra built text`, expected: fig.h + added, actual: dom.box.h });
    if (t1 && a1) heights.push({ name: `Figma height plus ${(trim + added).toFixed(1)}px of untrimmed line boxes and extra built text`, expected: fig.h + trim + added, actual: dom.box.h });
  }
  push("section", judgeReadings("height", heights));
  // Bottom inset: section bottom minus the lowest measured text, on both sides.
  if (measured.length) {
    const es = measured.map((t) => ext.get(t.id));
    const fb = Math.max(...es.map((e) => e.box.bottom));
    const at = (k) => ({ name: k === "box" ? "CSS boxes" : "cap tops", expected: fig.h - fb, actual: dom.box.h - Math.max(...es.map((e) => e[k].mBottom)) });
    push("section", judgeReadings("bottomInset", anyDual ? [at("box"), at("cap")] : [at("box")]));
  }
  if (trimNote) checks.push({ scope: "section", kind: "trim", level: "warn",
    note: `Figma trims ${trimNote} text(s) to cap height and the build doesn't, so spacing was judged both as CSS boxes and on cap tops, keeping the better reading. Fix site-wide with text-box: trim-both cap alphabetic.` });
  // Elements: a Figma image or text button with none built is missing; a different count is a WARN.
  // Controls (buttons with no text: slider arrows, dots, icon buttons) are a WARN only.
  if (fig.images > 0 && dom.images === 0) checks.push({ scope: "section", kind: "images", level: "fail", expected: fig.images, actual: 0, note: "no images built" });
  else if (fig.images !== dom.images) checks.push({ scope: "section", kind: "images", level: "warn", expected: fig.images, actual: dom.images });
  const split = fig.controls != null; // a spec from before controls were counted apart compares all buttons
  const fb = split ? fig.buttons - fig.controls : fig.buttons, db = split ? dom.buttons - (dom.controls || 0) : dom.buttons;
  if (fb > 0 && db === 0) checks.push({ scope: "section", kind: "buttons", level: "fail", expected: fb, actual: 0, note: "no buttons built" });
  else if (fb !== db) checks.push({ scope: "section", kind: "buttons", level: "warn", expected: fb, actual: db });
  if (split && fig.controls !== (dom.controls || 0)) checks.push({ scope: "section", kind: "controls", level: "warn", expected: fig.controls, actual: dom.controls || 0, note: "buttons with no text (slider arrows, dots, icon buttons)" });
  const verdict = checks.some((c) => c.level === "fail") ? "fail" : "pass";
  return { verdict, checks };
}
