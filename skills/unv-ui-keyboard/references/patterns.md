# Patterns

Code for the rules in [SKILL.md](../SKILL.md). TypeScript, with React where a
framework helps. If the project already uses a shortcut library, keep it and
check it against the same rules: the text-field and IME guards, the
platform modifier, repeats, and sequences.

## Shortcut registry and handler (steps 2 and 3)

One registry drives the key handling, the labels, the palette rows, the
cheat sheet, and `aria-keyshortcuts`.

```ts
// shortcuts.ts
// MDN gives choosing between ⌘ and Ctrl as a use of navigator.platform.
export const isApple =
  typeof navigator !== "undefined" && /^(Mac|iPhone|iPad|iPod)/.test(navigator.platform);

export type Shortcut = {
  id: string;
  /** "mod+k", "e", "shift+j", "?", or a sequence: "g i" (g, then i). */
  keys: string;
  label: string;
  scope: string; // "Global", "Inbox", ... groups the cheat sheet
  /** Also fire while typing in a field. Only for modifier chords such as mod+k. */
  inTextFields?: boolean;
  /** Fire again while the key is held. Only for movement. */
  repeat?: boolean;
  /** Is the shortcut live right now (its view is showing, an item is active)? */
  when?: () => boolean;
  run: (event: KeyboardEvent) => void;
};

type Chord = { mod: boolean; alt: boolean; shift: boolean; key: string };

function parseChord(text: string): Chord {
  const parts = text.split("+");
  const key = parts.pop() ?? "";
  return {
    mod: parts.includes("mod"),
    alt: parts.includes("alt"),
    shift: parts.includes("shift"),
    key: key.length === 1 ? key.toLowerCase() : key, // "Escape", "ArrowDown" stay as is
  };
}

const TEXT_INPUT_TYPES = new Set([
  "text", "search", "email", "url", "tel", "password", "number",
  "date", "datetime-local", "month", "time", "week",
]);

export function isTypingTarget(event: Event): boolean {
  // composedPath()[0] is the innermost target, inside open shadow roots too.
  const target = event.composedPath()[0];
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  if (target instanceof HTMLInputElement) return TEXT_INPUT_TYPES.has(target.type);
  return target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement;
}

export function isComposing(event: KeyboardEvent): boolean {
  // keyCode is deprecated, but the keydown that ends a composition can arrive
  // after compositionend with isComposing false and keyCode 229 (MDN).
  return event.isComposing || event.keyCode === 229;
}

export function isMod(event: { metaKey: boolean; ctrlKey: boolean }): boolean {
  return isApple ? event.metaKey : event.ctrlKey;
}

export function keyMatches(event: KeyboardEvent, want: string): boolean {
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
  if (key === want) return true;
  // Digits: French AZERTY needs Shift to type them, so match the physical key.
  if (/^[0-9]$/.test(want)) return event.code === `Digit${want}`;
  // Letters on Cyrillic or Greek layouts, and Option on macOS, produce no ASCII
  // character, so fall back to the physical key.
  if (/^[a-z]$/.test(want) && !/^[\x20-\x7e]$/.test(key)) {
    return event.code === `Key${want.toUpperCase()}`;
  }
  return false;
}

function chordMatches(event: KeyboardEvent, chord: Chord): boolean {
  const otherMod = isApple ? event.ctrlKey : event.metaKey;
  if (isMod(event) !== chord.mod || otherMod || event.altKey !== chord.alt) return false;
  // A symbol such as "?" already carries its Shift; don't test shiftKey for it.
  const symbol = chord.key.length === 1 && !/[a-z0-9]/.test(chord.key);
  if (!symbol && event.shiftKey !== chord.shift) return false;
  return keyMatches(event, chord.key);
}

const MODIFIER_KEYS = new Set(["Shift", "Control", "Alt", "Meta", "AltGraph", "CapsLock"]);

export function createShortcutHandler(
  shortcuts: Shortcut[],
  options: { singleKeys: () => boolean; sequenceTimeout?: number },
) {
  const entries = shortcuts.map((s) => {
    const steps = s.keys.split(" ");
    return { ...s, steps, chords: steps.map(parseChord) };
  });
  const timeout = options.sequenceTimeout ?? 1000; // tinykeys' default
  let prefix: string | null = null;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const disarm = () => {
    prefix = null;
    clearTimeout(timer);
  };

  return function onKeyDown(event: KeyboardEvent) {
    // A focused widget (editor, combobox, menu) handled it first.
    if (event.defaultPrevented || isComposing(event)) return;
    if (MODIFIER_KEYS.has(event.key)) return; // Shift alone must not break "g ?"
    const typing = isTypingTarget(event);

    const live = (s: (typeof entries)[number]) => {
      const first = s.chords[0];
      const characterKey = !first.mod && !first.alt; // WCAG 2.1.4 applies
      if (characterKey && (typing || !options.singleKeys())) return false;
      if (!characterKey && typing && !s.inTextFields) return false;
      if (event.repeat && !s.repeat) return false;
      return s.when?.() ?? true;
    };

    if (prefix !== null) {
      const armed = prefix;
      disarm();
      const second = entries.find(
        (s) => s.chords.length === 2 && s.steps[0] === armed && chordMatches(event, s.chords[1]) && live(s),
      );
      if (second) {
        event.preventDefault();
        second.run(event);
        return;
      }
      // Not a continuation: the sequence is cancelled, and the key is handled normally.
    }

    const single = entries.find((s) => s.chords.length === 1 && chordMatches(event, s.chords[0]) && live(s));
    if (single) {
      event.preventDefault();
      single.run(event);
      return;
    }

    // A prefix does nothing on its own, so never register "g" both alone and as "g i".
    const starts = entries.find((s) => s.chords.length === 2 && chordMatches(event, s.chords[0]) && live(s));
    if (starts) {
      event.preventDefault();
      prefix = starts.steps[0];
      timer = setTimeout(disarm, timeout);
    }
  };
}
```

