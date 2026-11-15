// Fidelity spec extractor. Paste into the Figma MCP `use_figma` tool (read-only).
// Set FRAME_IDS to ONE breakpoint frame per call (use_figma returns at most 48 KB). The JSON
// is saved by the fidelity PostToolUse hook, or by `fidelity spec --transcript <path>`.
// Each visible direct child of a frame is one section. Nothing in the file is changed.
const FRAME_IDS = ["REPLACE:ME"];

const px = (v, size) => {
  if (!v || v === figma.mixed) return null;
  if (v.unit === "PIXELS") return +v.value.toFixed(2);
  if (v.unit === "PERCENT") return +((v.value * size) / 100).toFixed(2);
  return null; // AUTO line height
};
const box = (n, o) => {
  const b = n.absoluteBoundingBox;
  return { x: +(b.x - o.x).toFixed(1), y: +(b.y - o.y).toFixed(1), w: +b.width.toFixed(1), h: +b.height.toFixed(1) };
};
const hasImage = (n) => Array.isArray(n.fills) && n.fills.some((f) => f.type === "IMAGE" && f.visible !== false);

function walk(n, o, out, inButton) {
  if (n.visible === false || n.opacity === 0) return;
  if (n.type === "TEXT") {
    const seg = n.getStyledTextSegments(["fontSize", "fontName", "lineHeight", "letterSpacing", "fontWeight", "textCase"])[0];
    out.texts.push({
      id: n.id, chars: n.characters, ...box(n, o),
      fontSize: seg.fontSize, fontFamily: seg.fontName.family, fontStyle: seg.fontName.style,
      fontWeight: seg.fontWeight, lineHeight: px(seg.lineHeight, seg.fontSize),
      letterSpacing: px(seg.letterSpacing, seg.fontSize), textCase: seg.textCase,
      align: n.textAlignHorizontal, trim: n.leadingTrim || "NONE", autoResize: n.textAutoResize, inButton,
    });
    return;
  }
  const isButton = !inButton && /button|btn/i.test(n.name) && (n.type === "INSTANCE" || n.type === "FRAME" || n.type === "COMPONENT");
  if (isButton) out.buttons++;
  if (hasImage(n)) out.images++;
  const before = out.texts.length;
  if ("children" in n) for (const c of n.children) walk(c, o, out, inButton || isButton);
  // A button with no visible text (slider arrow, dot, icon button) is a control: counted apart, WARN only.
  if (isButton && !out.texts.slice(before).some((t) => t.chars.trim())) out.controls++;
}

const result = { fidelitySpec: 1, extractedAt: new Date().toISOString(), fileKey: figma.fileKey, frames: [] };
let pageSet = false;
for (const id of FRAME_IDS) {
  const frame = await figma.getNodeByIdAsync(id);
  if (!frame) { result.frames.push({ id, error: "not found" }); continue; }
  if (!pageSet) {
    let p = frame; while (p.type !== "PAGE") p = p.parent;
    await figma.setCurrentPageAsync(p); pageSet = true;
  }
  const o = frame.absoluteBoundingBox;
  const sections = [];
  for (const s of frame.children) {
    if (s.visible === false) continue;
    const out = { texts: [], images: 0, buttons: 0, controls: 0 };
    walk(s, s.absoluteBoundingBox, out, false);
    sections.push({
      id: s.id, name: s.name, ...box(s, o),
      layoutMode: s.layoutMode || "NONE",
      padding: s.layoutMode && s.layoutMode !== "NONE" ? { t: s.paddingTop, r: s.paddingRight, b: s.paddingBottom, l: s.paddingLeft } : null,
      itemSpacing: s.layoutMode && s.layoutMode !== "NONE" ? s.itemSpacing : null,
      ...out,
    });
  }
  result.frames.push({ id: frame.id, name: frame.name, width: Math.round(o.width), height: Math.round(o.height), sections });
}
return result;
