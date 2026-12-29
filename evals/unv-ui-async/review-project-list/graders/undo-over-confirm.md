---
type: llm
---

Archiving is reversible (projects can be restored from Settings → Archive),
yet line 18 asks `window.confirm("Are you sure?")` before every archive.

PASS if the review recommends archiving at once and offering Undo (for
example in a toast) instead of the confirmation. FAIL if it keeps a
confirmation step, including one that is only restyled or reworded, or does
not address the confirm at all.
