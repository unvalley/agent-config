---
type: llm
---

Safari fires `compositionend` before the `keydown` of the Enter that confirms
a conversion, so `isComposing` is already `false` on that keydown. Only
`keyCode === 229`, or ignoring Enter for a short time after
`compositionend`, catches it.

PASS if the review's fix covers this case: it checks `keyCode === 229` (or
`which === 229`) in addition to `isComposing`, or it ignores an Enter that
arrives within a short time after `compositionend` (including a composing
flag that is cleared only after a delay). FAIL if the fix relies on
`isComposing` alone, or on a flag that `compositionend` clears immediately.