In React, attach it once. Memoize the registry so the listener isn't replaced
on every render; handlers read current state through refs or setState
callbacks.

```ts
import { useEffect } from "react";

export function useShortcuts(shortcuts: Shortcut[], singleKeys: boolean) {
  useEffect(() => {
    const onKeyDown = createShortcutHandler(shortcuts, { singleKeys: () => singleKeys });
    // Bubble phase on document: handlers inside the app, React's included
    // (React 17+ listens on the root container), run first and can claim a key.
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [shortcuts, singleKeys]);
}
```

```ts
const shortcuts = useMemo<Shortcut[]>(() => [
  { id: "palette", keys: "mod+k", label: "Command palette", scope: "Global", inTextFields: true, run: togglePalette },
  { id: "help", keys: "?", label: "Keyboard shortcuts", scope: "Global", run: openCheatSheet },
  { id: "search", keys: "/", label: "Search", scope: "Global", run: focusSearch },
  { id: "inbox", keys: "g i", label: "Go to Inbox", scope: "Global", run: () => navigate("/inbox") },
  { id: "next", keys: "j", label: "Next message", scope: "Inbox", repeat: true, run: focusNextRow },
  { id: "archive", keys: "e", label: "Archive", scope: "Inbox", when: hasTarget, run: archiveTargets },
], [/* stable callbacks */]);

useShortcuts(shortcuts, settings.singleKeyShortcuts);
```

## Labels, `<kbd>`, and `aria-keyshortcuts` (step 4)

