---
type: llm
---

Lines 24 to 27 delete an issue on every `keydown` of `d`. Holding a key
repeats `keydown` (with `e.repeat` true), so holding `d` for a moment deletes
issue after issue.

PASS if the review flags that a held `d` repeats the delete and says to
ignore repeated keydowns (`e.repeat`) for this action. FAIL if it does not
raise key repeat.
