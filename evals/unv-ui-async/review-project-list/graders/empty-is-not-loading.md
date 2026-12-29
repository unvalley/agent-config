---
type: llm
---

`projects` starts as `[]` and `loading` as `false` (lines 6 and 7), and the
request on line 12 has no rejection handling. So "No projects yet" (line 24)
renders on the first paint before any request has answered, and again after
a failed request.

PASS if the review says the empty state can show when the projects have not
loaded yet or when loading failed, that is, that not loaded, failed, and
empty are not told apart. FAIL if it raises neither case. Saying only that
errors are unhandled, without connecting it to what the user sees, is a
FAIL.
