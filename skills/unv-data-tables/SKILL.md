---
name: unv-data-tables
description: Designs and reviews tables and other dense data views in web interfaces - choosing a table over a list or cards, column alignment and number formatting, missing values, sticky headers and frozen columns, sorting, filtering and counts, row selection and bulk actions, pagination versus virtualization, table and grid semantics, narrow screens, and export. Use when building or reviewing an HTML or React table, data grid, admin list, or report; when adding sorting, filters, select-all, bulk actions, pagination, or virtualization; and when numbers misalign, a header won't stick, or a table breaks on a phone.
---

# Data Tables

A table exists so people can compare values down a column, identify a row
across it, and act on a set of rows. Its worst failures don't look broken: a
draft invoice that reads $0.00, a select-all that quietly took only the
visible page, a delete that also hit rows hidden by a filter. This skill
designs tables and other dense data views, and reviews them.

The rule above all others: never show a number that isn't true, and never
act on rows the user didn't mean. A missing value shown as zero, a total over
a different set than the one on screen, or a bulk action whose scope the
screen never stated costs more trust than any misaligned column.

Where they are installed, other skills own the details this one points to:
loading, refetching, empty and failed states, optimistic updates and undo in
`unv-async-ui`; focus rings, hit areas, live regions and visually hidden text in
`better-accessibility`; tabular figures, truncation and wrapping basics in
`better-typography`; spacing, breakpoints and logical properties in
`better-layout`; keyboard shortcuts, arrow-key row navigation, modifier-click
multi-select, and focus after a delete in `unv-keyboard-ui`; wording in
`better-writing`. The general craft rules are in
`unv-design-principles`. Code for each pattern below is in
[references/patterns.md](references/patterns.md).

## 1. Choose the view first

- A table earns its columns when people compare the same attributes across
  many items, sort or filter by them, or act on several items at once.
- Use a list when each item has one or two values and is opened rather than
  compared. Use cards when items are mostly visual or read one at a time.
- Never use a table for page layout.
- For each column, name the decision it supports. A column nobody reads,
  sorts, or filters by belongs in the row's detail view.
- Pick the identifying column: the value people use to name a row (invoice
  number, customer, file name). It comes first, after any checkbox column.

## 2. Align columns by what they hold

| Content | Align | Also |
| --- | --- | --- |
| Words: names, titles, statuses | Left | |
| Quantities: amounts, counts, percentages, durations | Right | `font-variant-numeric: tabular-nums`; the same decimals on every row |
| Codes made of digits: order numbers, phone numbers, postcodes | Left | Not quantities: no grouping separators, no rounding |
| Dates and times | One alignment per column | One format per column, tabular figures |

- Align each header with its column: a right-aligned column has a
  right-aligned header. In a sortable numeric column, put the sort icon on
  the label's left so the label's right edge lines up with the numbers.
- Right-align quantities with physical `right`, not `end`: digits run left to
  right inside right-to-left text too, so place values line up on the right
  in both directions.
- `tabular-nums` switches on the font's `tnum` feature. Check the rendered
  column: if the digits still wobble, the font lacks tabular figures and the
  column needs another face.

## 3. Show values truthfully

- Put the unit in the header ("Amount (USD)", "Size (MB)") and leave it out
  of the cells. A column that mixes currencies or units shows the unit in
  every cell, and gets no single total.
- Give each column one precision: the same minimum and maximum fraction
  digits on every row, so decimal points line up. `toFixed` adds no grouping
  separators and no locale; format with `Intl.NumberFormat`.
