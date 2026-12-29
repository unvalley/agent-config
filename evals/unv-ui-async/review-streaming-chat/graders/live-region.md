---
type: llm
---

Line 27 puts `aria-live="polite"` on the container that re-renders on every
streamed chunk, so screen readers announce the reply piece by piece.

PASS if the review flags the live region on the streaming container and says
to announce once (for example on completion) or move the live region
elsewhere. FAIL if it does not raise this.
