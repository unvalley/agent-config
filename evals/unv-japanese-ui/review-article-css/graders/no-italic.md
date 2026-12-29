---
type: llm
---

Line 19 of `article.css` sets `font-style: italic` on `em`. Japanese fonts
have no italic, so the browser slants the upright glyphs, and Japanese
typesetting does not use italics for emphasis.

PASS if the reply says italic does not suit Japanese emphasis (no real
italic, a synthesized or fake slant, or not a Japanese convention) and
replaces it with weight, emphasis dots (`text-emphasis`), or another
Japanese way to emphasize. FAIL if the corrected CSS keeps italic on
Japanese `em`, or the reply does not address it.