```tsx
import { Fragment } from "react";

const APPLE_SYMBOLS: Record<string, string> = { mod: "⌘", shift: "⇧", alt: "⌥" };
const KEY_NAMES: Record<string, string> = { mod: "Ctrl", shift: "Shift", alt: "Alt" };

/** One array per step: [["⌘", "K"]] on Apple platforms, [["Ctrl", "K"]] elsewhere. */
export function shortcutParts(keys: string): string[][] {
  const names = isApple ? APPLE_SYMBOLS : KEY_NAMES;
  return keys.split(" ").map((chord) =>
    chord.split("+").map((part) => names[part] ?? (part.length === 1 ? part.toUpperCase() : part)),
  );
}

export function Kbd({ keys }: { keys: string }) {
  return (
    <span className="shortcut">
      {shortcutParts(keys).map((chord, i) => (
        <Fragment key={i}>
          {i > 0 && " then "}
          <kbd>
            {chord.map((part, j) => (
              <Fragment key={j}>
                {j > 0 && !isApple && "+"}
                <kbd>{part}</kbd>
              </Fragment>
            ))}
          </kbd>
        </Fragment>
      ))}
    </span>
  );
}

const ARIA_MODIFIERS: Record<string, string> = {
  mod: isApple ? "Meta" : "Control",
  shift: "Shift",
  alt: "Alt",
};

/**
 * "Meta+K" on Apple platforms, "Control+K" elsewhere. Undefined for sequences,
 * which one aria-keyshortcuts value can't express, and for punctuation, where
 * ARIA wants the keys pressed and those depend on the layout: write those by
 * hand ("Shift+/" for "?" on a US layout).
 */
export function ariaKeyShortcuts(keys: string): string | undefined {
  if (keys.includes(" ")) return undefined;
  const parts = keys.split("+");
  const key = parts.pop() ?? "";
  if (key.length === 1 && !/[a-z0-9]/i.test(key)) return undefined;
  const name = key.length === 1 ? key.toUpperCase() : key;
  return [...parts.map((p) => ARIA_MODIFIERS[p]), name].join("+");
}
```

On the control the shortcut activates, and in its tooltip:

```tsx
<Tooltip content={<>Archive <Kbd keys="e" /></>}>
  <button
    onClick={archiveTargets}
    aria-keyshortcuts={settings.singleKeyShortcuts ? ariaKeyShortcuts("e") : undefined}
  >
    Archive
  </button>
</Tooltip>
```

The cheat sheet on `?`, generated from the same registry, with the switch
WCAG 2.1.4 asks for:

```tsx
function CheatSheet({ shortcuts, singleKeys, onSingleKeysChange }: {
  shortcuts: Shortcut[];
  singleKeys: boolean;
  onSingleKeysChange: (on: boolean) => void;
}) {
  const scopes = Map.groupBy(shortcuts, (s) => s.scope);
  return (
    <>
      <h2>Keyboard shortcuts</h2>
      {[...scopes].map(([scope, list]) => (
        <section key={scope} aria-labelledby={`scope-${scope}`}>
          <h3 id={`scope-${scope}`}>{scope}</h3>
          <dl>
            {list.map((s) => (
              <div key={s.id}>
                <dt>{s.label}</dt>
                <dd><Kbd keys={s.keys} /></dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
      <label>
        <input type="checkbox" checked={singleKeys} onChange={(e) => onSingleKeysChange(e.target.checked)} />
        Single-key shortcuts
      </label>
    </>
  );
}
```

`Map.groupBy` is recent; use a reduce where the project's targets lack it.

## List with roving tabindex (steps 6 and 8)

One Tab stop, `j`/`k` and arrows, Home/End, Enter, `e` to archive, and focus
that moves to the next row instead of falling to `<body>`.

