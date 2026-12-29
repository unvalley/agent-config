---
type: llm
---

About 10,000 rows can be paginated, virtualized, or loaded by infinite
scroll, and the last two have costs beyond performance.

PASS if the reply names at least one concrete cost of virtualization or
infinite scroll, either as a reason to choose pagination or as something to
handle when virtualizing: browser find-in-page (Ctrl+F) cannot find rows
that are not rendered; screen readers see only rendered rows unless
`aria-rowcount` and `aria-rowindex` are set; the scroll position is lost on
Back; or a row or position cannot be linked to. FAIL if it names none of
these, for example if it recommends virtualization for performance alone, or
chooses pagination without any reason beyond performance.
