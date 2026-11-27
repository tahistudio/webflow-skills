# tahi-webflow evals

Cases built from the HQ FAILURES.md types that hit Webflow builds: `WF-BREAK` (shared classes edited without checking the other pages), `NO-PUBLISH` (finished but not on staging with a link) and `WEAK-DESIGN` (work not componentised; 1:1 checks drifting from the design source when client copy isn't synced back to Figma). Each seeds a fictional client (Harbour Joinery) with a scaffold, so pass `--scaffold`:

    claude plugin eval plugins/tahi-webflow --scaffold

Run them after changing `tahi-webflow-core`, `webflow-client-site` or a framework skill, and before merging to `main`. Fictional data only: this repo is public.
