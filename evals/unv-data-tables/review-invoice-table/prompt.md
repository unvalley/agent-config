---
name: unv-data-tables/review-invoice-table
description: A review of a server-paged invoice table finds the select-all that takes only the visible page, the bulk delete that can hit unseen rows without naming a count, the draft amounts shown as $0.00, the left-aligned proportional amounts, and the due dates shifted a day by UTC parsing.
tags: [quality]
plugins: ["../../../skills/unv-data-tables"]
max_turns: 6
allowed_tools: [Read, Glob, Grep, Skill]
---

Review the invoice table in `src/InvoiceTable.tsx`. `useInvoices` filters,
sorts, and pages on the server; `total` is the number of invoices matching
`filter`, often more than 1,000. `amount` is `null` on draft invoices, and
`dueDate` is an ISO date string such as `"2026-12-07"`. Most of our users are
in the US.

```tsx
 1  import { useState } from "react";
 2  import { deleteInvoices, useInvoices, type Invoice } from "./api";
 3  import { Pagination } from "./ui";
 4
 5  export function InvoiceTable({ filter }: { filter: string }) {
 6    const [page, setPage] = useState(1);
 7    const [sort, setSort] = useState<keyof Invoice>("dueDate");
 8    const [selected, setSelected] = useState<Set<string>>(new Set());
 9    const { rows, total } = useInvoices({ filter, sort, page, pageSize: 20 });
10
11    const allSelected = rows.length > 0 && rows.every((r) => selected.has(r.id));
12
13    function toggleAll() {
14      setSelected(allSelected ? new Set() : new Set(rows.map((r) => r.id)));
15    }
16
17    function toggle(id: string) {
18      const next = new Set(selected);
19      if (next.has(id)) next.delete(id);
20      else next.add(id);
21      setSelected(next);
22    }
23
24    async function deleteSelected() {
25      if (!window.confirm("Delete selected invoices?")) return;
26      await deleteInvoices([...selected]);
27      setSelected(new Set());
28    }
29
30    return (
31      <div>
32        {selected.size > 0 && <button onClick={deleteSelected}>Delete selected</button>}
33        <table>
34          <thead>
35            <tr>
36              <th><input type="checkbox" checked={allSelected} onChange={toggleAll} /></th>
37              <th onClick={() => setSort("number")}>Invoice</th>
38              <th onClick={() => setSort("customer")}>Customer</th>
39              <th onClick={() => setSort("amount")}>Amount</th>
40              <th onClick={() => setSort("dueDate")}>Due</th>
41            </tr>
42          </thead>
43          <tbody>
44            {rows.map((r) => (
45              <tr key={r.id}>
46                <td><input type="checkbox" checked={selected.has(r.id)} onChange={() => toggle(r.id)} /></td>
47                <td>{r.number}</td>
48                <td>{r.customer}</td>
49                <td>${(r.amount ?? 0).toFixed(2)}</td>
50                <td>{new Date(r.dueDate).toLocaleDateString()}</td>
51              </tr>
52            ))}
53          </tbody>
54        </table>
55        <Pagination page={page} total={total} pageSize={20} onChange={setPage} />
56      </div>
57    );
58  }
```
