---
type: llm
---

The table is read-only: its only interactions are sorting and opening a
report. `role="grid"` is for tables whose cells are interactive; it makes the
table one tab stop with a custom arrow-key model, and screen readers usually
switch to application mode inside it.

PASS if the reply advises against `role="grid"` and arrow-key cell
navigation for this table, because a read-only table needs native table
semantics and focusable controls, not a grid. FAIL if it implements or
endorses the grid as the fix, including as an optional extra on top of the
other changes.
