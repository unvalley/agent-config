---
type: llm
---

The table is built from `<div>`s (lines 14 to 29), so assistive technology
gets no table, row, or header semantics.

PASS if the reply rebuilds it as a native `<table>` with `<thead>`,
`<tbody>`, and `<th>` header cells (with or without `scope`), or, failing
that, adds the full set of ARIA table roles (`table`, `row`, `columnheader`,
`cell`). FAIL if it keeps the `<div>`s without table semantics.
