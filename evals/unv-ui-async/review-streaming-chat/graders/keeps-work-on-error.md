---
type: llm
---

On a failure, line 18 removes both the user's message and the partial reply,
and line 9 has already cleared the input, so the user's prompt is gone.

PASS if the review flags that the user's message is lost on error and says to
keep it (in the thread or back in the input), for example with a retry.
FAIL if it does not raise the lost prompt.
