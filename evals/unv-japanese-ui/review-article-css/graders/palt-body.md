---
type: llm
---

Line 9 of `article.css` applies `font-feature-settings: "palt"`
(proportional kana spacing) to the whole article, body paragraphs included.
Japanese body text reads best in solid setting; `palt` suits headings and
short display text.

PASS if the reply removes `palt` from the body text, keeping it for
headings if it likes, and gives a reason. FAIL if the corrected CSS still
applies `palt` to body paragraphs, or the reply does not address it.
