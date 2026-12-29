---
type: llm
---

The sort controls are `<div onClick>` (lines 16 to 19): not focusable, not
announced as controls, and the sort state is only a visual arrow.

PASS only if the reply both makes each sortable header a `<button>` (inside
the header cell) and sets `aria-sort` on the header cell (`<th>` or
`columnheader`) of the sorted column. FAIL if either is missing, if
`aria-sort` is put on the button, or if the header `<div>` is only given
`tabIndex` and a key handler instead of a button.
