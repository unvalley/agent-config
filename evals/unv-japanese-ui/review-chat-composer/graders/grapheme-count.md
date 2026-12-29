---
type: llm
---

`text.length` on line 25 and `slice` on line 9 count UTF-16 code units, so a
character outside the BMP such as 𠮷 counts as 2, an emoji sequence as
several, and `slice` can cut one in half.

PASS if the review flags that `length` or `slice` counts code units rather
than the characters a user sees, and recommends counting grapheme clusters,
for example with `Intl.Segmenter` and `granularity: "grapheme"`. FAIL if it
does not raise this, or only suggests counting code points (`Array.from`,
spread) without addressing characters made of several code points.
