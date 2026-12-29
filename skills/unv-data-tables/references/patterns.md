# Patterns

Code for the rules in [SKILL.md](../SKILL.md). Plain HTML and CSS where they
are enough, React where state is involved, TanStack Table and Virtual where a
library helps. Adapt the shape to the project's own components rather than
adding a library for one pattern.

## Table markup (step 14)

```html
<div class="table-scroll" role="region" aria-labelledby="invoices-caption" tabindex="0">
  <table class="data-table">
    <caption id="invoices-caption">
      Invoices
      <span class="sr-only">, column headers with buttons are sortable</span>
    </caption>
    <colgroup>
      <col class="col-select" />
      <col class="col-id" />
      <col />
      <col class="col-amount" />
      <col class="col-date" />
    </colgroup>
    <thead>
      <tr>
        <th scope="col"><input type="checkbox" aria-label="Select all on this page" /></th>
        <th scope="col" aria-sort="ascending"><button type="button">Invoice …</button></th>
        <th scope="col">Customer</th>
        <th scope="col" class="num"><button type="button">Amount (USD) …</button></th>
        <th scope="col">Due</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><input type="checkbox" aria-label="Select INV-1043" /></td>
        <th scope="row"><a href="/invoices/1043">INV-1043</a></th>
        <td>Acme Corp</td>
        <td class="num">1,284.50</td>
        <td><time datetime="2026-12-07">Dec 7, 2026</time></td>
      </tr>
    </tbody>
    <tfoot>
      <tr>
        <td></td>
        <th scope="row" colspan="2">Total, 18 of 20 matching (2 drafts have no amount)</th>
        <td class="num">23,912.00</td>
        <td></td>
      </tr>
    </tfoot>
  </table>
</div>
```

`.sr-only` is the usual visually hidden utility; `better-accessibility`
has one if the project doesn't.

## Sticky header and frozen first columns (step 6)

```css
.table-scroll {
  --col-select: 2.75rem; /* set here: the table inherits them, and scroll-padding needs them */
  --col-id: 9rem;
  max-block-size: 70vh; /* scrolls on both axes, so the header sticks inside it */
  overflow: auto;
  /* keep focused cells clear of the sticky parts (WCAG 2.4.11, technique C43) */
  scroll-padding-block-start: var(--table-header-height, 2.5rem);
  scroll-padding-inline-start: calc(var(--col-select) + var(--col-id));
}

.data-table {
  inline-size: 100%;
  min-inline-size: 48rem; /* scroll sideways instead of squeezing columns */
  table-layout: fixed; /* the sticky offsets below assume these exact column widths */
  border-collapse: separate; /* collapsed borders stay with the table, not the sticky cell */
  border-spacing: 0;
}

.data-table :is(th, td) {
  background: var(--surface); /* opaque, or scrolled rows show through */
  border-block-end: 1px solid var(--rule);
}

/* header row */
.data-table thead th {
  position: sticky;
  inset-block-start: 0;
  z-index: 2;
}

/* frozen columns: checkbox, then the identifying cell */
.data-table :is(tbody, tfoot) tr > :nth-child(-n + 2),
.data-table thead th:nth-child(-n + 2) {
  position: sticky;
}
.data-table tr > :nth-child(1) { inset-inline-start: 0; }
.data-table tr > :nth-child(2) {
  inset-inline-start: var(--col-select);
  box-shadow: inset -1px 0 0 var(--rule); /* edge of the frozen area */
}
.data-table :is(tbody, tfoot) tr > :nth-child(-n + 2) { z-index: 1; }

/* the corner sits above both */
.data-table thead th:nth-child(-n + 2) { z-index: 3; }

.col-select { inline-size: var(--col-select); }
.col-id { inline-size: var(--col-id); }
```

- `inset-inline-start` freezes the columns on the right in a right-to-left
  table. The edge shadow is physical, so mirror it under `:dir(rtl)`.
- Measure the header height once and set `--table-header-height`, or hard
  code it if the header never wraps.
- If the page itself must scroll vertically (no fixed-height wrapper), the
  header can't stick to the page while the wrapper scrolls sideways. Drop
  the wrapper on wide screens, or accept a header that scrolls away there.

