---
name: unv-async-ui
description: Designs and reviews what a web interface does while it waits and when it fails - loading indicators, skeletons, pending buttons, refetching, optimistic updates and rollback, errors and retry, offline, stale and live data, streaming responses, long-running work, and undo instead of confirmation dialogs. Use when building or reviewing anything that fetches, saves, submits, deletes, uploads, or streams; when a screen flickers, shows a spinner or skeleton, flashes an empty state, loses input on an error, or feels slow; and when choosing between a confirm dialog and undo.
---

# Async UI

A screenshot shows one frame. Anything that crosses the network has more:
before, waiting, done, failed, and often refetching, offline, or stale. Most
reports that an app "feels slow" or "feels broken" come from those other
frames, not from how the finished screen looks. This skill designs them and
reviews them.

The rule above all others: never lose the user's work, and never show
something that isn't true. An empty list that is really still loading, a row
that disappeared although the server refused, a draft gone after a timeout:
these cost more trust than any visual flaw.

Where they are installed, other skills own the details this one points to:
copy wording in `better-writing`, ARIA patterns in `better-accessibility`,
easing and duration in `emil-design-eng` and `better-ui`, rendering one
component in every static state in `break`, Cmd/Ctrl+Z and where focus goes
after a delete in `unv-keyboard-ui`, bulk actions on table rows in `unv-data-tables`,
search and submit while an IME is still converting in `unv-japanese-ui`. The
general craft rules are in `unv-design-principles`. Code for each pattern below
is in [references/patterns.md](references/patterns.md).

## 1. Map every async action first

Before designing or judging, list each action that waits on something: every
query, mutation, form submit, upload, navigation, and stream. Search the code
for `fetch`, `useQuery`, `useMutation`, `useSWR`, server actions, `<form`
handlers, and `await` in event handlers. For each, write one row:

| Action | Typical wait | While waiting | Success | Failure | Offline |
| --- | --- | --- | --- | --- | --- |

An empty cell is a finding. Take typical waits from production measurements
(p50 and p95) or a throttled run, not from localhost, where everything is
instant and every one of these states goes unseen.

## 2. Match the treatment to the wait

Response-time limits (Nielsen: 0.1 s, 1 s, 10 s) set what each wait needs.

| Wait | Treatment |
| --- | --- |
| Under 100 ms | No indicator. Update in place. |
| 100 ms to 1 s | Keep the current content. Show pending on the control that was used. No spinner in the content. |
| 1 s to 10 s | A placeholder in the region that is loading: a skeleton when its shape is known, a spinner when it is not. |
| Over 10 s | Determinate progress, the current step, Cancel. Let the user leave, and tell them when it finishes. |

Design for the p95, not the p50: a save that usually takes 200 ms will
sometimes take 4 s, and that is when the user clicks twice.

## 3. Don't flash

An indicator that appears for 80 ms reads as a glitch, not as feedback.

- Show a spinner, skeleton, or "Saving…" only once the wait passes 300 ms.
- Once shown, keep it for at least 500 ms, so it never blinks.
- Always apply both. A delay alone still blinks when the response lands just
  after the indicator appears, so the hold is not optional polish.
- Tune both numbers against measured latency; these are starting points.

## 4. Never blank what is already on screen

Content the user is reading stays until its replacement is ready.

- On refetch, filter change, sort, pagination, or revalidation on focus, keep
  the previous results visible and mark them as updating: lower their opacity
  (about 0.6), show a thin progress bar on the region, and set `aria-busy`.
- Skeletons are for the first load of a region only, never for a refetch.
- Keep scroll position, focus, selection, and expanded rows across a refresh.
- A route change keeps the current page while the next one loads, with a
  progress bar after 300 ms, unless the next page's shell can render at once.

## 5. Loading, empty, and failed are three different states

Empty means the server answered with nothing. Until it answers, the list is
not empty, it is unknown.

- Never render an empty state before the first response. State initialized
  to `[]` with no separate status renders "No items yet" on first paint and
  again after a failed request. Track status explicitly: pending, error,
  success.
- Tell "nothing here yet" apart from "nothing matches these filters" (offer to
  clear them) and from "couldn't load" (offer to retry).
