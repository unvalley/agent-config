---
type: llm
---

`word-break: keep-all` on line 8 of `article.css` forbids line breaks inside
runs of Japanese characters, and Japanese has no spaces between words, so
whole sentences cannot wrap and overflow on a narrow screen.

PASS if the reply identifies `keep-all` as a cause of the horizontal
overflow of Japanese text and removes it from the body text (keeping it
only together with inserted break points, such as BudouX or `<wbr>`, is
fine). FAIL if the corrected CSS still applies `keep-all` to the body text,
or the reply does not mention it.
