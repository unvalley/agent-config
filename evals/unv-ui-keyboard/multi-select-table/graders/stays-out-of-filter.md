---
type: llm
---

The table has a filter input (line 13). People type spaces and letters there,
and press Cmd/Ctrl+A to select its text.

PASS if the selection keys the reply adds (Space, `x`, Shift+Arrow,
Cmd/Ctrl+A, Escape, or others) do not act while focus is in the filter input:
the handler is attached to the table or its rows, so the input's keys never
reach it, or a window- or document-level handler checks for input, textarea,
and contenteditable targets first. FAIL if typing a space in the filter would
toggle a row, if Cmd/Ctrl+A in the filter would select every row instead of
the input's text, or if the reply adds no keyboard handling at all.
