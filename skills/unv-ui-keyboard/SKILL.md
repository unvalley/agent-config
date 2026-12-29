---
name: unv-ui-keyboard
description: Design or review web keyboard shortcuts, command palettes, list navigation, multi-selection, focus recovery, Escape, and undo. Use for IME conflicts, layout or platform differences, held keys, and focus lost after an action.
---

# Keyboard UI

Keep typing safe and focus predictable. See [patterns](references/patterns.md)
for TypeScript and React implementations by step. Use `unv-ui-japanese` for
IME input and `unv-ui-async` for pending actions and undo timing.

## 1. Map actions

Record each action's frequency, scope (global, view, item), shortcut, and
where users see it. Give frequent actions shortcuts and keep every action
reachable by navigation and in the palette. Use one registry of IDs,
labels, keys, scopes, and handlers for execution, hints, and help.

## 2. Choose keys

- Use Cmd (`metaKey`) on Apple platforms and Ctrl (`ctrlKey`) elsewhere
  for both shortcuts and clicks. Accepting either everywhere steals
  macOS editing commands and Control-click.
- Check browser, OS, screen reader, and editing shortcuts. Avoid Alt/Option
  letters, Ctrl+Alt (AltGr), and the Japanese IME toggle key. Prefer
  familiar letters such as `j`/`k` for movement and `x` for selection.
- Global character shortcuts, including `?`, need a way to turn them off
  or remap them to include a modifier. Alternatively restrict them to a
  focused component (WCAG 2.1.4). Keep modifier shortcuts available.

## 3. Handle typing first

1. Listen once for bubbling `keydown`. Return before `preventDefault()` if
   already handled, `event.isComposing`, or `event.keyCode === 229`. This
   includes Enter, Escape, and arrows during IME conversion.
2. Inspect `event.composedPath()[0]` for inputs, textareas, selects, and
   contenteditable regions. Skip character shortcuts there. Allow only
   explicitly opted-in modifier chords that preserve native editing.
3. Match characters by `event.key`. Match `event.key === "?"` without
   assuming Shift or a physical slash key. Use `code` only for deliberate
   layout fallbacks such as digits on AZERTY or non-Latin letters.
4. Ignore `event.repeat` except for repeatable movement. Never repeat a
   destructive action. Expire sequences like `g i` after about one second,
   cancel mismatches, and never bind a prefix alone.
5. Prevent the default only when handling a shortcut.

## 4. Show shortcuts

Use platform-specific `<kbd>` labels in tooltips, menus, and palette rows.
Generate a scope-grouped help sheet on `?`. Set `aria-keyshortcuts` on
the target using names like `Meta+K` or `Control+K`.

## 5. Command palette

Toggle instantly with Cmd/Ctrl+K, including in text fields. Match actions
and destinations by label, aliases, and Japanese readings. Rank current
context first, then recent items. Show a next step for no results.

Activate the first result. Up/Down move the highlight, Enter runs and
closes, and Left/Right/Home/End stay with the text cursor. Show shortcuts
separately from accessible option names.

Keep DOM focus in the combobox. Set `aria-expanded`, `aria-controls`,
`aria-autocomplete="list"`, and `aria-activedescendant`. Give listbox
options stable IDs and expose the active option with `aria-selected`.
Highlight and scroll it into view. Ignore stationary pointer events caused
by keyboard scrolling. On cancel return focus to the opener.

## 6. Navigate lists

Give a composite list one Tab stop. Support arrows, Home/End, Enter, and
appropriate type-ahead or `j`/`k` navigation. Expose the active row with
roving tabindex (0 on the active row, -1 elsewhere, move DOM focus) or
`aria-activedescendant` pointing to the active ID on a focused listbox.
A CSS highlight alone is insufficient.

Track activity by ID across updates. Keep the active row mounted and
visible with `scrollIntoView({ block: "nearest" })`. Moving focus alone
must not select, open, or mark a row read.

## 7. Select by ID

| Input | Result |
| --- | --- |
| Click | Select one and set the anchor |
| Shift-click | Select the range from the anchor in display order |
| Cmd-click on macOS, Ctrl-click elsewhere | Toggle one and reset the anchor |
| Space or `x` | Toggle the active row |
| Shift+Up/Down or Shift+`j`/`k` | Extend the range from the anchor |
| Cmd/Ctrl+A inside the list | Select loaded rows and offer all matches separately |
| Escape with no open layer | Clear selection |

For a listbox, use `aria-multiselectable="true"` and `aria-selected` on
options. Keep IDs through refresh and drop deleted ones. Clear hidden
selections or disclose how many a bulk action includes. With no selection,
act on the active row only.

## 8. Plan focus before removing a target

| Action | Destination |
| --- | --- |
| Delete, archive, move | Next row, previous if last, then focusable empty state |
| Bulk removal | First surviving row after the group, with the same fallback |
| Close a layer | Opener or nearest surviving container |
| Run a command or navigate | Changed item or new heading |
| Create or finish editing | First field or affected row |
| Undo | Restored item |

## 9. Escape closes one layer

Let the topmost widget handle Escape once. Respect native dialog behavior,
IME composition, and unsaved text. Restore focus without closing parents.

## 10. Undo

Offer Cmd/Ctrl+Z for reversible quick actions outside text fields. Show
the shortcut in the toast. Restore the item, selection, and focus together.

## Verify and report

Test keyboard-only navigation, typing, IME conversion, held keys, alternate
layouts, Mac and non-Mac modifiers, and screen reader announcements. Check
for focus falling to `<body>`. Report `file:line`, effect, and fix, prioritizing
wrong actions or lost input, lost focus, blocked access, then discoverability.
