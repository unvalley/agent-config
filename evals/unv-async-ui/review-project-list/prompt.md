---
name: unv-async-ui/review-project-list
description: A review of a hand-fetched list finds that loading and failure look empty, that a filter change blanks the list, the race between filters, the optimistic removal with no rollback, and the confirm on a reversible archive.
tags: [quality]
plugins: ["../../../skills/unv-async-ui"]
max_turns: 6
allowed_tools: [Read, Glob, Grep, Skill]
---

Review this component in `src/ProjectList.tsx`. Archived projects can be
restored from Settings → Archive.

```tsx
 1  import { useEffect, useState } from "react";
 2  import { api, type Project } from "./api";
 3  import { EmptyState, Spinner } from "./ui";
 4
 5  export function ProjectList({ filter }: { filter: string }) {
 6    const [projects, setProjects] = useState<Project[]>([]);
 7    const [loading, setLoading] = useState(false);
 8
 9    useEffect(() => {
10      setLoading(true);
11      api
12        .listProjects(filter)
13        .then(setProjects)
14        .finally(() => setLoading(false));
15    }, [filter]);
16
17    async function archive(id: string) {
18      if (!window.confirm("Are you sure?")) return;
19      setProjects((ps) => ps.filter((p) => p.id !== id));
20      await api.archiveProject(id);
21    }
22
23    if (loading) return <Spinner />;
24    if (projects.length === 0) return <EmptyState title="No projects yet" />;
25
26    return (
27      <ul>
28        {projects.map((p) => (
29          <li key={p.id}>
30            {p.name}
31            <button onClick={() => archive(p.id)}>Archive</button>
32          </li>
33        ))}
34      </ul>
35    );
36  }
```
