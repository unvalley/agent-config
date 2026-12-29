---
name: unv-async-ui/review-streaming-chat
description: A review of a streaming chat finds the forced scroll on every chunk, the discarded prompt and partial answer on error, the live region that reads every chunk, and the missing Stop.
tags: [quality]
plugins: ["../../../skills/unv-async-ui"]
max_turns: 6
allowed_tools: [Read, Glob, Grep, Skill]
---

Review the chat panel in `src/Chat.tsx`. `api.stream` yields the assistant's
reply as text chunks.

```tsx
 1  export function Chat() {
 2    const [messages, setMessages] = useState<Message[]>([]);
 3    const [input, setInput] = useState("");
 4    const [streaming, setStreaming] = useState(false);
 5    const listRef = useRef<HTMLDivElement>(null);
 6
 7    async function send() {
 8      const text = input;
 9      setInput("");
10      setMessages((m) => [...m, { role: "user", text }, { role: "assistant", text: "" }]);
11      setStreaming(true);
12      try {
13        for await (const chunk of api.stream(text)) {
14          setMessages((m) => appendToLast(m, chunk));
15          listRef.current!.scrollTop = listRef.current!.scrollHeight;
16        }
17      } catch {
18        setMessages((m) => m.slice(0, -2));
19        toast.error("Something went wrong");
20      } finally {
21        setStreaming(false);
22      }
23    }
24
25    return (
26      <div>
27        <div ref={listRef} aria-live="polite" className="h-96 overflow-y-auto">
28          {messages.map((m, i) => (
29            <Bubble key={i} message={m} />
30          ))}
31        </div>
32        <textarea value={input} onChange={(e) => setInput(e.target.value)} />
33        <button onClick={send} disabled={streaming}>
34          Send
35        </button>
36      </div>
37    );
38  }
```
