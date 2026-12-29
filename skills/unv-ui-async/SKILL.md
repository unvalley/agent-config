---
name: unv-ui-async
description: Design or review async UI for loading, refetching, submissions, optimistic changes, failures, retries, offline use, undo, and streaming. Use for flicker, stale results, duplicate actions, lost input, or slow feedback.
---

# Async UI

Preserve the user's work and show what the server has actually confirmed.
See [patterns](references/patterns.md) for React, TanStack Query, and DOM
examples by step. For keyboard undo use `unv-ui-keyboard`. For Japanese
composition use `unv-ui-japanese`.

## 1. Map actions

For each affected read or write, record typical and slow waits, pending UI,
success, failure, and offline behavior. Flag missing states. Use measured
p50 and p95 or a throttled run.

## 2. Match feedback to latency

| Wait | Feedback |
| --- | --- |
| Under 100 ms | Update in place |
| 100 ms to 1 s | Keep content and mark the initiating control pending |
| 1 to 10 s | Show a local placeholder for the first load |
| Over 10 s | Show progress, cancellation, and a way to leave |

## 3. Prevent flicker

Delay spinners, skeletons, and saving labels by 300 ms. Once visible, hold
them for at least 500 ms. Use both timings and tune them to measured latency.

## 4. Keep previous results

On refetch, filter, sort, or page changes, keep existing results until the
replacement is ready. Mark stale rows and preserve focus, scroll, selection,
and expansion. Keep the old view during navigation with a progress cue.

## 5. Separate loading, empty, and error states

Show an empty state only after a successful empty response. Distinguish a
new list from no matches and offer to clear filters. On refresh failure,
retain the rows, show their age, and offer Retry.

## 6. Reserve layout

Use skeletons only on first load. Match the final geometry, render known
content immediately, and disable shimmer for reduced motion. Use a named
spinner when the shape is unknown.

## 7. Guard submission

Keep the button's width, accessible name, and focus. Pair `aria-disabled`
with a submit-handler guard covering Enter and clicks. Use an idempotency
key where supported. Keep unrelated controls usable. Prefetch only reads.

## 8. Let the latest input win

Abort obsolete reads or ignore late responses by request identity.
Debounce live search by 150–300 ms and keep the input editable.

## 9. Limit optimistic updates

Use them for predictable, reversible actions that rarely fail. Wait for
confirmation on payments, sends, permissions, and server-calculated values.
Mark new items pending until assigned IDs. On failure roll back only the
failed change, preserve concurrent edits and input, and offer a local retry.

## 10. Recover in place

| Failure | Recovery |
| --- | --- |
| Validation | Keep values and focus the first invalid field or summary |
| Network or server | Keep drafts and show a persistent retry near the failure |
| Session expiry | Preserve work across sign-in |
| Forbidden or missing | Explain and link to a safe destination |
| Conflict | Preserve both versions and offer resolution |
| Partial failure | Isolate the error to the failed region |

Persist long drafts as the user types where appropriate. Keep blocking
errors visible until resolved.

## 11. Retry safely

Retry transient reads about three times with exponential backoff and jitter.
Retry writes only on user request unless idempotent. Show pending feedback
on Retry, repeat only the failed operation, and offer an exit after failures.

## 12. Handle offline use

Treat network status as a hint. Show a persistent offline notice, cached
data with its age, and any queued write count. Disable only actions that
need the network. On reconnect refresh stale data, drain the queue, and
announce the outcome once.

## 13. Protect reading position

Show data age when freshness matters. Offer a new-items control rather than
moving rows under the pointer or focus while the user reads.

## 14. Prefer Undo for reversible actions

Archive immediately and offer keyboard-accessible Undo for at least five
seconds. Pause on hover or focus. Prefer soft delete with durable recovery.
For deferred writes handle `pagehide` once and reconcile on return.

Confirm irreversible, costly, shared, or bulk actions. Name the consequence
and target, label the action explicitly, and focus Cancel.

## 15. Long jobs

Use real units for progress or name the current step. Offer Cancel, let the
user leave, and notify them when the job finishes.

## 16. Streams

Render the first token immediately. Follow only near the bottom. When the
reader scrolls up, stop following and offer Jump to latest. Replace Send
with Stop and keep partial output on stop. On error keep both the prompt
and partial answer, mark the interruption, and offer Retry. Reserve space
for incomplete Markdown.

## 17. Announce outcomes

Set `aria-busy` on updating regions. Announce each outcome once in a separate
polite status region. Keep streaming chunks out of live regions and leave
focus in place during loading.

## Verify and report

Test slow, failed, offline, and expired requests, reconnects, double submits,
and rapid filter changes. Report each finding with `file:line`, state, visible
effect, and fix. Prioritize lost work, misleading state, blocked actions,
flicker, then polish.
