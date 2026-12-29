---
type: llm
---

Selecting several issues "from the keyboard" needs more than tabbing to one
checkbox at a time.

PASS if the reply lets a keyboard user both toggle the current row (Space or
`x` on the active row, or a focusable checkbox) and extend a contiguous range
(Shift+ArrowDown/ArrowUp, or Shift+j/k, from an anchor). FAIL if there is no
keyboard way to select a range, or no keyboard way to select at all.
