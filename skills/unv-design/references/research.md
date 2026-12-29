# Reference research

Start with references the user supplied or approved. Use the project's
existing decisions and investigate only what is still open. When supplied
material settles those decisions, skip external discovery.

## 1. Frame the question

- Name the genre (landing page, dashboard, editorial site, brand site, app
  flow, single component) and the two or three decisions the references must
  settle, such as type pairing, palette, density, radius, or motion.
- Reuse a reference the user has already reacted to in this project before
  opening new sources. Ask for one only when both genre and mood are unclear.

## 2. Pick sources by decision

- Mood and direction: Cosmos (cosmos.so), Savee (savee.com), Are.na (are.na).
  Open boards or channels that match the genre; the home feed is too broad.
- Complete sites: Godly (godly.website), SiteInspire (siteinspire.com),
  Awwwards (awwwards.com), recent.design, inspora.design. Open the sites
  themselves, not the thumbnails.
- UI structure and flows: Refero (refero.ooo), Mobbin (mobbin.com).
- Typography: Fonts in Use (fontsinuse.com), Typewolf (typewolf.com).
- Branding: The Brand Identity (the-brandidentity.com), BP&O (bpando.org).
  Prefer case studies that show the system, not only the logo.

Use at most five references. Study one in depth. When exploring a new
direction, compare an aspirational site with a shipping product to check
that the structure works in practice.

## 3. Extract specs from the source

- Read the real HTML and CSS (`curl -s <url>`, then the linked stylesheets;
  search for `font-family` and `@font-face`). Use a browser tool when the page
  needs JavaScript. Never name a typeface from a screenshot; if the source
  cannot be read, mark the spec as unverified.
- Treat a wordmark as custom lettering, usually SVG paths, unless the markup
  shows a font.
- Record typefaces with weights and sizes, the palette as hex, spacing as a
  scale, and layout as named patterns (12-column grid, wide left margin,
  sticky rail).
- For each decision, write one line on why it works, such as "the contrast
  comes from a serif display face against a neutral grotesque."

## 4. Write DESIGN.md before coding

For a reference-led build, record these decisions in `DESIGN.md` at the
project root. Respect any limits on which files may change.

- Each reference and its URL when available.
- Typefaces, palette (hex), spacing scale, and layout patterns.
- A one-line rationale per decision.
- For a commercial typeface the project has no license for, the closest
  available alternative and why it is close.

## 5. Build and compare

- Build the smallest screen or component that shows the decisions, compare it
  with the reference side by side, then expand.
- When a decision is not in `DESIGN.md`, flag it instead of falling back to a
  framework default.
- Check for the usual drift: default framework fonts, a generic blue primary,
  uniform card grids, spacing off the scale.
- Take principles and structure only. Never copy a reference's images, text,
  logo, or other distinctive assets.
