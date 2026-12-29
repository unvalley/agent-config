---
type: llm
---

The header checkbox (line 36) checks and selects only `rows`, the 20
invoices on the current page (lines 11 to 14), while `total` matching
invoices can exceed 1,000. Nothing on screen says the selection stops at the
page.

PASS if the review says that select-all covers only the current page and
that the interface must state that scope, or offer to select all matching
invoices (for example "20 on this page selected. Select all 1,284"), or both.
FAIL if it does not raise the page-only scope, or treats the header checkbox
as correct.
