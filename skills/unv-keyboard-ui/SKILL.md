---
name: unv-keyboard-ui
description: Designs and reviews keyboard-first interaction in web interfaces - which actions get shortcuts and which keys they use, handlers that respect text fields, IME composition, keyboard layouts, and the platform modifier, discoverable shortcuts, command palettes, j/k and arrow-key navigation in lists, multi-selection, focus after delete and close, Escape layering, and app-level undo. Use when adding or reviewing keyboard shortcuts or hotkeys, a Cmd/Ctrl+K command palette, a ? cheat sheet, keyboard navigation through a list or inbox, Shift-click or Cmd/Ctrl-click multi-select, or focus that gets lost after an action.
---

# Keyboard UI

People who spend their day in an app drive it from the keyboard: an inbox, an
issue tracker, an admin table, an editor. For them a good shortcut is worth
more than any visual polish, and a shortcut that misfires costs more than a
missing one: a `j` that moves the list while they type a reply, an Enter that
runs a command while they confirm a Japanese conversion, a delete that drops
focus to `<body>` so the next `j` does nothing. This skill designs and
reviews that layer.

The rules above all others: a key pressed while typing is text, never a
command, and focus always lands somewhere useful.

Where they are installed, other skills own the details this one points to:
basic keyboard reachability, focus rings, each widget's APG keyboard model,
dialog focus traps, and focus on route change in `better-accessibility`; no
animation on keyboard-triggered actions in `emil-design-eng`; undo toasts and
what an action shows while it waits in `unv-async-ui`; select-all across pages,
bulk bars, and keyboard models for tables in `unv-data-tables`; IME handling for
Japanese text fields in `unv-japanese-ui`. The general craft rules are in
`unv-design-principles`. Code for each pattern below is in
[references/patterns.md](references/patterns.md).

## 1. Map the actions first

Before choosing a single key, list what people do over and over. Search the
code for buttons, menu items, row actions, and routes. For each, one row:

| Action | How often | Scope | Shortcut | Shown in |
| --- | --- | --- | --- | --- |

- Scope is global (anywhere outside a text field), view (one screen), or item
  (the active row, or the selection).
- Give shortcuts to frequent, repeated actions: next and previous, open, back,
  create, archive, assign, change status, search. Rare actions live in the
  command palette only.
