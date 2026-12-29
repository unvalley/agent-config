---
type: llm
---

Archiving removes the selected rows. If one of them had focus, the browser
moves focus to `<body>`, and the keyboard user has to start again from the
top of the page.

PASS if the reply decides where focus goes after the bulk archive and puts
it on a remaining row near the archived ones (for example the first row
after them, or the one before when nothing follows), or on the empty state
or table when no rows remain. FAIL if the reply leaves focus to fall wherever
it lands, or resets it to the top of the page.