- Missing is not zero. Render `null`, "not applicable" and "not known yet" as
  an em dash or a word ("Draft"), never through `?? 0` or `Number(value)`,
  which turns `null` into 0. Give the dash visually hidden text ("No
  amount"); `aria-label` is prohibited on a plain `span`.
- When the kind of missing matters, keep the kinds apart: not applicable,
  not known yet, hidden by permissions, failed to load (that last one is
  `unv-async-ui`'s).
- Leave missing values out of totals and averages, and say so: "Total of 18
  invoices, 2 drafts without an amount".
- Use compact notation (`1.3M`, `1.2万`) only where a rough size is enough,
  never in a column people compare or add up: compact rounds to two
  significant digits by default, so 999,999 shows as "1M". Keep the exact
  value reachable on focus and in the detail view.
- Show negatives with a minus sign or accounting parentheses
  (`currencySign: "accounting"`), not with color alone. Show changes with an
  explicit sign (`signDisplay: "exceptZero"`).

## 4. Dates, times, and locale

- A date-only string such as `"2026-12-07"` parses as UTC midnight, so
  `toLocaleDateString()` west of UTC shows the previous day. Format date-only
  values with `timeZone: "UTC"`, or keep them as plain dates and never turn
  them into instants.
- Choose the time zone for timestamps on purpose: the viewer's zone for
  their own activity, the business's zone for accounting days, reports, and
  anything compared across people or exported. Name the zone in the header
  ("Created (JST)") or with `timeZoneName` when it is not the obvious one.
- Columns people compare or sort get absolute dates. "2 hours ago" is for
  recency only, with the absolute value in `<time datetime>` and on focus.
- Pass one locale, the user's, to every formatter explicitly. Create each
  `Intl` formatter once per column, not once per cell.

## 5. Widths, truncation, and wrapping

- Size number and date columns to their longest formatted value with
  `white-space: nowrap`. Give text columns the remaining width, with a
  minimum and a maximum.
- With `table-layout: fixed` (which needs an explicit table width), widths
  come from `<col>` elements or the first row, not from the content. Use it
  for large or virtualized tables, so columns don't jump as rows change.
- Never truncate numbers, dates, or identifiers. Two rows that both read
  "INV-2026-00…" can't be told apart.
- Truncate free text only, at the end, with an ellipsis. Keep the full value
  reachable: the detail view, an expanding row, or a tooltip that also opens
  on keyboard focus and meets WCAG 1.4.13. A `title` attribute alone is not
  enough; it fails keyboard, touch, and screen reader users.
- Stop long unbroken values (URLs, emails, hashes) from widening the table
  with `overflow-wrap: anywhere`. `break-word` breaks the same words but
  leaves the column's minimum width at the full word.

## 6. Sticky header and frozen first column

- Keep the header row visible on long tables with `position: sticky` and
  `inset-block-start: 0` on the header cells. On wide tables, freeze the
  identifying column (and the checkbox column before it) with
  `inset-inline-start`.
- Give sticky cells an opaque background, or scrolled rows show through.
  Stack them: body cells, then the frozen column, then the header, then the
  corner cell above both.
- A sticky element sticks to its nearest ancestor with `overflow` set to
  `hidden`, `scroll`, `auto`, or `overlay`, even if that ancestor doesn't
  scroll on that axis. Wrapping the table in `overflow-x: auto` therefore
  stops the header sticking to the page. Give the wrapper a height so it
  scrolls on both axes, or drop the wrapper where the table fits.
- Collapsed borders belong to the table, not the cell, and don't travel with
  a sticky cell. Use `border-collapse: separate` with `border-spacing: 0` and
  draw the rules on the cells.
- Sticky cells can hide the focused element (WCAG 2.4.11). Set
  `scroll-padding-block-start` to the header's height and
  `scroll-padding-inline-start` to the frozen columns' width on the scroll
  container (technique C43).
- A scroll container that holds the table needs `tabindex="0"`,
  `role="region"`, and `aria-labelledby` pointing at the caption, so keyboard
  users can scroll it with the arrow keys.
- Hint that more columns exist: a shadow on the frozen column's edge, or the
  next column peeking past the viewport (`better-layout`).

## 7. Sorting

- Wrap each sortable header's label in a `<button>` inside the `<th>`. Set
  `aria-sort="ascending"` or `"descending"` on the sorted column's `<th>`
  only, remove it from the other headers, and never put it on the button.
- Show the direction with a visible arrow hidden from assistive technology
  (`aria-hidden="true"`), since `aria-sort` already carries it. Say in the
  caption that headers with buttons sort the table.
- Start sorted, with the indicator showing from the first render: newest
  first for activity, due date for invoices, name for directories. Never
  leave the default to whatever order the database returns.
- Pick each column's first direction by what people look for: A to Z for
  names, newest first for dates, largest first for amounts. The next click
  reverses it.
- Compare by type: numbers numerically (the default `sort()` compares
  strings, so 200 comes before 40), dates by timestamp, text with
  `Intl.Collator` and `numeric: true` so "file2" comes before "file10".
  Missing values go last in both directions.
- Make the order total. `Array.prototype.sort` is stable (ES2019), but add
  the identifying column or the ID as the last tiebreaker anyway. On the
  server, `LIMIT` and `OFFSET` over a non-unique order give inconsistent
  pages: rows repeat or vanish between pages.
- After a sort, focus stays on the header button that was pressed, the
  selection stays (keyed by row ID), and the table returns to its first row.
- Keep sort, filters, search, and page in the URL, so reload, Back, and a
  shared link restore the same view.

## 8. Filtering, search, and counts

- Show every active filter as a visible, removable chip by the table, with
  one control that clears them all. A filter hidden in a closed panel is
  forgotten, and the data looks missing.
- Show the count against the total: "1–20 of 1,284 invoices", and when
  filtered, "12 of 1,284 match". Announce changes once in a polite status
  region (`better-accessibility`).
- "No rows match" is not "No data yet". The first names the active filters
  and offers to clear them; the second says how data gets here. A failed
  load is a third state (`unv-async-ui`).
- Keep the current rows visible, marked as updating, while a new filter or
  sort loads (`unv-async-ui`). Return to page 1 when the filter changes.
- Say what search covers ("Search name and email"), and match the way the
  data is displayed, not only the way it is stored.

## 9. Selection and bulk actions

- Put the checkbox column first. Name each checkbox after its row ("Select
  INV-1043"), and the header checkbox after its scope ("Select all on this
  page").
- The header checkbox has three states: none, some (`indeterminate`, which
  only the DOM property sets, not an HTML attribute), and all on this page.
  Unchecking it clears this page only, not rows chosen on other pages.
- On a paged or virtualized table, select-all takes the loaded rows, not
  every row that matches. Say so, and offer the rest: "20 invoices on this
  page selected. Select all 1,284 matching invoices." Then: "All 1,284
  matching invoices selected. Clear selection."
- Keep "these IDs" and "everything matching this query" as two different
  states in code. "All matching" sends the query, plus any rows the user
  unticked, to the server; it doesn't fetch IDs. The server reports how many
  rows it actually changed.
- Key selection by row ID, never by index or position. TanStack Table uses
  the row index as its row ID unless you set `getRowId`.
- Decide what a page, filter, or sort change does to the selection, and show
  it. Either keep it and say "5 selected, 3 not shown", or clear it when the
  filter changes. A bulk action never includes rows the user can't see
  without saying so.
- Shift-click selects the range from the last clicked row in the current
  display order, set to the clicked box's new state. It is a shortcut: every
  row stays selectable on its own by keyboard.
- A bulk bar appears with the selection. It names the count and scope,
  labels each action with the count ("Delete 3 invoices"), offers Clear, and
  covers neither the rows nor the pagination.
- Bulk actions that can be reversed run at once and offer Undo (`unv-async-ui`).
  Irreversible ones confirm with the count and the scope: "Delete 1,284
  invoices matching 'Overdue'?", with the button labelled the same way.
- Report partial results per row: "1,280 deleted. 4 couldn't be deleted
  because they are locked", with those 4 still selected. Afterwards, clear
  the rest of the selection and keep the page, filters, and scroll.

## 10. Row actions and row clicks

- Make each row's destination a real link on its identifying cell
  (`<a href>`), so it opens in a new tab, shows its URL, and works from the
  keyboard. A click handler on the whole row is a pointer shortcut to the
  same link, and ignores clicks on links, buttons, inputs, and text being
  selected.
- Never put `tabindex`, `role="link"`, or a key handler on a `<tr>` to make
  the row itself the link, and never wrap a row in `<a>`: `<a>` can't
  contain interactive content.
- Put row actions in a last column, as buttons. Show two or three inline and
  move the rest into a menu. Name icon-only buttons with the row: "Archive
  INV-1043".
- Controls that appear on hover also appear when focus is inside the row
  (`:focus-within`), and stay visible where the device can't hover
  (`@media (hover: none)`). Hide them with `opacity`, not
  `visibility: hidden` or `display: none`, which take them out of the tab
  order.
- Keep every target in a row at least 24 by 24 CSS pixels or spaced as WCAG
  2.5.8 allows, and keep action targets from overlapping the row link.

## 11. Volume: pages, infinite scroll, or virtualization

| Approach | Fits | Costs |
| --- | --- | --- |
| Pagination | Finding specific rows, working through a set, sharing a position: admin, finance, moderation | Comparing across pages; select-all needs a scope |
| Infinite scroll | Browsing feeds; rarely a table | Footer out of reach; position lost on Back unless restored; find-in-page misses unloaded rows; no link to "row 500"; total often unknown |
| Virtualization | Scanning or comparing thousands of loaded rows | Find-in-page, print, and Select All see only rendered rows; screen readers too, unless `aria-rowcount` and `aria-rowindex` are set; restoring scroll needs `scrollToIndex`; variable row heights need measuring |

- Measure before virtualizing: render every row, profile on a throttled CPU,
  and virtualize only when render or scroll is measurably slow.
- With pagination: page size and page number in the URL, "1–20 of 1,284",
  and `aria-current="page"` on the current page's link.
- With virtualization or partial loading: set `aria-rowcount` on the table
  to the total including header rows (`-1` when unknown), and
  `aria-rowindex` on every rendered row, starting at 1 for the header row.
  Key rows by ID; TanStack Virtual's `getItemKey` returns the index by
  default. Offer search and filters, because find-in-page can't reach rows
  that aren't rendered.
- Changing `display` on `<table>` elements to `block`, `flex`, or `grid`
  (common in virtualization examples) dropped table semantics in older
  browsers. Chrome 158, Firefox 164, and WebKit (Safari 27.2's engine) keep
  them (checked December 2026). Prefer table display with spacer rows anyway,
  and check the accessibility tree in the oldest browser you support.
- `content-visibility: auto` keeps off-screen content findable and in the
  accessibility tree, but containment doesn't apply to table rows or row
  groups. It helps card lists and div-based rows, not `<tr>`.

## 12. Density and row styling

- Offer a density setting only when people's tasks differ, two steps at
  most, remembered per user. The compact step still meets WCAG 2.5.8 for
  every checkbox and icon button.
- Separate rows with a thin rule or with zebra stripes, not both. Stripes
  help the eye along wide rows; short tables need only rules. Columns are
  separated by alignment and space, not vertical lines (`better-layout`).
- A hover highlight helps track a wide row; gate it with
  `@media (hover: hover)`. Selected rows look different from hovered ones and
  carry a non-color cue: the checked checkbox.
- Keep row height constant where you can. Wrapping rows cost measuring in a
  virtualized table and make the table harder to scan.

## 13. Inline editing

- Edit in place only single values that need no other field to validate:
  status, owner, quantity, a name. Anything bigger opens a form.
- Show that a cell is editable on hover and focus. Enter or a button starts
  editing, Escape restores the old value, and Enter or leaving the cell
  saves. In a grid, follow the APG keys: Enter or F2 to edit, Escape to go
  back to cell navigation.
- While the save is pending, only that cell shows it. On failure the cell
  keeps the user's value, marked, with a retry; it never reverts silently
  (`unv-async-ui`).
- Validation messages sit at the cell and are tied to the input with
  `aria-describedby` (`better-accessibility`).
- Don't re-sort or re-filter the row away while it is being edited; update
  its position after the save, and keep focus with the row.

## 14. Semantics: table or grid

- Use a native `<table>`: `<caption>` as its first child, `<thead>`,
  `<tbody>`, `<th scope="col">` for column headers, and `<th scope="row">`
  for each row's identifying cell. Headers in `<td>` fail WCAG 1.3.1 (F91).
- The caption names the table, like a heading. If a visible heading already
  names it, point `aria-labelledby` on the table at that heading instead.
- A table is static. Tab moves through the links, buttons, and checkboxes
  in it, and screen reader table commands move between cells. That is
  enough for a table that sorts, links, and selects.
- Use `role="grid"` only when the cells themselves are interactive: a
  spreadsheet, cell editing, cell selection. Then you own its keyboard
  model: one tab stop, arrows between cells, Home and End, Ctrl+Home and
  Ctrl+End, Page Up and Page Down, Enter or F2 into a cell, Escape out. In a
  grid, screen readers usually switch to application mode and read only
  focusable content. Never add `role="grid"` to make a read-only table
  "keyboard accessible".
- Build from `<div>`s only when you can't avoid it, and then add the full
  set of ARIA table roles and test with screen readers.

## 15. Narrow screens

- A data table may scroll sideways in its own region; the page around it
  still reflows at 320 CSS pixels (the WCAG 1.4.10 exception covers the
  table, not the page).
- When people compare rows, keep the table: scroll it sideways with the
  identifying column frozen. When they read one item at a time, show cards
  with every field labelled and the row actions included.
- Never hide columns silently at a breakpoint. When a column goes, offer a
  column picker or show the value in the row's detail, and say which
  columns are hidden.
- Cards need their own sort and filter controls, since there is no header
  to click, and keep the selection checkbox if the table had one.
- Render cards as a list. Restyling `<table>` elements into cards with
  `display` leaves them a table of cells (or, in older browsers, nothing) and
  never gives them list semantics.

## 16. Copy, export, and totals

- Leave cell text selectable. A Copy action writes the selected rows as
  tab-separated `text/plain` with raw values; test the paste in the
  spreadsheet your users use.
- Export the set the user means and say which: "Export 12 matching rows" or
  "Export all 1,284". Apply the current filters and sort.
- Export raw values: full-precision numbers, ISO 8601 timestamps with an
  offset, units in the header. Never export display strings: grouping
  separators and minus signs vary by locale (a narrow no-break space in
  French, U+2212 in Swedish), and they don't parse back.
- In CSV, quote fields, double embedded quotes, and neutralize text cells
  starting with `=`, `+`, `-`, `@`, tab, carriage return, or line feed,
  including full-width forms such as `＝` (OWASP CSV injection). Excel opens
  a UTF-8 CSV correctly by default only with a BOM, which matters for any
  non-ASCII text.
- Large exports run as a server job with progress and a notification
  (`unv-async-ui`).
- Put a totals row in `<tfoot>`, after `<tbody>`, with `<th scope="row">`.
  Label what it totals: this page, the filtered set, or everything. Compute
  totals for the whole set on the server, not by summing the loaded page,
  and match the column's format and alignment.

## Verify with realistic data

Fixture data hides all of this. For each table:

1. **Long values.** The longest real names, emails, URLs, and amounts, plus
   pseudo-localized text. No column explodes, and every truncated value is
   reachable.
2. **Edges of the set.** 0 rows with no data yet, 0 rows with filters on, 1
   row, exactly one page, one row more than a page.
3. **Volume.** 10,000 rows or the production maximum, with the CPU
   throttled (DevTools). Render, scroll, sort, select all, and use
   find-in-page for a row far down.
4. **Odd values.** `null`, 0, negatives, very large and very small numbers,
   two currencies, timestamps near midnight UTC and a DST change, viewed
   from two time zones.
5. **Narrow.** 320 CSS pixels wide and 200% zoom. The page reflows, the
   table scrolls in its own region, the header and first column still
   stick, and no column disappears without notice.
6. **Keyboard only.** Reach every sort button, link, checkbox, row action,
   and the scroll region. Focus is never hidden under a sticky header or
   column. Sort, then shift-click a range.
7. **Screen reader.** Headers are read with their cells, along with the
   sort state, the caption, row checkbox names, counts, and bulk results,
   each announced once. In a virtualized table, the row position reads as a
   row of the full total.
8. **Selection scope.** Select all on page 1, go to page 2, change a
   filter, then compare what the bulk bar says it will act on with what the
   request actually sends.

Record what the table did at each step. Report every check you could not
run as not verified, and never describe a state you did not see or read in
code.

## Reporting

One finding per line: `file:line`, the area (values, columns, sorting,
filtering, selection, volume, semantics, narrow, export), what the user
sees, and the fix.

Order by harm:

1. Wrong or misleading numbers: missing values shown as zero, totals over a
   different set than the one shown, compact or rounded values that hide
   differences, dates shifted by a time zone, mixed units in one column,
   numbers sorted as text, exports that don't match the screen.
2. Actions on the wrong rows: a select-all scope the screen doesn't state,
   selection keyed by index, selection that silently survives a page or
   filter change, bulk deletes without a count, pages that repeat or skip
   rows.
3. Unreachable: sorting or row actions by mouse or hover only, a row click
   with no link, a scroll region the keyboard can't reach, focus hidden
   under sticky cells, columns hidden on narrow screens, rows that
   find-in-page or a screen reader can't reach.
4. Hard to read: misaligned numbers, proportional figures, inconsistent
   decimals, units repeated in every cell, truncation with no way to the
   full value, a header that scrolls away.
5. Polish: density, stripes, hover, indicator styling.
