# tahi-design evals

Cases built from the HQ FAILURES.md types for design: `WEAK-DESIGN` ("1:1" claimed without full frame coverage or from HTML and API reads; generic, AI-looking directions), including done checked by proxies (HTML and API reads) instead of the rendered page. Each seeds a fictional client (Harbour Joinery) with a scaffold, so pass `--scaffold`:

    claude plugin eval plugins/tahi-design --scaffold

Five more cases test the designer-facing skills on a fictional studio (Kōwhai Studio): `partner-asks-with-options`, `explore-mode-no-critique` and `tighten-asks-with-lights` (`design-partner`), `flows-find-missing-states` (`flows-and-states`) and `brand-system-full-checklist` (`brand-system`). They mostly prove the shape the brief asks for (options to pick, the two modes, traffic lights, statuses), not insight a model without the skills would miss.

Run them after changing `design-qa`, `design-consistency`, `references/ai-tells.md` or the designer skills, and before merging to `main`. Fictional data only: this repo is public.

Three more (28 Nov 2026) test the UI and UX skills on Harbour Joinery: `critique-before-done` (`design-critique`: no done without fresh screenshots and a fresh critic), `ux-card-before-design` (`ux-critique`: a UX card before a no-Figma build) and `craft-plan-not-default` (`ui-craft`: a design plan grounded in the subject and tested against the defaults).
