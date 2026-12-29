---
type: llm
---

Line 13 sends on every Enter without Shift. While a Japanese IME is
converting, Enter confirms the conversion, so this sends the message before
the user has finished typing it (and clears the field).

PASS if the review flags that the Enter which confirms an IME conversion (or
any Enter during IME composition) sends the message, and its fix skips
sending while composing, for example with `e.nativeEvent.isComposing`,
`isComposing`, composition events, or `keyCode === 229`. FAIL if it does not
raise IME composition.
