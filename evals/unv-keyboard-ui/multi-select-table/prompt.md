---
name: unv-keyboard-ui/multi-select-table
description: Asked to add multi-select and bulk archive to a filtered issues table, the agent gives keyboard toggle and range selection that stays out of the filter input, uses Shift-click from an anchor and Cmd-click on macOS or Ctrl-click elsewhere, deals with selected rows the filter hides, and says where focus goes after the archive.
tags: [quality]
plugins: ["../../../skills/unv-keyboard-ui"]
max_turns: 8
allowed_tools: [Read, Glob, Grep, Skill]
---

Our issues table needs multi-select so people can archive several issues at
once, with the mouse and from the keyboard. `api.archiveIssues(ids)` exists.
Here is `src/IssueTable.tsx`. Show me the implementation.

```tsx
 1  import { useState } from "react";
 2  import { api, type Issue } from "./api";
 3
 4  export function IssueTable({ issues, onOpen }: {
 5    issues: Issue[];
 6    onOpen: (id: string) => void;
 7  }) {
 8    const [filter, setFilter] = useState("");
 9    const visible = issues.filter((i) => i.title.toLowerCase().includes(filter.toLowerCase()));
10
11    return (
12      <section>
13        <input value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Filter issues" />
14        <table>
15          <tbody>
16            {visible.map((issue) => (
17              <tr key={issue.id} onClick={() => onOpen(issue.id)}>
18                <td>{issue.title}</td>
19                <td>{issue.status}</td>
20              </tr>
21            ))}
22          </tbody>
23        </table>
24      </section>
25    );
26  }
```
