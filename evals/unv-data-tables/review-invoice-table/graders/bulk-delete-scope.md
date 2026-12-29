---
type: llm
---

`selected` (line 8) is never cleared when the page or `filter` changes, so
"Delete selected" (line 32) and its confirmation (line 25) can delete
invoices that are on other pages or no longer match the filter, and neither
says how many invoices will be deleted.

PASS only if the review raises both: (1) the delete can include selected
invoices the user can no longer see, or the selection is not cleared or
shown when the page or filter changes; and (2) the button or the
confirmation should name the count, such as "Delete 3 invoices". FAIL if it
raises only one of the two, or neither.
