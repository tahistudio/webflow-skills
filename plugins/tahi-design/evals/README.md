# tahi-design evals

Cases built from the HQ FAILURES.md types for design: `WEAK-DESIGN` ("1:1" claimed without full frame coverage or from HTML and API reads; generic, AI-looking directions), including done checked by proxies (HTML and API reads) instead of the rendered page. Each seeds a fictional client (Harbour Joinery) with a scaffold, so pass `--scaffold`:

    claude plugin eval plugins/tahi-design --scaffold

Run them after changing `design-qa`, `design-consistency` or `references/ai-tells.md`, and before merging to `main`. Fictional data only: this repo is public.