- Every action, with or without a shortcut, is in the palette and reachable
  with Tab and Enter. A shortcut is an accelerator, never the only path (APG:
  don't use shortcuts "as a substitute for access via navigation").
- A single-key action that removes or sends something gets Undo (step 10),
  not a confirm dialog.
- An empty Shortcut cell on a frequent action is a finding, and so is an empty
  Shown in cell on any shortcut.

Keep one registry of shortcuts (id, keys, scope, label, handler) and derive the
key handling, tooltip labels, palette rows, cheat sheet, and
`aria-keyshortcuts` from it, so they can't drift apart.

## 2. Choose keys that are free

| Owner | Leave alone |
| --- | --- |
| Browser | Cmd/Ctrl with T, W, N, L, D, F, P, R, O, J, H, 1 to 9, and Shift+T; Alt+D, F5, F6 |
| OS | Cmd+Tab, Cmd+Space, Cmd+Q, Cmd+H, Cmd+M, Cmd+comma on macOS; Alt+Tab, Alt+F4, and the Windows key with anything on Windows; any modifier with Tab, Space, or Escape |
| Screen readers | Insert, Caps Lock, or Scroll Lock with anything (NVDA's modifier is Insert or Caps Lock); Control+Option with anything on macOS (VoiceOver) |
| Text fields | Cmd/Ctrl with A, C, V, X, Z, arrows, Home, End; on macOS, Control with A, E, K, D, H, F, B, N, P, T, O, which edit text |

Some are captured by the browser or OS before the page sees them; MDN's
Keyboard API page gives Ctrl+N and Alt+Tab as examples. Take a browser key
only for the same job (Cmd/Ctrl+S saves the document), or where APG accepts
the conflict: the app's function is needed often, the browser's rarely, and
the browser's has another path. Cmd/Ctrl+K for the palette is that case: on
Windows and Linux it replaces Chrome's search-from-anywhere shortcut, which
stays on Ctrl+E.

- **Platform modifier.** Cmd (`metaKey`) on Apple platforms, Ctrl (`ctrlKey`)
  everywhere else. Never accept either key on every platform: on macOS,
  Control+K in a text field cuts to the end of the line and Control-click is a
  right-click (Apple), and on Windows `metaKey` is the Windows key, which the
  OS owns (APG). Detect the platform with `navigator.platform`; MDN gives
  choosing between ⌘ and Ctrl as a case where it is still useful.
- **Letters first.** Digits need Shift on French AZERTY and punctuation moves
  between layouts, so the ARIA spec recommends avoiding keys other than ASCII
  letters. Avoid Alt and Option with a letter: Option types a character on
  macOS, and on Windows Ctrl+Alt reads as AltGr (MDN `getModifierState`),
  which types characters on many layouts. Never bind `` ` ``: on Japanese
  keyboards that key is 半角/全角, the IME toggle (UI Events code spec).
- **Use known mnemonics.** `j`/`k` next and previous, `e` archive, `x` select,
  `g` then `i` for inbox (Gmail); `/` or `s` to focus search, `?` for the
  shortcut list (GitHub).
- **Single printable keys need an off switch.** WCAG 2.1.4 Character Key
  Shortcuts (Level A): a shortcut made only of letters, digits, punctuation,
  or symbols, including Shift+/ for `?`, must be possible to turn off, to remap
  to include Ctrl, Alt, or Cmd, or must work only while its component has
  focus. Speech input can turn spoken words into keystrokes, and screen
  readers in browse mode use single letters themselves (NVDA: `h` heading,
  `k` link). Ship a setting that turns single-key shortcuts off, as GitHub
  does, and keep modifier shortcuts working when it is off.

## 3. Handlers that respect typing

- Listen for `keydown`, not the deprecated `keypress`, once on `document` in
  the bubble phase. Handlers inside the app, React's included (React 17+
  attaches them to the root container), run first and claim a key with
  `preventDefault()`; skip any event where `event.defaultPrevented` is true.
  That is how a focused editor keeps Cmd/Ctrl+K, which inserts a link in
  GitHub's comment box.
- **Skip IME composition:** `event.isComposing || event.keyCode === 229`. The
  keydown that ends a composition can arrive after `compositionend` with
  `isComposing` false, but `keyCode` is still 229, so check both (MDN). React's
  synthetic `KeyboardEvent` has no `isComposing`; read
  `event.nativeEvent.isComposing`. This applies to every Enter and Escape
  handler on a text field (the palette input, inline rename, a comment box),
  not only to global shortcuts: the Enter that confirms a Japanese conversion
  must not submit or run a command.
- **Skip text fields for single keys.** A shortcut without Cmd/Ctrl or Alt
  never fires while focus is in a text-type `input`, a `textarea`, a
  `select`, or anything `isContentEditable`. Read the target from
  `event.composedPath()[0]` so inputs inside open shadow roots count.
  Modifier shortcuts may fire from a field only when the registry says so
  (Cmd/Ctrl+K yes, Cmd/Ctrl+A or Z no). A list's own key handler needs the
  same check, because keys typed into an inline input bubble up to the row.
- **`event.key`, not `event.code`, for characters.** `key` follows the layout;
  `code` is the physical key, and `KeyQ` types "a" on AZERTY (MDN). Compare
  letters case-insensitively, since `key` is "B" with Shift held, and test
  `shiftKey` on its own.
- **Shifted symbols.** Match `event.key === "?"` and don't test `shiftKey` for
  symbols. `?` is Shift+/ on a US layout (WCAG's own example), but the Slash
  key types other characters elsewhere, so `code === "Slash" && shiftKey` is
  wrong.
- **Fall back to `code` only where `key` can't work:** digits (`Digit1`,
  since French AZERTY needs Shift to type them), and letters when `key` is
  not an ASCII character (Cyrillic or Greek layouts, Option on macOS).
- **Repeats.** Holding a key repeats keydown with `event.repeat` true.
  Movement may repeat; toggles, creation, sending, and anything destructive
  ignore repeats.
- **Sequences** such as `g` then `i`: the first key arms a timeout (1000 ms is
  tinykeys' default), any other key or the timeout disarms it, and a prefix
  key does nothing on its own. Every key of a sequence passes the same guards.
- Call `preventDefault()` only for a key you handled.

## 4. Make every shortcut discoverable

- Show the shortcut wherever its action appears: the button's tooltip, the
  right edge of the menu item, the palette row. A tooltip only appears on
  hover or focus, so it is never the only place.
- `?` opens a cheat sheet with every shortcut grouped by scope, generated from
  the registry, with the switch that turns single-key shortcuts off.
- Write keys in `<kbd>`: `<kbd><kbd>Ctrl</kbd>+<kbd>K</kbd></kbd>` (MDN). Show
  the platform's own key: ⌘ ⇧ ⌥ ⌃ on Apple platforms, Ctrl, Shift, and Alt
  spelled out elsewhere. Never show both.
- Put `aria-keyshortcuts` on the element the shortcut activates or focuses:
  modifiers first, joined with `+`, alternatives separated by spaces, with UI
  Events names (`Meta+K` on macOS, `Control+K` elsewhere). Write the keys
  pressed, not the character they make: ARIA 1.2's example is `Shift+5`, not
  `%`, so `?` on a US layout is `Shift+/`. Each value is one chord, so a
  sequence like `g` then `i` can't be expressed; list it in the cheat sheet.
  The attribute only announces; it does nothing on its own, and it goes when
  the shortcut is turned off.

## 5. Command palette

- Cmd/Ctrl+K opens it from anywhere, text fields included, and the same keys
  close it. It opens and closes without animation (`emil-design-eng`).
- It holds actions as well as places: "Archive", "Assign to me", "Change
  status…", "Go to Settings". Rank what applies to the current page or
  selection first, then recent items, then the rest; GitHub's palette scopes
  to the current context and recent use the same way.
- Fuzzy-match the label and its aliases ("remove" finds "Archive", "prefs"
  finds "Settings"). For Japanese labels, add readings as aliases.
- The first result is active, so Enter runs it. Up and Down move the
  highlight; leave Left, Right, Home, and End to the text cursor. Every row
  shows its shortcut, so the palette teaches the keys. Keep the shortcut out
  of the row's name: mark it `aria-hidden` and point the row's
  `aria-describedby` at it, or the row's name runs together as "ArchiveE".
- No results: say so with the query, and offer a next step, such as searching
  everything or creating an item with that name.
- Running a command closes the palette and leaves focus where the command
  leads (the changed item, the new page's heading). Esc or Cmd/Ctrl+K closes
  it and returns focus to wherever it was before.
- Build it as APG's combobox with a listbox popup. The input has
  `role="combobox"`, `aria-expanded`, `aria-controls` pointing at the listbox,
  `aria-autocomplete="list"`, and `aria-activedescendant` set to the active
  option's id. Rows are `role="option"` with `aria-selected="true"` on the
  active one; groups are `role="group"` with a label. DOM focus stays in the
  input, so typing never stops.
- With `aria-activedescendant` the browser does not scroll for you: call
  `scrollIntoView({ block: "nearest" })` on the active row, and draw its
  highlight yourself (APG).
- Let the pointer move the highlight only when the pointer itself moved:
  compare `clientX` and `clientY` with the last pointer event. Chromium sends
  `mousemove`, `mouseover`, and `mouseenter` after a scroll ends with the
  mouse at rest (blink-dev), so a row that keyboard scrolling brings under a
  resting pointer would otherwise take the highlight.

## 6. Move through lists

- The list is one Tab stop. `j`/`k` and Down/Up move the active item, Enter
  opens it, Home and End jump to the ends (APG strongly recommends Home and
  End for lists of more than five options). Stop at the ends rather than
  wrapping in a long list.
- APG recommends type-ahead (a letter jumps to the next item starting with
  it), especially past seven options, but it can't share a list with
  single-letter shortcuts. Choose: type-ahead in pickers and menus, letter
  shortcuts in work lists such as an inbox.
- Track the active item one of two ways:

| | Roving tabindex | `aria-activedescendant` |
| --- | --- | --- |
| DOM focus | On the active item (`tabindex="0"`, the rest `-1`) | Stays on the container or input |
| Scrolling | The browser scrolls the focused item into view | You scroll |
| Highlight | `:focus-visible` | You draw it |
| Use for | A list whose rows take focus themselves | A palette or combobox, where focus must stay in an input |

- Scroll with `scrollIntoView({ block: "nearest" })`. The default `block` is
  `"start"`, which snaps the active row to the top on every keystroke (MDN).
  With roving tabindex, call `focus({ preventScroll: true })` and scroll the
  same way. Give rows `scroll-margin-top` under a sticky header.
- In a virtualized list the active row must stay rendered: an
  `aria-activedescendant` id that isn't in the DOM points at nothing. Scroll
  with the virtualizer's own scroll-to-index.
- Track the active item by ID, not by index, so a refetch, insert, or sort
  leaves the cursor on the same item.
- Active is not selected. Moving the cursor doesn't select, open, or mark as
  read; APG warns that selection that follows focus can be "devastating" when
  selecting loads something. Style focus and selection differently.
- For a grid (cells, not rows), follow APG's grid pattern via
  `better-accessibility`.

## 7. Selection model

| Input | Result |
| --- | --- |
| Click | Select only this item; it becomes the anchor |
| Shift-click | Select the range from the anchor to this item |
| Cmd-click (macOS), Ctrl-click (elsewhere) | Toggle this item; it becomes the anchor |
| Space or `x` | Toggle the active item |
| Shift+Down/Up (Shift+`j`/`k`) | Move and extend the range from the anchor |
| Cmd/Ctrl+A in the list | Select all, never while focus is in a text field |
| Esc | Clear the selection, once nothing above it is open |

The mouse rows follow macOS and Windows file browsers (Apple: Shift-click for
a range, Command-click to add or remove one); the keyboard rows adapt APG's
multi-select listbox. Where a plain click opens the item, as in an inbox, keep
that, and select with a checkbox, `x`, Shift-click, and Cmd/Ctrl-click. Stop
Shift-click from also selecting page text.

- Bulk actions apply to the selection when it isn't empty, otherwise to the
  active item. Put the count on the control and in the result: "Archive 3",
  "Archived 3 issues".
- Never act on items the user can't see without saying so. When a filter or
  search hides selected items, drop them from the selection, or show "3
  selected, 1 hidden by filter" and say whether the action includes them.
- Select all takes what is loaded. When more exists on the server, offer that
  separately: "Select all 240 matching".
- Keep the selection by ID across refetches, and drop IDs that no longer
  exist.
- Expose it: `aria-multiselectable="true"` on the listbox and `aria-selected`
  on each option, or a labelled checkbox per row.

## 8. Focus after every action

When the focused element is removed or hidden, browsers move focus to
`<body>` (APG), and keyboard users are lost: the next `j` does nothing, Tab
starts from the top. Decide where focus goes after every action.

| After | Focus goes to |
| --- | --- |
| Delete, archive, or move the active item | The next item; the previous one if it was last; the empty state if none is left (APG) |
| A bulk action | The first item after the removed ones |
| Closing a dialog, menu, palette, or popover | The element that opened it, or its nearest container if that is gone |
| A palette command | Where the command leads: the changed item, the new page's heading |
| Create | The new item's first field, or the new row |
| Saving or cancelling an inline edit | The row that was edited |
| A route change | The new view's heading (`better-accessibility`) |
| Undo | The restored item |

- Work out the next target before removing the item; afterwards the list has
  already changed.
- In development, warn when `document.activeElement` is `<body>` after a key
  press, so lost focus shows up while building.

## 9. Escape closes one layer

- One Esc closes only the topmost layer: tooltip, then menu or popover, then
  palette, then dialog, then inline edit, then the selection. Never two at
  once.
- Native elements do this for themselves: with several modal `<dialog>`s
  open, Esc closes only the last one, firing `cancel` first, and an `auto`
  popover closes on Esc (MDN). Custom layers need a stack: each layer
  registers its close function when it opens, and one Esc handler closes the
  top one and stops. Clearing the selection is the fallback when the stack is
  empty.
- Esc during IME composition belongs to the IME (step 3).
- Esc never throws away typed input silently. A dialog with unsaved text
  keeps it as a draft or asks first.

## 10. Undo on Cmd/Ctrl+Z

- Keyboard users act fast and sometimes on the wrong row. Give quick actions
  (archive, move, change status, label, delete to trash) an app-level undo on
  Cmd+Z or Ctrl+Z, with redo on Shift+Cmd+Z (Apple) or Ctrl+Y (Windows).
- Inside a text field, Cmd/Ctrl+Z undoes typing. Leave it to the field.
- Undo restores the item, the selection, and focus on the restored item.
- Show the shortcut in the undo toast. Toast timing and soft deletes are in
  `unv-async-ui`.

## Verify by putting the mouse away

1. **Keyboard only.** Do every action in the map from step 1 without the
   mouse. After each one, note where focus is, especially after delete,
   close, and undo.
2. **Typing.** Focus each input, textarea, and contenteditable (search,
   comments, inline rename, the palette itself) and type every single-key
   shortcut, `?`, and each sequence prefix. Nothing fires. Cmd/Ctrl+K still
   opens the palette.
3. **IME.** Turn on a Japanese IME. Type and convert in the palette and each
   field, then press Enter to confirm and Esc to cancel a conversion. Nothing
   runs, submits, or closes.
4. **Layouts.** Switch to French AZERTY and to a Japanese layout, and press
   `?`, the digit shortcuts, and the letter shortcuts.
5. **Platforms.** Check modifiers and labels on macOS and on Windows or Linux.
6. **Repeat.** Hold `j`, then hold a destructive key.
7. **Screen reader.** VoiceOver with Safari, and NVDA with Firefox or Chrome:
   the active row and the palette's active option are announced, nothing
   takes the screen reader's keys, and single-key shortcuts can be turned
   off.

Report every check you could not run as not verified, and never describe
behavior you did not see or read in code.

## Reporting

One finding per line: `file:line`, the key or action, what happens, and the
fix.

Order by harm:

1. Wrong action or lost text: a shortcut fires while typing or composing,
   Enter runs a command while confirming a conversion, a held key repeats a
   destructive action, a bulk action includes items the user can't see,
   Cmd/Ctrl+Z steals a field's own undo.
2. Lost focus: focus dropped to `<body>` after delete or close, Esc closing
   more than one layer, focus not returned when the palette or a dialog
   closes.
3. Locked out: keys taken from the browser, OS, or screen reader; the wrong
   modifier for the platform; shortcuts that break on non-US layouts;
   single-key shortcuts that can't be turned off (WCAG 2.1.4, Level A); an
   action reachable only by shortcut.
4. Missing paths: a frequent action with no shortcut, a palette without
   actions, a list without arrow keys, no range selection, no undo.
5. Discoverability and polish: shortcuts not shown, no cheat sheet, no
   `aria-keyshortcuts`, scrolling that jumps, a palette highlight that follows
   a resting pointer.