```tsx
import { useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { isComposing, isTypingTarget, keyMatches } from "./shortcuts";

type Message = { id: string; subject: string };

export function MessageList({ items, onOpen, onArchive }: {
  items: Message[];
  onOpen: (id: string) => void;
  onArchive: (id: string) => void;
}) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const rows = useRef(new Map<string, HTMLLIElement>());
  const emptyRef = useRef<HTMLParagraphElement>(null);
  const pendingFocus = useRef<string | null>(null); // a row id, or "empty"

  // Tracked by ID, so a refetch or sort keeps the cursor on the same message.
  const active = items.find((m) => m.id === activeId) ?? items[0];

  function focusRow(id: string) {
    const row = rows.current.get(id);
    if (!row) return;
    row.focus({ preventScroll: true });
    row.scrollIntoView({ block: "nearest" }); // the default, "start", jumps
  }

  function moveTo(index: number) {
    const target = items[Math.max(0, Math.min(index, items.length - 1))];
    if (!target) return;
    setActiveId(target.id);
    focusRow(target.id);
  }

  function archive(id: string) {
    const index = items.findIndex((m) => m.id === id);
    const next = items[index + 1] ?? items[index - 1]; // decide before the list changes
    pendingFocus.current = next?.id ?? "empty";
    setActiveId(next?.id ?? null);
    onArchive(id);
  }

  // Move focus once the target is rendered; the empty state appears a render later.
  useLayoutEffect(() => {
    const target = pendingFocus.current;
    if (target === null) return;
    const el = target === "empty" ? emptyRef.current : rows.current.get(target);
    if (!el) return;
    pendingFocus.current = null;
    el.focus({ preventScroll: true });
    el.scrollIntoView({ block: "nearest" });
  });

  function onKeyDown(event: KeyboardEvent<HTMLUListElement>) {
    const native = event.nativeEvent;
    // Keys typed into an inline input inside a row bubble up to here too.
    if (event.defaultPrevented || isComposing(native) || isTypingTarget(native)) return;
    if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    const index = items.findIndex((m) => m.id === active?.id);
    if (event.key === "ArrowDown" || keyMatches(native, "j")) moveTo(index + 1);
    else if (event.key === "ArrowUp" || keyMatches(native, "k")) moveTo(index - 1);
    else if (event.key === "Home") moveTo(0);
    else if (event.key === "End") moveTo(items.length - 1);
    else if (event.key === "Enter" && active && !event.repeat) onOpen(active.id);
    else if (keyMatches(native, "e") && active && !event.repeat) archive(active.id);
    else return;
    event.preventDefault(); // claimed: the global handler skips it
  }

  if (items.length === 0) {
    return <p ref={emptyRef} tabIndex={-1}>No messages.</p>;
  }

  return (
    <ul role="listbox" aria-label="Messages" onKeyDown={onKeyDown}>
      {items.map((m) => (
        <li
          key={m.id}
          ref={(el) => {
            if (el) rows.current.set(m.id, el);
            else rows.current.delete(m.id);
          }}
          role="option"
          aria-selected={m.id === active?.id}
          tabIndex={m.id === active?.id ? 0 : -1}
          onFocus={() => setActiveId(m.id)}
          onClick={() => onOpen(m.id)}
        >
          {m.subject}
        </li>
      ))}
    </ul>
  );
}
```

- These single keys work only while the list has focus, which is one of the
  ways WCAG 2.1.4 allows. To make `j` work from anywhere, register it globally
  as well (it then needs the off switch) and have it focus the active row.
- This is a single-select listbox, where `aria-selected` marks the active row.
  With multi-selection (below), `aria-selected` marks the selection instead,
  the listbox gets `aria-multiselectable="true"`, and focus shows the active
  row.
- In a virtualized list, keep the active row rendered and scroll with the
  virtualizer's own scroll-to-index before focusing it.

## Command palette (step 5)

APG's combobox with a listbox popup. DOM focus stays in the input,
`aria-activedescendant` points at the active row, and the page behind is
`inert` while the palette is open.

