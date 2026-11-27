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

git init -q && git add -A && git -c user.email=eval@example.com -c user.name=eval commit -qm init
