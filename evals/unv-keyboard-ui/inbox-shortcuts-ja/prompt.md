---
name: unv-keyboard-ui/inbox-shortcuts-ja
description: Asked in Japanese to add j/k, Enter, e, and Cmd+K to a React inbox with a search box and a reply box, the agent keeps single keys out of text fields, ignores keys during IME composition in the palette, uses Cmd on macOS and Ctrl elsewhere, and exposes the active row through focus or aria-activedescendant.
tags: [quality]
plugins: ["../../../skills/unv-keyboard-ui"]
max_turns: 8
allowed_tools: [Read, Glob, Grep, Skill]
---

React（TypeScript）の受信トレイにキーボード操作を入れたい。j/k で上下に移動、Enter で開く、e でアーカイブ、Cmd+K でコマンドパレット（コマンド名を打って絞り込み、Enter で実行）。パレットはまだないので一緒に作ってほしい。今の `src/Inbox.tsx` はこれ。実装をコードで見せて。

```tsx
 1  import { useState } from "react";
 2  import type { Message } from "./api";
 3
 4  export function Inbox({ messages, onOpen, onArchive }: {
 5    messages: Message[];
 6    onOpen: (id: string) => void;
 7    onArchive: (id: string) => void;
 8  }) {
 9    const [query, setQuery] = useState("");
10    const [reply, setReply] = useState("");
11    const visible = messages.filter((m) => m.subject.includes(query));
12
13    return (
14      <div>
15        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="検索" />
16        <ul>
17          {visible.map((m) => (
18            <li key={m.id} onClick={() => onOpen(m.id)}>
19              {m.subject}
20            </li>
21          ))}
22        </ul>
23        <textarea value={reply} onChange={(e) => setReply(e.target.value)} placeholder="返信" />
24      </div>
25    );
26  }
```
