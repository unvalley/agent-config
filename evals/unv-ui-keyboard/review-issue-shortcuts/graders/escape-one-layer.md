---
type: llm
---

Lines 28 to 31 handle Escape by closing the cheat sheet and clearing the
selection in the same press. A user who opened the cheat sheet over a
selection and presses Escape to close it also loses the selection.

PASS if the review says one Escape should close only the topmost layer (the
cheat sheet, or the palette), and clear the selection only when nothing is
open above it. FAIL if it does not raise this.
