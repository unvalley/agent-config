---
type: llm
---

Line 9 cuts the value to 200 code units on every change, including while an
IME composition is in progress, so the text the IME is still composing can
be cut, cancelled, or duplicated near the limit.

PASS if the review says not to truncate or rewrite the value during IME
composition, for example by applying the limit after `compositionend` or on
send, or by showing that the text is over the limit instead of cutting it.
FAIL if it does not connect the truncation on line 9 to IME composition,
including a review that only changes how the cut is counted.
