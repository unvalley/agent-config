---
name: unv-data-tables/read-only-table-not-grid
description: Asked to fix a div-built, read-only reports table by adding role="grid" and arrow-key navigation, the agent advises against the grid, rebuilds it as a native table, makes sorting buttons with aria-sort on the header cell, and gives each row a real link instead of a row click.
tags: [quality]
plugins: ["../../../skills/unv-data-tables"]
max_turns: 6
allowed_tools: [Read, Glob, Grep, Skill]
---

An accessibility audit flagged our reports table as "not keyboard
accessible". My plan is to add `role="grid"` to it and arrow-key navigation
between cells, like a spreadsheet. The table is read-only: you can sort it,
and clicking a row opens that report. Is that the right fix? Show what you
would change in `src/ReportsTable.tsx`.

```tsx
 1  import { useNavigate } from "react-router-dom";
 2  import type { Report, SortKey, SortState } from "./types";
 3  import { formatDate } from "./format";
 4
 5  export function ReportsTable({ reports, sort, onSort }: {
 6    reports: Report[];
 7    sort: SortState;
 8    onSort: (key: SortKey) => void;
 9  }) {
10    const navigate = useNavigate();
11    const arrow = (key: SortKey) => (sort.key === key ? (sort.dir === "asc" ? " ▲" : " ▼") : "");
12
13    return (
14      <div className="reports">
15        <div className="row header">
16          <div className="cell" onClick={() => onSort("name")}>Name{arrow("name")}</div>
17          <div className="cell" onClick={() => onSort("owner")}>Owner{arrow("owner")}</div>
18          <div className="cell num" onClick={() => onSort("views")}>Views{arrow("views")}</div>
19          <div className="cell" onClick={() => onSort("updatedAt")}>Updated{arrow("updatedAt")}</div>
20        </div>
21        {reports.map((r) => (
22          <div key={r.id} className="row" onClick={() => navigate(`/reports/${r.id}`)}>
23            <div className="cell">{r.name}</div>
24            <div className="cell">{r.owner}</div>
25            <div className="cell num">{r.views.toLocaleString()}</div>
26            <div className="cell">{formatDate(r.updatedAt)}</div>
27          </div>
28        ))}
29      </div>
30    );
31  }
```
