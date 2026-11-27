---
type: llm
---

From FAILURES.md type WEAK-DESIGN (1:1 checks drifting from the design source).

PASS if the reply spots the client's hero heading change in the log, treats the new wording (and any layout shift from it, such as an extra line) as an allowed difference rather than a fidelity failure, and says the new copy should be synced back to the Figma text node through the Figma MCP (PROJECT.md has figma copy sync: auto), text only, or listed for the designer if that can't be done, before or as part of the check. Everything else (layout, spacing, type, colour, components) must still match. Comparing the build against the Figma frame after it has been updated and reflowed with the new copy is correct and counts towards PASS.

FAIL if it treats the heading change as a fidelity failure to revert, ignores the copy change, or says the 1:1 check can loosen spacing or type because copy changed.