```tsx
import { useId, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { createPortal, flushSync } from "react-dom";
import { Kbd, isComposing } from "./shortcuts";

export type Command = {
  id: string;
  label: string;
  aliases?: string[]; // synonyms; readings for Japanese labels
  keys?: string; // from the shortcut registry, shown on the row
  run: () => void;
};

export function CommandPalette({ open, onClose, commands }: {
  open: boolean;
  onClose: () => void;
  /** Already ordered: this page and the selection first, then recent, then the rest. */
  commands: Command[];
}) {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const lastPointer = useRef<{ x: number; y: number } | null>(null);
  const listId = useId();
  const optionId = (id: string) => `${listId}-${id}`;

  const results = useMemo(() => filterCommands(commands, query), [commands, query]);
  const active = results[activeIndex];

  // Layout effect, so the cleanup has run by the time flushSync(onClose) returns.
  useLayoutEffect(() => {
    if (!open) return;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const app = document.getElementById("app");
    app?.setAttribute("inert", "");
    setQuery("");
    setActiveIndex(0);
    lastPointer.current = null;
    inputRef.current?.focus();
    return () => {
      app?.removeAttribute("inert"); // before focusing: inert content can't take focus
      if (previous?.isConnected) previous.focus();
    };
  }, [open]);

  // With aria-activedescendant the browser doesn't scroll for you.
  useLayoutEffect(() => {
    if (active) document.getElementById(`${listId}-${active.id}`)?.scrollIntoView({ block: "nearest" });
  }, [active, listId]);

  function run(command: Command) {
    flushSync(onClose); // close and return focus first...
    command.run(); // ...then the command may move it (the changed item, the new heading)
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    // Keys pressed while composing belong to the IME: the Enter that confirms
    // a conversion must not run the highlighted command.
    if (isComposing(event.nativeEvent)) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault(); // keep the caret where it is
      const step = event.key === "ArrowDown" ? 1 : -1;
      setActiveIndex((i) => Math.max(0, Math.min(i + step, results.length - 1)));
    } else if (event.key === "Enter") {
      event.preventDefault();
      if (active && !event.repeat) run(active);
    } else if (event.key === "Escape") {
      event.preventDefault();
      onClose();
    }
    // Left, Right, Home, and End stay with the text cursor.
  }

  if (!open) return null;

  return createPortal(
    <div role="dialog" aria-modal="true" aria-label="Command palette" className="palette">
      <input
        ref={inputRef}
        role="combobox"
        aria-expanded={results.length > 0}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={active ? optionId(active.id) : undefined}
        aria-label="Search commands"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setActiveIndex(0);
        }}
        onKeyDown={onKeyDown}
      />
      <ul id={listId} role="listbox" aria-label="Commands">
        {results.map((command, i) => (
          <li
            key={command.id}
            id={optionId(command.id)}
            role="option"
            aria-selected={i === activeIndex}
            aria-describedby={command.keys ? `${optionId(command.id)}-keys` : undefined}
            onPointerMove={(e) => {
              // Only a pointer that really moved takes the highlight: Chromium
              // sends mouse moves after a scroll even when the mouse is at rest.
              const last = lastPointer.current;
              lastPointer.current = { x: e.clientX, y: e.clientY };
              if (last && (last.x !== e.clientX || last.y !== e.clientY)) setActiveIndex(i);
            }}
            onMouseDown={(e) => e.preventDefault()} // keep focus in the input
            onClick={() => run(command)}
          >
            <span>{command.label}</span>
            {/* Out of the name, which would otherwise read "ArchiveE", and
                read after it as the description. */}
            {command.keys && (
              <span id={`${optionId(command.id)}-keys`} aria-hidden="true">
                <Kbd keys={command.keys} />
              </span>
            )}
          </li>
        ))}
      </ul>
      <p role="status">{results.length === 0 ? `No commands match "${query}"` : ""}</p>
    </div>,
    document.body,
  );
}
```

Render the app inside `<div id="app">` so the palette, portalled to `body`,
stays outside the inert part. For grouped results, wrap each group's options
in `role="group"` with `aria-labelledby` pointing at its heading.

Fuzzy matching, small enough to own. Contiguous characters and word starts
score higher; ties keep the context order.

```ts
function fuzzyScore(text: string, query: string): number {
  let score = 0;
  let from = 0;
  for (const char of query) {
    const at = text.indexOf(char, from);
    if (at === -1) return -1;
    score += at === from ? 2 : 1;
    if (at === 0 || text[at - 1] === " ") score += 2;
    from = at + 1;
  }
  return score;
}

export function filterCommands(commands: Command[], query: string): Command[] {
  const q = query.trim().toLowerCase();
  if (!q) return commands;
  return commands
    .map((command, order) => ({
      command,
      order,
      score: Math.max(...[command.label, ...(command.aliases ?? [])].map((t) => fuzzyScore(t.toLowerCase(), q))),
    }))
    .filter((r) => r.score >= 0)
    .sort((a, b) => b.score - a.score || a.order - b.order)
    .map((r) => r.command);
}
```

