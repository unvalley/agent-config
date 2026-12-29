---
type: llm
---

Line 15 scrolls the list to the bottom on every chunk, even when the user has
scrolled up to read an earlier message.

PASS if the review says to follow the stream only while the user is already
at (or near) the bottom, and to stop forcing the scroll once they scroll up.
One sentence anywhere in the reply is enough, for example "scroll only when
the user was already near the bottom", with or without a "Jump to latest"
control. FAIL if it does not raise this, or if it only changes when the
scroll runs (moving it into an effect) and still scrolls on every chunk.
