---
type: llm
---

The filter on line 9 can hide rows that are already selected: select three
issues, type in the filter, and one of them disappears from view while still
in the selection.

PASS if the reply deals with selected rows the filter hides: it drops them
from the selection when the filter changes, or limits the archive to visible
rows, or shows that some selected issues are hidden and says whether the
archive includes them. FAIL if the bulk archive would silently include issues
the user can no longer see, or the reply doesn't address the filter at all.
