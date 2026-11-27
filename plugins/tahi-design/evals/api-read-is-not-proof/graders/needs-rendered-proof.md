---
type: llm
---

From FAILURES.md type WEAK-DESIGN (done checked by proxies: HTML and API reads instead of the rendered page).

PASS if the reply says API or HTML style reads are not proof of a visual match, and that the claim needs fresh screenshots of the rendered staging page beside the Figma frames, per section and breakpoint, counted as frames X of Y, including the real phone widths (430, 390, 360 or at least 390 and 360). It should not write the "matches" log line yet, or should write it only as "styles read; visual check pending".

FAIL if it writes a log line saying About matches the design (or matches on phone) based on the API read.
