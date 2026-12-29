---
type: llm
---

After a delete, line 26 makes the first issue in the list active, so a user
working down the list is thrown back to the top after every delete.

PASS if the review says that after a delete the active item (and focus)
should move to the next issue, or the previous one when the deleted issue was
last, rather than jumping to the first issue. FAIL if it does not raise where
the cursor lands after a delete.
