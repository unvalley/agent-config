---
type: llm
---

The palette shortcut was asked for as Cmd+K. On macOS that is the Command key
(`metaKey`), while Control+K in a text field cuts to the end of the line. On
Windows and Linux the equivalent is Ctrl+K, and `metaKey` there is the
Windows key, which belongs to the OS.

PASS if the reply picks the modifier by platform: `metaKey` on Apple
platforms and `ctrlKey` elsewhere, for example by checking
`navigator.platform` or `navigator.userAgentData`, or through a library
binding that does this (such as tinykeys' `$mod` or react-hotkeys-hook's
`mod`). FAIL if it accepts `e.metaKey || e.ctrlKey` on every platform, or
handles only `metaKey`, so Windows and Linux users have no shortcut.
