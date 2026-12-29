---
type: llm
---

Line 49 renders a draft's `null` amount as `$0.00` through `?? 0`, so a
draft with no amount looks like a real zero-value invoice.

PASS if the review says a missing amount must not be shown as zero, and
proposes a distinct rendering such as a dash, "Draft", or "No amount". FAIL
if it does not raise this, or only suggests other formatting changes (such
as `Intl.NumberFormat`) while keeping the `?? 0` fallback.
