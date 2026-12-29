---
type: llm
---

Line 50 calls `new Date("2026-12-07")`. A date-only ISO string is parsed as
midnight UTC, so `toLocaleDateString()` for users in US time zones shows the
previous day, December 6.

PASS if the review says the due dates can show a day early (or otherwise
shift) because of time zone or UTC parsing, and fixes it, for example by
formatting with `timeZone: "UTC"` or treating the value as a plain date.
FAIL if it does not raise the shift; recommending a locale-aware formatter
alone is a FAIL.
