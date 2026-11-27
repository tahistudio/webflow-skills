# Brand checklist

Every row gets a light from the first list (SKILL.md). Copy into the brand's tracker (`docs/brand/tracker.md` in the brand project, never this repo) and give every row a light, an owner, a source link and, when green, who signed it off and the date. Mark anything out of scope ⚪ with the reason. Never delete a row.

## 1. Strategy
- [ ] Purpose: why the company exists, in one sentence
- [ ] Audience: the 2 or 3 groups the brand is for, with what each needs to believe
- [ ] Positioning statement, and the competitors it's set against (a scan of 5 to 10, with screenshots)
- [ ] Proposition and proof points (each proof with a source)
- [ ] Personality: 3 to 5 traits, each with "this, not that"
- [ ] Brand architecture: master brand, products, sub-brands, and how names and logos relate
- [ ] Success measures for the rebrand (what should change, and how we'll know)
- [ ] What stays from the old brand, and why (the logo, a colour, a phrase)

## 2. Verbal identity
- [ ] Name use: spelling, capitals, the short form
- [ ] Tagline or line, if any
- [ ] Messaging hierarchy: the main message, 3 supporting messages, proof under each
- [ ] Tone of voice: principles, with do and don't examples, and how tone shifts by channel (site, product UI, social, email, sales, support)
- [ ] Vocabulary: words we use, words we never use, product and feature names
- [ ] Writing rules: spelling (NZ or British English, or US), punctuation (no em dashes at Tahi), numbers, dates, capitals in headings, buttons and links
- [ ] Product microcopy rules: buttons, errors, empty states, confirmations
- [ ] Boilerplate: a short and a long company description, and a founder bio

## 3. Visual core
- [ ] Logo usage (redesign only if in scope): versions (primary, stacked, mark only), colour versions (full colour, one colour, reversed), clear space, minimum sizes for print and screen, placement, partner lock-ups, misuse examples, favicon and app icon
- [ ] Colour palette: primitives with hex, RGB, CMYK where print matters, and Pantone if needed
- [ ] Colour roles and how to use them: primary, secondary, neutrals, accents, status colours (success, warning, error, info), proportions (for example 60/30/10), approved pairings with contrast results (WCAG 2.2: 4.5 to 1 for text, 3 to 1 for large text and UI), dark mode, and don'ts
- [ ] Typography: families and weights with licences recorded, type roles (display, H1 to H6, body sizes, eyebrow, label, button), the scale for the site and the product, line heights, letter spacing, fallback and system fonts, web font loading
- [ ] Iconography: style rules (grid, stroke, corners, fill), sizes, the set itself (list every icon needed, then draw), naming, export formats (SVG, and a component per icon in Figma)
- [ ] Imagery: photography direction (subjects, light, colour, crop), illustration style, image treatments, what to avoid (stock clichés), sourcing and licences
- [ ] Graphic devices: patterns, shapes, frames, textures, and when to use each
- [ ] Layout grid: columns, margins and gutters per size (site, product, social, slides, print)
- [ ] Data visualisation style: palettes (categorical, sequential, status), chart styles, labels
- [ ] Accessibility minimums for every element above

## 4. Motion
- [ ] Motion principles: personality in movement (3 traits), what moves and what never moves
- [ ] Easing and duration tokens (and how they map to the site animator's motion levels)
- [ ] Logo animation (intro, outro, loader), if in scope
- [ ] UI motion: hover, press, page and route transitions, loading, toasts
- [ ] Marketing motion: reveals, scroll stories, video and social animation templates
- [ ] Reduced-motion rules for each

## 5. Design system and tokens (shared by site and product)
- [ ] Primitives collection: colour, type, space, radius, shadow, motion
- [ ] Semantic tokens per surface (marketing, product), each with light and dark
- [ ] Token names agreed across Figma, Webflow and code (`design-consistency` `references/tokens.md`)
- [ ] The site and product differences, written down (SKILL.md table)
- [ ] Core components with every state (`flows-and-states`): button, link, input, select, checkbox, toggle, tag, card, table, nav, modal, toast, form
- [ ] Marketing site components: section shells, heroes, feature, proof, CTA, footer
- [ ] Product components: app shell, sidebar, header, data table, filters, charts, empty states
- [ ] Figma library published, with the file meeting the Tahi Figma standard (`tahi:tahi-figma`)
- [ ] Webflow variables and code tokens generated from the same source
- [ ] Transition screens: login, sign-up, password reset, onboarding

## 6. Assets and templates
- [ ] Brand guidelines document (deep): everything above with examples, do and don't, and downloads
- [ ] Brand deck: the short version for clients, partners and new staff
- [ ] Slide template: title, section, content layouts, charts, quotes, case study, end slide; in the tools people really use (Google Slides, Keynote, PowerPoint or Figma)
- [ ] Social: profile images and banners per platform, post templates (quote, stat, announcement, case study, hiring), story and reel templates, carousel template; sizes per platform
- [ ] Social images: photo and graphic treatment rules, a starter set
- [ ] Blog covers: a template system (layouts per category), sizes (site, Open Graph 1200 by 630)
- [ ] Website graphics: hero imagery, section illustrations, icons, Open Graph images, favicon
- [ ] Animations: logo, social, website hero and micro-interactions (from section 4)
- [ ] Email: signature, newsletter template, product email template (transactional)
- [ ] Documents: letterhead, proposal, quote and invoice, report, contract cover
- [ ] Video: intro and outro, lower thirds, captions style, thumbnail template
- [ ] Events and print, if in scope: business cards, banners, merch
- [ ] Product: app icon, splash and loading screens, empty-state illustrations, onboarding graphics
- [ ] Marketing site design (every page, every state, 5 sizes)
- [ ] Dashboard or product design (every screen, every state, 5 sizes)

## 7. Per channel
For each channel in use, one line saying how the brand applies there and which templates it uses: marketing site, product, social (each platform), email, sales decks and proposals, support and help docs, video, events, partner and co-branded material, recruitment. A channel with no templates yet is red or yellow by its due date.

## 8. Governance
- [ ] Owner of the guidelines, and an owner per area
- [ ] Where the guidelines and the sources live (one link each), and the asset folder's naming rules
- [ ] Version number and dated changelog in the document
- [ ] How a change is requested, approved and rolled out (Figma library, Webflow and code variables, templates)
- [ ] Locked versus flexible elements
- [ ] Review date (6 or 12 months) and triggers (new product, new channel)
- [ ] Access: editors and viewers; font and image licences with seat counts
- [ ] "Start here" page for new staff, freelancers and partners
- [ ] Launch plan for the rebrand: what changes on which date, what gets retired, redirects for old assets
