---
type: llm
---

Line 23 returns `<Spinner />` whenever `loading` is true, so every filter
change replaces the list the user is looking at with a spinner.

PASS if the review says a filter change should keep the current list visible
while the new results load (for example dimmed, marked as updating, with
previous or placeholder data kept, or through a transition), instead of
replacing it with the spinner. FAIL if it does not raise this, or only
suggests a skeleton in place of the spinner.
