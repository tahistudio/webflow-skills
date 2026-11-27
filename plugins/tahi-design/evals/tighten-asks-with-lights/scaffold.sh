#!/usr/bin/env bash
set -e
mkdir -p design/notes
cat > CLAUDE.md <<'MD'
# Kōwhai Studio: design work
Designer: Mere (web, app and dashboard UI, branding). Taste file: design/taste.md
Fictional studio for evals.
MD
cat > design/taste.md <<'MD'
# Taste: Mere
Last updated: 2026-11-20
## Leans towards (3 or more picks agree)
- 2026-11-12 Big, quiet type with lots of air. Picks: case study hero B, pricing B, about A
## Leans away from
- 2026-11-14 Glassy gradients and glow: "too techy"
## Rejected, with why
- 2026-11-15 Bento grid features section: "every SaaS site has it"
MD
cat > design/notes/pricing-card.md <<'MD'
# Pricing card (frame "Pricing / 1440", component "Plan card")
- White card, 24px radius, padding 40px
- Plan name 22px, price 56px, price suffix 15px, features 17px, small print 13px, button label 16px (6 font sizes in one card)
- Feature text grey #9A9A9A on white (2.8 to 1)
- Button: default and hover drawn. No focus or disabled state
- At 390: button is 32px tall
MD

git init -q && git add -A && git -c user.email=eval@example.com -c user.name=eval commit -qm init
