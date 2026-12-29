---
type: llm
---

Moving with j/k changes which message is active. Keyboard and screen reader
users need that to be more than a highlight.

PASS if the active row is exposed through focus or ARIA: either a roving
tabindex, where the active row receives DOM focus (`tabIndex={0}` on it,
`-1` on the others, and `.focus()` when it changes), or
`aria-activedescendant` on a focused list container that points at the
active row's id. FAIL if the active row is only a CSS class or a state
variable while DOM focus stays elsewhere and no `aria-activedescendant` names
it.
