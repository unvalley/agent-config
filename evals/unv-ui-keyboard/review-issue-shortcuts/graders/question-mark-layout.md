---
type: llm
---

Line 23 opens the cheat sheet on `e.code === "Slash" && e.shiftKey`. `code`
is the physical key, not the character, and `?` sits on a different key in
other keyboard layouts, so the shortcut fails for those users (and Shift+Slash
types something else for them).

PASS if the review flags line 23 as tied to the US layout and says to match
the character instead, for example `e.key === "?"` without testing the
physical key. FAIL if it does not raise this.