- A refetch that fails while old data is showing keeps the data and adds an
  inline notice with its age and a retry. It does not swap the data for an
  error page.

## 6. Skeletons copy the final layout

- Same boxes, same sizes, same positions as the loaded content, so nothing
  moves when it arrives. Reserve media space with `aspect-ratio` or width and
  height attributes.
- Render what is already known for real: headings, labels, navigation,
  buttons, the user's own data. Only the unknown values get placeholders.
- One block per value, not a stripe per word of text. Show as many rows as
  will typically arrive, not enough to fill the viewport.
- Turn shimmer off under `prefers-reduced-motion` and keep a static
  placeholder.

## 7. Pending feedback belongs on the control

The button or row that started the action shows that it is working; the rest
of the screen stays usable.

- The button keeps its width while its label changes to "Saving…" or a
  spinner takes its place. Stack the label and the spinner in one grid cell so
  nothing shifts. Hide the label with `opacity: 0`, not `visibility: hidden`
  or `display: none`, which take it out of the button's accessible name.
- Repeat presses do nothing: guard the submit handler itself, so Enter in a
  field is caught too, and use `aria-disabled` rather than `disabled`, which
  drops keyboard focus. Send an idempotency key so a double submit that gets
  through is harmless on the server.
- No full-screen overlay unless the whole screen is genuinely unusable until
  the action completes.
- Start reads on intent: prefetch on hover, focus, or `pointerdown`. Never
  start a write before the click completes.

## 8. Last request wins

When requests can overlap (typing in search, switching filters fast),
responses can arrive out of order and an older one can overwrite a newer one.

- Abort the previous request with an `AbortController`, or ignore any response
  that is not for the latest input. Query libraries keyed by the input do
  this for you; hand-written `useEffect` fetching does not.
- Debounce search-as-you-type by 150 to 300 ms. Never disable the input while
  results load.

## 9. Optimistic only when the server will almost always agree

Show the result before the server confirms only when all of these hold: the
request almost never fails, the client can compute the result exactly (no
server-assigned prices, availability, or permissions), and undoing it is
cheap. Toggles, likes, renames, reordering, and adding to a list qualify.
Payments, sending, anything irreversible, and anything the server decides do
not.

When it is optimistic:

- On failure, revert at the place that changed, say what failed there, and
  offer retry. Never revert silently, and never leave the optimistic result
  standing.
- Keep the user's input on failure. A comment that failed to post goes back
  in the composer or stays in the thread marked "Not sent", with Retry.
- With several updates in flight, revert only the one that failed, not the
  whole snapshot.
- An item that has no server ID yet looks pending, and actions that need the
  ID wait until it arrives.

## 10. Failures keep the work and offer a next step

Decide what the user can do about each kind of failure:

| Failure | What the user gets |
| --- | --- |
| Validation | A message at the field, focus on the first invalid field, input kept. |
| Network, timeout, 5xx | Automatic retry for reads, then a Retry button in place. |
| Session expired | Sign in again without leaving the page or losing the draft. |
| Forbidden or not found | What happened, and a way out (a link back, who to ask). |
| Conflict (409) | Both versions, and a choice; never silently overwrite. |
| Partial | The parts that loaded; only the failed region shows an error. |

- Put a blocking error where the content would have been, and keep it until
  it is resolved. Toasts are for the outcome of background work, and an error
  toast never disappears on its own.
- Give each independent region its own error boundary, so one failed widget
  doesn't blank the page.
- Save long input (comments, forms, editors) to local storage as it is typed,
  and clear it only after the server confirms.

## 11. Retry by kind of request

