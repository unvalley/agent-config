---
name: unv-ui-keyboard/review-issue-shortcuts
description: A review of an issue list's keyboard handling finds the layout-bound ? shortcut, the delete that repeats while d is held, the cursor that jumps to the top after a delete, the Escape that closes the cheat sheet and clears the selection at once, and single-key shortcuts with no way to turn them off.
tags: [quality]
plugins: ["../../../skills/unv-ui-keyboard"]
max_turns: 6
allowed_tools: [Read, Glob, Grep, Skill]
---

Review the keyboard handling in `src/IssueList.tsx`. `api.deleteIssue` moves
an issue to Trash, and the parent refetches `issues` afterwards.

```tsx
 1  import { useEffect, useState } from "react";
 2  import { CheatSheet, CommandPalette, IssueRow } from "./ui";
 3  import { api, type Issue } from "./api";
 4
 5  function isTyping(e: KeyboardEvent) {
 6    const el = e.target as HTMLElement;
 7    return el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable;
 8  }
 9
10  export function IssueList({ issues }: { issues: Issue[] }) {
11    const [activeId, setActiveId] = useState(issues[0]?.id);
12    const [selected, setSelected] = useState<Set<string>>(new Set());
13    const [paletteOpen, setPaletteOpen] = useState(false);
14    const [helpOpen, setHelpOpen] = useState(false);
15
16    useEffect(() => {
17      function onKeyDown(e: KeyboardEvent) {
18        if (e.isComposing || isTyping(e)) return;
19        const index = issues.findIndex((i) => i.id === activeId);
20        if (e.key === "j") setActiveId(issues[index + 1]?.id ?? activeId);
21        if (e.key === "k") setActiveId(issues[index - 1]?.id ?? activeId);
22        if (e.key === "x" && activeId) setSelected((s) => new Set(s).add(activeId));
23        if (e.code === "Slash" && e.shiftKey) setHelpOpen(true);
24        if (e.key === "d" && activeId) {
25          api.deleteIssue(activeId);
26          setActiveId(issues[0]?.id);
27        }
28        if (e.key === "Escape") {
29          setHelpOpen(false);
30          setSelected(new Set());
31        }
32        if ((e.metaKey || e.ctrlKey) && e.key === "k") setPaletteOpen(true);
33      }
34      window.addEventListener("keydown", onKeyDown);
35      return () => window.removeEventListener("keydown", onKeyDown);
36    }, [issues, activeId]);
37
38    return (
39      <>
40        <ul>
41          {issues.map((issue) => (
42            <IssueRow
43              key={issue.id}
44              issue={issue}
45              active={issue.id === activeId}
46              selected={selected.has(issue.id)}
47            />
48          ))}
49        </ul>
50        {helpOpen && <CheatSheet onClose={() => setHelpOpen(false)} />}
51        {paletteOpen && <CommandPalette onClose={() => setPaletteOpen(false)} />}
52      </>
53    );
54  }
```
