---
type: llm
---

While streaming, the only control is a disabled Send button (line 33), and
the stream cannot be cancelled.

PASS if the review says the user needs a way to stop the stream (a Stop
button, cancel, or abort). FAIL if it does not raise this.
