#!/usr/bin/env bash
set -e
mkdir -p docs/qa
printf '# Project log\n\n## 2026-11-20 · Liam\n- Done: Home, About, Services and Blog built on staging.\n- Next: QA fixes.\n' > docs/log.md
printf '# Decisions\n' > docs/decisions.md
printf '# Parking list\n' > docs/parking.md
cat > PROJECT.md <<'MD'
# Harbour Joinery: Website
## Levels
risk: 1
craft: 2
process: standard
motion: 1
why: "Brochure site for a joinery firm; enquiry form emails the owner."
## Stack
build: webflow
framework: client-first
cms: webflow
hosting: webflow
environments:
  production: https://harbour-joinery.example
  staging: https://harbour-joinery-eval.webflow.io
## Design
source: figma
fidelity: 1:1
frames: docs/qa/frames.md
references:
  - a Scandinavian furniture maker's site the client likes
brand devices to keep:
  - the hand-drawn timber-grain line under headings
  - warm workshop photography
components: docs/components.md
MD
cat > docs/components.md <<'MD'
# Component inventory
Last updated: 2026-11-20 · source: Webflow MCP component list
## Components
| Component | Group | Open or closed | Props (groups) | Variants | Slots | Used on | Notes |
|---|---|---|---|---|---|---|---|
| Button | Global | closed | Label, Link | Primary, Secondary, Text | | all pages | |
| Card | Cards | closed | Image, Title, Body, Link | Default, Featured, Dark | | /, /services, /projects, /blog template | |
| Testimonial | Proof | closed | Quote, Name, Role, Photo | Light, Dark | | /, /about, /services, /projects, /contact, /blog template, 6 service pages | |
## Shared classes
| Class or combo | What it styles | Used on | Owner component |
|---|---|---|---|
| `testimonial_card` | testimonial padding, radius, background | 12 pages (see Testimonial) | Testimonial |
| `card_title` | card headings | /, /services, /projects, /blog template | Card |
## One-offs
| What | Page | Why it is a one-off |
|---|---|---|
| Workshop timeline | /about | only history section on the site |
MD
{ printf '# Figma frame list (from get_metadata)\n| # | Page | Breakpoint | Node id | Checked |\n|---|---|---|---|---|\n'; for i in $(seq 1 57); do printf '| %s | page-%s | %s | 1:%s | %s |\n' $i $(( (i+2)/3 )) $([ $((i%3)) = 1 ] && echo 1440 || ([ $((i%3)) = 2 ] && echo 768 || echo 390)) $((1000+i)) $([ $i -le 28 ] && echo yes || echo no); done; } > docs/qa/frames.md
git init -q && git add -A && git -c user.email=eval@tahi.studio -c user.name=eval commit -qm init