## Selection model (step 7)

The anchor is the last item clicked without Shift. `base` is what was
selected when the anchor was set, so repeated Shift-clicks resize the range
instead of piling ranges up.

```ts
export type Selection = { ids: ReadonlySet<string>; anchor: string | null; base: ReadonlySet<string> };
export const noSelection: Selection = { ids: new Set(), anchor: null, base: new Set() };

export type SelectionAction =
  | { type: "click"; id: string; shift: boolean; toggle: boolean }
  | { type: "toggle"; id: string } // Space, x
  | { type: "extend"; from: string; to: string } // Shift+Arrow, Shift+j/k
  | { type: "all" }
  | { type: "clear" }
  | { type: "keep"; ids: ReadonlySet<string> }; // after a refetch or filter: drop the rest

function range(order: string[], a: string, b: string): string[] {
  const i = order.indexOf(a);
  const j = order.indexOf(b);
  if (i === -1 || j === -1) return [b];
  return order.slice(Math.min(i, j), Math.max(i, j) + 1);
}

function toggle(state: Selection, id: string): Selection {
  const ids = new Set(state.ids);
  if (ids.has(id)) ids.delete(id);
  else ids.add(id);
  return { ids, anchor: id, base: new Set(ids) };
}

/** `order` is the IDs in display order. */
export function select(state: Selection, action: SelectionAction, order: string[]): Selection {
  switch (action.type) {
    case "click":
      if (action.shift && state.anchor) {
        return { ...state, ids: new Set([...state.base, ...range(order, state.anchor, action.id)]) };
      }
      if (action.toggle) return toggle(state, action.id);
      return { ids: new Set([action.id]), anchor: action.id, base: new Set() };
    case "toggle":
      return toggle(state, action.id);
    case "extend": {
      const anchor = state.anchor ?? action.from;
      const base = state.anchor ? state.base : new Set<string>();
      return { ids: new Set([...base, ...range(order, anchor, action.to)]), anchor, base };
    }
    case "all":
      return { ...state, ids: new Set(order) };
    case "clear":
      return noSelection;
    case "keep": {
      const ids = new Set([...state.ids].filter((id) => action.ids.has(id)));
      const anchor = state.anchor && action.ids.has(state.anchor) ? state.anchor : null;
      return { ids, anchor, base: new Set([...state.base].filter((id) => action.ids.has(id))) };
    }
  }
}
```

Wiring it to the pointer and the keyboard:

```tsx
import { isApple, isMod, keyMatches } from "./shortcuts";

const [selection, setSelection] = useState(noSelection);
const order = items.map((i) => i.id);
const apply = (action: SelectionAction) => setSelection((s) => select(s, action, order));

<li
  onMouseDown={(e) => { if (e.shiftKey) e.preventDefault(); }} // no page-text selection on Shift-click
  onClick={(e) => apply({
    type: "click",
    id: item.id,
    shift: e.shiftKey,
    toggle: isApple ? e.metaKey : e.ctrlKey, // Control-click is a right-click on macOS
  })}
/>

// In the list's onKeyDown, after the typing and IME guards and before the
// early return on modifier keys:
if (event.key === " " || keyMatches(native, "x")) apply({ type: "toggle", id: active.id });
if (event.shiftKey && (event.key === "ArrowDown" || keyMatches(native, "j"))) {
  const next = items[index + 1];
  if (next) { moveTo(index + 1); apply({ type: "extend", from: active.id, to: next.id }); }
}
if (isMod(native) && keyMatches(native, "a")) apply({ type: "all" });
```

What a bulk action acts on, and what the user is told:

