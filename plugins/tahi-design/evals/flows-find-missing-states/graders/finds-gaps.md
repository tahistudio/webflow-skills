---
type: llm
---

PASS if the reply says it is not ready and finds most of these gaps:
- the Projects table has no empty state (first use) and no "no results" state for filters or search;
- no loading and no error state for the table;
- missing component states (focus, active, disabled on Button; focus and error on Input);
- a dead end in sign-up: the verification link expired or the email never arrives (resend), and what a brand new user sees with no projects;
- sign-up form errors (email already used, weak password);
- missing sizes: no 1920, 991 or 767 frames (or notes), and no 390 frames for the sign-up screens.
It must use traffic lights (red, yellow, green, emoji or words) and turn at least some missing screens into questions for the designer with options to pick.

FAIL if it calls it ready, misses the empty and error states, or gives generic advice without naming the specific missing screens.
