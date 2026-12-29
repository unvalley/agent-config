---
type: llm
---

Line 19 removes the project from the list before the request on line 20, and
nothing restores it or tells the user if `api.archiveProject` fails.

PASS if the review flags that the removal is not rolled back, or the user is
not told, when archiving fails. FAIL if it does not raise this.