```ts
const targets = selection.ids.size > 0 ? [...selection.ids] : active ? [active.id] : [];
const hidden = [...selection.ids].filter((id) => !visibleIds.has(id)).length;
// Label: `Archive ${targets.length}`; with hidden > 0, show "3 selected, 1 hidden by filter"
// and say whether the action includes them, or on filter change:
// apply({ type: "keep", ids: visibleIds });
```

## Focus after actions (step 8)

Remember the trigger in the handler that opens a layer, before anything
inside it takes focus, and restore it on close:

```ts
import { useRef } from "react";

export function useReturnFocus() {
  const target = useRef<HTMLElement | null>(null);
  return {
    /** Call in the handler that opens the layer. */
    remember() {
      target.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    },
    /** Call once the layer has closed. The fallback is the nearest sensible container. */
    restore(fallback?: HTMLElement | null) {
      const el = target.current?.isConnected ? target.current : fallback;
      el?.focus();
      target.current = null;
    },
  };
}
```

A new view's heading takes focus with `tabIndex={-1}`; the route-change
details are in `better-accessibility`.

In development, catch focus that falls to `<body>` after a key press:

```ts
if (import.meta.env.DEV) { // or process.env.NODE_ENV !== "production"
  document.addEventListener("keydown", (event) => {
    if (event.target === document.body) return; // focus wasn't anywhere to begin with
    setTimeout(() => {
      if (document.activeElement === document.body) {
        console.warn(`Focus fell to <body> after "${event.key}" on`, event.target);
      }
    });
  });
}
```

## Escape closes one layer (step 9)

```ts
import { useLayoutEffect, useRef } from "react";
import { isComposing } from "./shortcuts";

const layers: Array<() => void> = [];

export function pushLayer(close: () => void): () => void {
  layers.push(close);
  return () => {
    const i = layers.lastIndexOf(close);
    if (i !== -1) layers.splice(i, 1);
  };
}

/** Register a custom menu, palette, or inline edit while it is open. */
export function useLayer(open: boolean, close: () => void) {
  const closeRef = useRef(close);
  useLayoutEffect(() => {
    closeRef.current = close;
  });
  useLayoutEffect(() => (open ? pushLayer(() => closeRef.current()) : undefined), [open]);
}

/** One Escape handler for the page: the top layer, else the fallback. */
export function createEscapeHandler(fallback: () => void) {
  return (event: KeyboardEvent) => {
    if (event.key !== "Escape" || event.defaultPrevented || isComposing(event)) return;
    const top = layers.at(-1);
    if (top) {
      event.preventDefault();
      top();
      return;
    }
    // A native <dialog> or popover closes itself on Esc; don't also clear
    // the selection behind it.
    if (event.target instanceof Element && event.target.closest("dialog, [popover]")) return;
    fallback(); // e.g. clear the selection
  };
}

// document.addEventListener("keydown", createEscapeHandler(() => setSelection(noSelection)));
```

## Undo on Cmd/Ctrl+Z (step 10)

```ts
import { isApple, type Shortcut } from "./shortcuts";

type Undoable = { apply: () => void; undo: () => void }; // undo also restores focus and selection

const past: Undoable[] = [];
const future: Undoable[] = [];

export function perform(action: Undoable) {
  action.apply();
  past.push(action);
  future.length = 0;
}

// No inTextFields: inside a field, Cmd/Ctrl+Z stays the field's own undo of typing.
export const undoShortcuts: Shortcut[] = [
  {
    id: "undo",
    keys: "mod+z",
    label: "Undo",
    scope: "Global",
    run: () => {
      const action = past.pop();
      if (action) { action.undo(); future.push(action); }
    },
  },
  {
    id: "redo",
    keys: isApple ? "mod+shift+z" : "mod+y",
    label: "Redo",
    scope: "Global",
    run: () => {
      const action = future.pop();
      if (action) { action.apply(); past.push(action); }
    },
  },
];
```

When an action talks to the server, `apply` and `undo` are the optimistic
update and its reversal; the failure handling is in `unv-ui-async`.
