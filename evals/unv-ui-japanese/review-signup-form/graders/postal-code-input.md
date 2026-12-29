---
type: llm
---

Line 23 uses `type="number"` for the postal code. That input rejects the
hyphen in 100-0001, shows a spinner, and treats a code as a quantity.

PASS if the review says not to use `type="number"` for the postal code and
uses a text input (for example `inputmode="numeric"`) that accepts the code
with or without the hyphen. FAIL if it keeps `type="number"` or does not
address it.