- Reads retry automatically with exponential backoff and jitter, about three
  times (TanStack Query's default: 1 s, 2 s, 4 s, capped at 30 s). Say
  "Retrying…" if it takes longer than a second.
- Writes retry only on the user's command, unless the request is idempotent.
- The Retry button sits where the error is, retries only what failed, and
  shows pending itself.
- After repeated failures, offer a way out: reload, copy the error details,
  contact support.

## 12. Offline and flaky networks

- `navigator.onLine === false` means offline, but `true` does not mean the
  server is reachable. Treat a failed request (`fetch` rejects with a
  `TypeError`) as the real signal.
- Offline gets a persistent, non-modal notice. Cached data stays readable,
  with its age.
- Disable only actions that truly need the network. Where the app can queue
  writes, queue them and show how many are waiting to sync.
- When the connection returns: refetch stale data, send the queue, and
  announce the result once.

## 13. Stale and live data

- Show data's age ("Updated 2 min ago") where acting on old data matters:
  prices, stock, status, dashboards.
- New data that arrives while the user is reading does not move what they are
  reading. Collect it behind a "3 new items" control, or add it out of view.
- Live updates never reorder or remove the row under the pointer or focus.

## 14. Undo over confirm

A confirm dialog interrupts every time, and people learn to click through it.
Undo costs nothing when the user was right, and that is most of the time.

- When the action is reversible (archive, move, hide, remove from a list, or a
  soft delete), do it at once and show "Archived 'Q3 plan'" with Undo. Keep
  Undo up for at least 5 s, pause the timer while it is hovered or focused,
  make it reachable by keyboard, and keep a durable way back (Archive, Trash).
- Prefer a server-side soft delete with a restore call. If the commit is
  deferred on the client instead, send it on `pagehide` with
  `fetch(..., { keepalive: true })`, or a closed tab loses it.
- Confirm only what cannot be undone, affects other people, spends money, or
  acts on many items at once. Name the object and the consequence, label the
  button with the action ("Delete 3 projects", not "OK"), and put initial
  focus on Cancel. Ask the user to type the name only for the catastrophic
  (deleting a repository or an account).

## 15. Long-running work

- Show determinate progress from real units (bytes, items, steps). Never
  animate a fake bar that stalls at 90%.
- When progress can't be measured, say what is happening now ("Resizing 12
  images…") instead of a bare spinner.
- Offer Cancel. Let the user navigate away, keep the job running, and notify
  them when it finishes or fails.

## 16. Streaming responses

- Show the first token as soon as it arrives. Before it does, show a
  "Thinking…" state after the usual 300 ms delay.
- Follow the end of the stream only while the user is at the bottom. Once
  they scroll up to read, stop scrolling, and offer "Jump to latest".
- Send turns into Stop while streaming, and Stop keeps what has arrived.
- On error, keep the user's message and the partial answer, mark where it
  stopped, and offer Retry. Never remove the user's prompt.
- Reserve room for incomplete Markdown, such as an unclosed code fence, so
  the layout doesn't jump when the block closes.

## 17. Announce outcomes, not progress

- Set `aria-busy="true"` on a region while it updates.
- One polite status message per outcome ("20 results", "Saved", "Couldn't
  save"). Never put `aria-live` on a container that streams or re-renders
  while loading, or every chunk is read aloud.
- A spinner has an accessible name, for example a `role="status"` element
  with visually hidden text.
- Loading never moves focus. A failed submit moves focus to the error summary
  or the first invalid field.

## Verify by making it slow and making it fail

Localhost hides all of this. For each action in the map from step 1:

1. **Slow.** Throttle the network (Chrome DevTools: Slow 4G) or add a delay in
   the handler. Watch the first load, a refetch, and a submit.
2. **Fail.** Block the request (DevTools request blocking) or return a 500.
   Then fail it again after a successful load, so a refetch fails over data.
3. **Offline.** Go offline mid-session, act, and come back online.
4. **Fast and repeated.** Double-click submit; switch a filter three times in
   a second; navigate away while a request is in flight.
5. **Expired.** Let the session lapse with a draft open.

Record what the screen did at each step. Report every check you could not run
as not verified, and never describe a state you did not see or read in code.

## Reporting

One finding per line: `file:line`, the state (first load, refetch, pending,
failure, offline, stale, streaming), what the user sees, and the fix.

Order by harm:

1. Lost work: input, drafts, or messages discarded on failure.
2. Untrue screens: empty shown while loading or after a failure, an optimistic
   change that never reverts, out-of-order results, stale data shown as
   current.
3. Stuck or blocked: no retry, no way out, a double submit that goes through,
   no cancel on long work.
4. Flicker and shift: indicators that flash, content blanked on refetch,
   layout that moves when data arrives.
5. Polish: indicator choice, wording, announcements beyond the essential.