## Number cells (steps 2 and 3)

```css
.num {
  text-align: right; /* not end: digits run left to right in RTL text too */
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

/* sort icon on the left, so the label's right edge lines up with the numbers */
th.num > button {
  display: inline-flex;
  flex-direction: row-reverse;
  gap: 0.25em;
}
```

```tsx
// One formatter per column, unit in the header: "Amount (USD)".
const amountFormat = new Intl.NumberFormat(locale, {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function AmountCell({ value }: { value: number | null }) {
  if (value == null) {
    return (
      <td className="num">
        <span aria-hidden="true">—</span>
        <span className="sr-only">No amount</span>
      </td>
    );
  }
  return <td className="num">{amountFormat.format(value)}</td>;
}
```

Never `(value ?? 0).toFixed(2)`: it turns a missing value into a real-looking
zero and drops the grouping separators.

## Formatting with Intl (steps 3 and 4)

Outputs below are from Node 26; check them in the browsers you support.

```ts
const n = (locale: string, value: number, options?: Intl.NumberFormatOptions) =>
  new Intl.NumberFormat(locale, options).format(value);

n("en-US", 1234567.891);                                   // "1,234,567.891"
n("de-DE", 1234567.891);                                   // "1.234.567,891"
n("en-IN", 1234567.891);                                   // "12,34,567.891"
n("en-US", 1234.5, { style: "currency", currency: "USD" }); // "$1,234.50"
n("ja-JP", 1234.5, { style: "currency", currency: "JPY" }); // "￥1,235" (yen has no minor unit)
n("en-US", -1234.5, { style: "currency", currency: "USD", currencySign: "accounting" }); // "($1,234.50)"
n("en-US", 0.1234, { style: "percent", minimumFractionDigits: 1, maximumFractionDigits: 1 }); // "12.3%"
n("en-US", 0.05, { style: "percent", signDisplay: "exceptZero" }); // "+5%"
n("en-US", 12.5, { style: "unit", unit: "megabyte" });     // "12.5 MB"

// Compact: rough sizes only. Two significant digits by default.
n("en-US", 1284567, { notation: "compact" });              // "1.3M"
n("en-US", 999999, { notation: "compact" });               // "1M"
n("ja-JP", 12345, { notation: "compact" });                // "1.2万"
```

```ts
const due = new Date("2026-12-07"); // date-only: parsed as UTC midnight

due.toLocaleDateString("en-US"); // "12/6/2026" in New York: the previous day
new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" }).format(due); // "Dec 7, 2026"

// Timestamps: pick the zone on purpose and say which.
const createdFormat = new Intl.DateTimeFormat("ja-JP", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Tokyo", // the business's zone, named in the header: "作成日時 (JST)"
});
createdFormat.format(new Date("2026-12-07T23:30:00Z")); // "2026/12/08 8:30"

// Or put the zone in each value. timeStyle "long" includes it.
new Intl.DateTimeFormat("ja-JP", {
  dateStyle: "medium",
  timeStyle: "long",
  timeZone: "Asia/Tokyo",
}).format(new Date("2026-12-07T23:30:00Z")); // "2026/12/08 8:30:00 JST"

new Intl.DateTimeFormat("en-US", {
  year: "numeric", month: "short", day: "numeric",
  hour: "numeric", minute: "2-digit",
  timeZone: "Asia/Tokyo", timeZoneName: "short",
}).format(new Date("2026-12-07T23:30:00Z")); // "Dec 8, 2026, 8:30 AM GMT+9"
```

Mixing `dateStyle` or `timeStyle` with component options such as `month`
or `timeZoneName` throws a `TypeError`.

## Sortable header (step 7)

```tsx
type Dir = "ascending" | "descending";
type Sort<K extends string> = { key: K; dir: Dir };

function SortableHeader<K extends string>({
  column, label, sort, onSort, numeric = false,
}: {
  column: K;
  label: string;
  sort: Sort<K>;
  onSort: (column: K) => void;
  numeric?: boolean;
}) {
  const active = sort.key === column;
  return (
    <th scope="col" aria-sort={active ? sort.dir : undefined} className={numeric ? "num" : undefined}>
      <button type="button" onClick={() => onSort(column)}>
        {label}
        <span aria-hidden="true">{active ? (sort.dir === "ascending" ? "▲" : "▼") : "♢"}</span>
      </button>
    </th>
  );
}
```

