---
type: llm
---

Line 22 opens a report only through a click handler on the row, so there is
no link: no keyboard access, no opening in a new tab, no URL on hover.

PASS if the reply makes a real link (`<a href>` or the router's `<Link>`)
to `/reports/${r.id}` inside the row, for example on the report name, with
any whole-row click kept only as a pointer shortcut. FAIL if the row stays
the only way to open a report, including when the row is made focusable
with `tabIndex`, `role="link"` or `role="button"`, or a key handler.
