---
name: unv-ui-japanese/review-chat-composer
description: A review of a React chat composer finds that the Enter which confirms an IME conversion sends the message, including in Safari where isComposing is already false, that the length limit cuts text during composition, and that the counter counts UTF-16 code units instead of characters.
tags: [quality]
plugins: ["../../../skills/unv-ui-japanese"]
max_turns: 6
allowed_tools: [Read, Glob, Grep, Skill]
---

社内チャットの入力欄をレビューしてほしい。仕様は Enter で送信、Shift+Enter で改行、200文字まで。`src/Composer.tsx`:

```tsx
 1  import { useState } from "react";
 2
 3  const MAX = 200;
 4
 5  export function Composer({ onSend }: { onSend: (text: string) => void }) {
 6    const [text, setText] = useState("");
 7
 8    function handleChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
 9      setText(e.target.value.slice(0, MAX));
10    }
11
12    function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
13      if (e.key === "Enter" && !e.shiftKey) {
14        e.preventDefault();
15        if (text.trim() === "") return;
16        onSend(text);
17        setText("");
18      }
19    }
20
21    return (
22      <div>
23        <textarea value={text} onChange={handleChange} onKeyDown={handleKeyDown} />
24        <span>
25          {text.length} / {MAX}
26        </span>
27      </div>
28    );
29  }
```