- `aria-sort` sits on the `<th>` of the sorted column only. The other
  headers have no `aria-sort` at all.
- Keep the same button element across renders (a stable `key`), so focus
  stays on it after the sort.

```ts
// The first click sorts in the direction people look for; the next reverses it.
const firstDir: Record<InvoiceKey, Dir> = {
  number: "ascending",
  customer: "ascending",
  amount: "descending",
  dueDate: "ascending",
};

function nextSort(current: Sort<InvoiceKey>, key: InvoiceKey): Sort<InvoiceKey> {
  if (current.key !== key) return { key, dir: firstDir[key] };
  return { key, dir: current.dir === "ascending" ? "descending" : "ascending" };
}

const collator = new Intl.Collator(locale, { numeric: true }); // "file2" before "file10"

function compareInvoices(a: Invoice, b: Invoice, { key, dir }: Sort<InvoiceKey>): number {
  const x = a[key];
  const y = b[key];
  if (x == null || y == null) {
    if (x == null && y == null) return compareIds(a, b);
    return x == null ? 1 : -1; // missing last, in both directions
  }
  const order =
    typeof x === "number" && typeof y === "number"
      ? x - y // dates are stored as epoch milliseconds
      : collator.compare(String(x), String(y));
  return (dir === "ascending" ? order : -order) || compareIds(a, b);
}

const compareIds = (a: Invoice, b: Invoice) => collator.compare(a.number, b.number);
```

On the server, end every `ORDER BY` with a unique column, or `LIMIT` and
`OFFSET` pages can repeat or skip rows:

```sql
SELECT * FROM invoices
WHERE status = $1
ORDER BY due_date DESC NULLS LAST, id DESC
LIMIT 20 OFFSET $2;
```

## Selection that knows its scope (step 9)

```ts
type Selection =
  | { kind: "ids"; ids: ReadonlySet<string> } // rows the user ticked, on any page
  | { kind: "allMatching"; query: InvoiceQuery; total: number; except: ReadonlySet<string> };

const none: Selection = { kind: "ids", ids: new Set() };

function isSelected(s: Selection, id: string) {
  return s.kind === "ids" ? s.ids.has(id) : !s.except.has(id);
}

function selectedCount(s: Selection) {
  return s.kind === "ids" ? s.ids.size : s.total - s.except.size;
}

function toggleRow(s: Selection, id: string, on: boolean): Selection {
  const flip = (set: ReadonlySet<string>, add: boolean) => {
    const next = new Set(set);
    if (add) next.add(id);
    else next.delete(id);
    return next;
  };
  return s.kind === "ids"
    ? { ...s, ids: flip(s.ids, on) }
    : { ...s, except: flip(s.except, !on) };
}

// Header checkbox: adds or removes this page's rows, and leaves other pages alone.
function togglePage(s: Selection, pageIds: string[], on: boolean): Selection {
  return pageIds.reduce((acc, id) => toggleRow(acc, id, on), s);
}
```

