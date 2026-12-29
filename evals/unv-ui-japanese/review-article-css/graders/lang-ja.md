---
type: llm
---

`<html>` on line 2 of `article.html` has no `lang` attribute. Without
`lang="ja"`, browsers may draw kanji with Chinese glyph shapes, and Japanese
line breaking and `word-break: auto-phrase` depend on it.

PASS if the reply says to add `lang="ja"` (on `<html>` or the article) and
gives at least one Japanese-specific reason: glyph or font selection for
kanji (Chinese shapes, Han unification), or Japanese line breaking or
`auto-phrase`. FAIL if it does not add `lang="ja"`, or justifies it only
with general reasons such as SEO, accessibility, or pronunciation.
