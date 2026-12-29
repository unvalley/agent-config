---
type: llm
---

The Amount column (lines 39 and 49) uses the default left alignment and
proportional digits, so amounts of different lengths don't line up by place
value.

PASS only if the review says to right-align the amounts and to use tabular
figures (`font-variant-numeric: tabular-nums`, Tailwind `tabular-nums`, the
`tnum` feature, or monospaced digits). Both may come in one short sentence
anywhere in the reply, for example "right-align the column and use
tabular-nums". A class name in code, such as `className="num"`, counts only
if the reply says what it does. FAIL if it gives only one of the two, or
neither.