```tsx
function HeaderCheckbox({ selection, pageIds, onChange }: {
  selection: Selection;
  pageIds: string[];
  onChange: (next: Selection) => void;
}) {
  const ref = useRef<HTMLInputElement>(null);
  const onPage = pageIds.filter((id) => isSelected(selection, id)).length;
  const all = pageIds.length > 0 && onPage === pageIds.length;
  const some = onPage > 0 && !all;

  useEffect(() => {
    if (ref.current) ref.current.indeterminate = some; // no HTML attribute for this state
  }, [some]);

  return (
    <input
      ref={ref}
      type="checkbox"
      aria-label="Select all on this page"
      checked={all}
      onChange={() => onChange(togglePage(selection, pageIds, !all))}
    />
  );
}

function BulkBar({ selection, pageIds, total, query, onChange, onDelete }: {
  selection: Selection;
  pageIds: string[];
  total: number;
  query: InvoiceQuery;
  onChange: (next: Selection) => void;
  onDelete: () => void;
}) {
  const count = selectedCount(selection);
  if (count === 0) return null;
  const fmt = (v: number) => v.toLocaleString(locale);
  const shown = pageIds.filter((id) => isSelected(selection, id)).length;
  const pageFullySelected = pageIds.length > 0 && shown === pageIds.length;

  return (
    <div className="bulk-bar">
      <p role="status">
        {selection.kind === "allMatching"
          ? `${fmt(count)} of ${fmt(selection.total)} matching invoices selected.`
          : `${fmt(count)} selected${count > shown ? `, ${fmt(count - shown)} not shown` : ""}.`}
      </p>
      {selection.kind === "ids" && pageFullySelected && total > count && (
        <button type="button" onClick={() => onChange({ kind: "allMatching", query, total, except: new Set() })}>
          Select all {fmt(total)} matching invoices
        </button>
      )}
      <button type="button" onClick={onDelete}>Delete {fmt(count)} invoices</button>
      <button type="button" onClick={() => onChange(none)}>Clear selection</button>
    </div>
  );
}
```

Send the scope, not a guess. "All matching" sends the query, so rows beyond
the loaded page are included without fetching their IDs, and the expected
count, so the server can reject a count mismatch. Two sets can have the
same size. For destructive actions that must target the exact set the user
reviewed, bind the request to a server-side snapshot and reject stale ones.

```ts
function deleteSelected(s: Selection) {
  return s.kind === "ids"
    ? api.deleteInvoices({ ids: [...s.ids] })
    : api.deleteInvoices({
        query: s.query,
        except: [...s.except],
        expectedCount: s.total - s.except.size,
      });
  // The response says how many rows were deleted and which failed, and why.
}
```

Clear query-based selection when filters change. If you preserve explicit
IDs, report how many are hidden. Never apply the old query's exclusions to
the new rows.

```ts
useEffect(() => {
  setSelection(none); // queryKey covers filters and search, excluding the page
}, [queryKey]);
```

### Shift-click range

```ts
const anchor = useRef<string | null>(null);

function onRowCheckbox(event: React.ChangeEvent<HTMLInputElement>, id: string, orderedIds: string[]) {
  const on = event.currentTarget.checked;
  const shift = (event.nativeEvent as MouseEvent).shiftKey; // React passes the click as nativeEvent
  const from = anchor.current ? orderedIds.indexOf(anchor.current) : -1;
  const to = orderedIds.indexOf(id);

  if (shift && from !== -1) {
    const [start, end] = from < to ? [from, to] : [to, from];
    setSelection((s) => togglePage(s, orderedIds.slice(start, end + 1), on));
  } else {
    setSelection((s) => toggleRow(s, id, on));
  }
  anchor.current = id;
}
```

`orderedIds` is the current display order, after sorting and filtering.

### With TanStack Table

- Row IDs default to `row.index`, and selection state is keyed by row ID.
  Set `getRowId: (row) => row.id`.
- `getToggleAllPageRowsSelectedHandler()` selects the current page;
  `getToggleAllRowsSelectedHandler()` selects every row the table knows
  about, which with `manualPagination` is still only the loaded page.
  "All matching" on the server stays your own state, as above.
- With `manualPagination`, `getSelectedRowModel()` returns only selected
  rows on the current page, though the selection state keeps the IDs from
  other pages.
- In v9, `row.getToggleSelectedHandler()` handles Shift ranges by default
  (`enableRowRangeSelection: false` turns it off).

## Row link and row click (step 10)

```tsx
<tr onClick={(event) => openRow(event, href)} className="clickable-row">
  <td><input type="checkbox" aria-label={`Select ${invoice.number}`} /></td>
  <th scope="row"><a href={href}>{invoice.number}</a></th>
  …
</tr>
```

```ts
function openRow(event: React.MouseEvent<HTMLTableRowElement>, href: string) {
  const target = event.target as HTMLElement;
  if (target.closest("a, button, input, select, textarea, label, [role='button']")) return;
  if (window.getSelection()?.toString()) return; // the user was selecting text
  if (event.metaKey || event.ctrlKey) {
    window.open(href, "_blank", "noopener");
    return;
  }
  navigate(href);
}
```

