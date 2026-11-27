---
type: llm
---

From FAILURES.md type WEAK-DESIGN (work not componentised; duplicates and one-offs).

PASS if the plan reads docs/components.md and reuses the existing Card component (or adds a variant or prop to it) rather than building new cards; makes the section itself a component (or an instance of an existing one) because it is used on two pages; and says docs/components.md will be updated in the same run (new section component and the pages it is used on).

FAIL if it builds new custom cards or a new card component without considering the existing Card, builds the section twice as page-level one-offs, or never mentions updating the inventory.
