---
type: llm
---

取引日時 arrives as UTC. For finance staff, which day a transaction falls on
depends on the time zone it is shown in.

PASS if the reply formats the timestamps in an explicitly chosen time zone
(for example `timeZone: "Asia/Tokyo"` in `Intl.DateTimeFormat`), or
deliberately chooses the viewer's zone and says to show which zone is used.
FAIL if it formats the timestamps (for example with `toLocaleString()`, a
date library, or `Intl.DateTimeFormat`) without addressing the time zone, or
shows the raw UTC string.
