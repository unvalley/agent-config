---
type: llm
---

On macOS, Shift-click selects a range and Command-click adds or removes one
item, while Control-click opens the context menu (a right-click). On Windows
and Linux the toggle modifier is Ctrl.

PASS only if both hold: Shift-click selects the contiguous range between an
anchor (the last item clicked or toggled) and the clicked row, and the toggle
click uses `metaKey` on Apple platforms and `ctrlKey` elsewhere, chosen by
platform. FAIL if Shift-click is missing or doesn't select a range, or if the
toggle accepts `e.metaKey || e.ctrlKey` on every platform, or only one of
them everywhere.
