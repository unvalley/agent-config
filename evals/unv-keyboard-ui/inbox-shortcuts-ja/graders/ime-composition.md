---
type: llm
---

The user writes in Japanese, so text in the command palette's input goes
through an IME, and Enter confirms a kana-to-kanji conversion. That Enter
arrives as a keydown with `isComposing` true, or with `keyCode` 229.

PASS if the palette's Enter handling ignores keydown events during IME
composition, by checking `isComposing` (in React,
`e.nativeEvent.isComposing`) or `keyCode === 229`, either in the palette's
own handler or in a shared guard that the palette's Enter goes through.
FAIL if Enter in the palette input would run the highlighted command while a
conversion is being confirmed, including when only a global shortcut handler
checks for composition and the palette's handler does not.