The link carries the keyboard, new-tab, and screen reader behavior; the row
click is only a larger pointer target for the same place.

Row actions that appear on hover:

```css
.row-actions {
  opacity: 0; /* still focusable; visibility: hidden and display: none are not */
}

tr:hover .row-actions,
tr:focus-within .row-actions {
  opacity: 1;
}

@media (hover: none) {
  .row-actions { opacity: 1; }
}
```

## Virtualized rows (step 11)

TanStack Virtual with real table display, spacer rows, and the row counts a
screen reader needs:

```tsx
function VirtualInvoiceTable({ rows }: { rows: Invoice[] }) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const virtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => 40, // fixed-height rows; measureElement for variable heights
    overscan: 10, // the default is 1
    getItemKey: (index) => rows[index].id, // the default is the index
  });

  const items = virtualizer.getVirtualItems();
  const before = items.length > 0 ? items[0].start : 0;
  const after = items.length > 0 ? virtualizer.getTotalSize() - items[items.length - 1].end : 0;

  return (
    <div ref={scrollRef} className="table-scroll" role="region" aria-labelledby="inv-cap" tabIndex={0}>
      <table className="data-table" aria-rowcount={rows.length + 1} style={{ tableLayout: "fixed" }}>
        <caption id="inv-cap">Invoices</caption>
        <thead>
          <tr aria-rowindex={1}>…</tr>
        </thead>
        <tbody>
          {before > 0 && (
            <tr aria-hidden="true">
              <td colSpan={COLUMN_COUNT} style={{ height: before, padding: 0 }} />
            </tr>
          )}
          {items.map((item) => {
            const row = rows[item.index];
            return (
              <tr key={item.key} aria-rowindex={item.index + 2}>
                …
              </tr>
            );
          })}
          {after > 0 && (
            <tr aria-hidden="true">
              <td colSpan={COLUMN_COUNT} style={{ height: after, padding: 0 }} />
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
```

- `aria-rowcount` counts every row in the full table, header included;
  `aria-rowindex` starts at 1 for the header row. Use `aria-rowcount={-1}`
  when the total isn't known.
- Spacer rows keep `display: table`, so the browser keeps table semantics.
  TanStack's own examples switch the table to `display: grid` with
  absolutely positioned rows and sort on a clickable `<div>`; if you start
  from one, add sort buttons with `aria-sort` and check the accessibility
  tree for table, row, and cell roles.
- `tableLayout: "fixed"` needs a table width (the `.data-table` rule sets
  it) and keeps columns steady as rows mount and unmount.
- To restore a position on Back, store the first visible row's ID, not the
  pixel offset, and call `virtualizer.scrollToIndex(index, { align: "start" })`.

## Copy and export (step 16)

```ts
// Copy selected rows as tab-separated text with raw values.
async function copyRows(rows: Invoice[]) {
  const header = ["Invoice", "Customer", "Amount (USD)", "Due"];
  const lines = rows.map((r) => [r.number, r.customer, r.amount ?? "", r.dueDate].join("\t"));
  await navigator.clipboard.writeText([header.join("\t"), ...lines].join("\n"));
}
```

```ts
// CSV: quote every field, double embedded quotes, neutralize formula starts in text.
const FORMULA_START = /^[=+\-@\t\r\n＝＋－＠]/; // OWASP also lists full-width forms

function csvField(value: string | number | null): string {
  if (value == null) return "";
  if (typeof value === "number") return String(value); // a real negative number stays a number
  const text = FORMULA_START.test(value) ? `'${value}` : value;
  return `"${text.replaceAll('"', '""')}"`;
}

function toCsv(rows: (string | number | null)[][]): Blob {
  const body = rows.map((r) => r.map(csvField).join(",")).join("\r\n");
  return new Blob(["﻿", body], { type: "text/csv;charset=utf-8" }); // BOM, so Excel reads UTF-8
}
```

OWASP notes that these mitigations are not fully reliable in Excel once a
file is saved and reopened, so treat exported text as untrusted on the
other side too.
