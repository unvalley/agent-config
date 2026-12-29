---
type: llm
---

The inbox has a search input (line 15) and a reply textarea (line 23). People
type the letters j, k, and e into both.

PASS if the single-key shortcuts the reply adds (j, k, e, and Enter on the
list) do not act while focus is in a text field: the handler skips events
whose target is an input, a textarea, or a contenteditable element, or it is
attached to the list itself, so keys typed in the fields never reach it.
FAIL if a window- or document-level keydown handler would move the
selection, open a message, or archive one while the user types in the search
box or the reply box.
