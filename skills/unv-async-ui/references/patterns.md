# Patterns

Code for the rules in [SKILL.md](../SKILL.md). React and TanStack Query v5
where a framework helps; plain DOM where it doesn't. Adapt the shape to the
project's own data layer rather than adding a library for one pattern.

## Delayed indicator (step 3)

Shows after `delay` and, once shown, stays for at least `minDuration`.

```ts
import { useEffect, useRef, useState } from "react";

export function useDelayedFlag(active: boolean, delay = 300, minDuration = 500) {
  const [shown, setShown] = useState(false);
  const shownAt = useRef(0);

  useEffect(() => {
    if (active && !shown) {
      const timer = setTimeout(() => {
        shownAt.current = Date.now();
        setShown(true);
      }, delay);
      return () => clearTimeout(timer);
    }
    if (!active && shown) {
      const remaining = minDuration - (Date.now() - shownAt.current);
      const timer = setTimeout(() => setShown(false), Math.max(0, remaining));
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [active, shown, delay, minDuration]);

  return shown;
}
```

`const showSpinner = useDelayedFlag(isFetching);`

## Keep previous results, separate the states (steps 4 and 5)

```tsx
import { keepPreviousData, useQuery } from "@tanstack/react-query";

function ProjectList({ filter }: { filter: string }) {
  const query = useQuery({
    queryKey: ["projects", filter],
    queryFn: ({ signal }) => api.listProjects(filter, { signal }),
    placeholderData: keepPreviousData,
  });
  const updating = useDelayedFlag(query.isFetching);

  if (query.isPending) return <ProjectListSkeleton />; // first load only
  if (query.data === undefined) {
    return <LoadFailed what="projects" onRetry={() => query.refetch()} />;
  }

  return (
    <section aria-busy={query.isFetching}>
      {updating && <RegionProgressBar />}
      {query.isError && (
        <RefreshFailed updatedAt={query.dataUpdatedAt} onRetry={() => query.refetch()} />
      )}
      {query.data.length === 0 ? (
        filter ? <NoMatches onClear={clearFilter} /> : <NoProjectsYet />
      ) : (
        <Rows rows={query.data} style={{ opacity: query.isPlaceholderData ? 0.6 : 1 }} />
      )}
    </section>
  );
}
```

- `isPending` is true only while there is no data at all, so the skeleton
  never replaces rows that are already showing.
- `isPlaceholderData` is true while the previous filter's rows stand in.
- A failed refetch leaves `data` in place with `isError` set: keep the rows,
  add the notice.

Without a query library, hold the state as one value so empty can't be
confused with not loaded:

```ts
type Remote<T> =
  | { status: "pending" }
  | { status: "error"; error: unknown; previous?: T }
  | { status: "success"; data: T; refreshing: boolean };
```

SWR has `keepPreviousData: true`. With Suspense, wrap the input change in
`startTransition`, or read it through `useDeferredValue` and dim while
`value !== deferredValue`, so React keeps the revealed content instead of
falling back.

## Last request wins (step 8)

```ts
let controller: AbortController | undefined;

async function search(q: string) {
  controller?.abort();
  controller = new AbortController();
  try {
    const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`, {
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(`Search failed: ${res.status}`);
    renderResults(await res.json());
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") return;
    renderSearchError(error);
  }
}
```

In a `useEffect`, abort in the cleanup function:

```ts
useEffect(() => {
  const controller = new AbortController();
  setState((s) => (s.status === "success" ? { ...s, refreshing: true } : { status: "pending" }));
  api.listProjects(filter, { signal: controller.signal }).then(
    (data) => {
      if (!controller.signal.aborted) setState({ status: "success", data, refreshing: false });
    },
    (error) => {
      if (controller.signal.aborted) return;
      setState((s) => ({
        status: "error",
        error,
        previous: s.status === "success" ? s.data : s.status === "error" ? s.previous : undefined,
      }));
    },
  );
  return () => controller.abort();
}, [filter]);
```

## Pending button (step 7)

```tsx
function SaveButton({ pending }: { pending: boolean }) {
  return (
    <button type="submit" aria-disabled={pending} className="grid place-items-center">
      {/* opacity-0, not invisible: visibility: hidden drops the label from the
          button's accessible name, and a screen reader reads a nameless button. */}
      <span className={pending ? "opacity-0" : undefined} style={{ gridArea: "1 / 1" }}>
        Save
      </span>
      {pending && (
        <span style={{ gridArea: "1 / 1" }}>
          <Spinner aria-hidden />
        </span>
      )}
    </button>
  );
}

function onSubmit(event: React.FormEvent<HTMLFormElement>) {
  event.preventDefault();
  if (pending) return; // catches Enter in a field, not only clicks
  save(new FormData(event.currentTarget), { idempotencyKey: draftId });
}
```

Pair it with one status element outside the button that reads "Saving…",
then "Saved" or the error. React 19's `useFormStatus` provides `pending`
inside a form action.

## Optimistic update with rollback (step 9)

TanStack Query v5:

```ts
const queryClient = useQueryClient();

const archive = useMutation({
  mutationFn: (id: string) => api.archiveProject(id),
  onMutate: async (id) => {
    await queryClient.cancelQueries({ queryKey: ["projects"] });
    const previous = queryClient.getQueryData<Project[]>(["projects"]);
    queryClient.setQueryData<Project[]>(["projects"], (rows) =>
      rows?.filter((p) => p.id !== id),
    );
    return { previous };
  },
  onError: (_error, id, snapshot) => {
    if (snapshot?.previous) queryClient.setQueryData(["projects"], snapshot.previous);
    toast.error("Couldn't archive the project", {
      action: { label: "Retry", onClick: () => archive.mutate(id) },
    });
  },
  onSettled: () => queryClient.invalidateQueries({ queryKey: ["projects"] }),
});
```

Restoring the whole snapshot undoes other updates still in flight. When
several can overlap, put the one item back instead, or render pending
mutations from `useMutationState` over the server data.

React 19, where the optimistic value reverts on its own when the action ends
without the source state changing:

```tsx
const [optimisticTodos, toggleOptimistic] = useOptimistic(
  todos,
  (current, id: string) => current.map((t) => (t.id === id ? { ...t, done: !t.done } : t)),
);

function onToggle(id: string) {
  startTransition(async () => {
    toggleOptimistic(id);
    const result = await toggleTodo(id); // server action
    if (!result.ok) showRowError(id, "Couldn't update. Try again."); // say why it snapped back
  });
}
```

## Undo instead of confirm (step 14)

Server-side soft delete with a restore call:

```ts
async function archiveWithUndo(project: Project) {
  removeRow(project.id);
  try {
    await api.archiveProject(project.id); // soft delete
  } catch {
    restoreRow(project);
    toast.error(`Couldn't archive "${project.name}"`);
    return;
  }
  toast(`Archived "${project.name}"`, {
    duration: 6000, // pauses while hovered or focused in most toast libraries; check yours
    action: {
      label: "Undo",
      onClick: () => {
        restoreRow(project);
        api.restoreProject(project.id).catch(() => {
          removeRow(project.id);
          toast.error(`Couldn't restore "${project.name}". It is in Archive.`);
        });
      },
    },
  });
}
```

For a deferred delete, let the toast own the timer so hovering or focusing
Undo pauses the delete too. Use a toast that calls the action before its
dismiss callback. A page exit, dismissal, or timeout can win the race only
once. Refresh from the server on return because a keepalive request can fail.

```ts
function deleteWithUndo(item: Item) {
  removeRow(item.id);
  let pending = true;
  function finish(undo: boolean) {
    if (!pending) return;
    pending = false;
    window.removeEventListener("pagehide", commit);
    toast.dismiss(id);
    if (undo) {
      restoreRow(item);
      return;
    }
    fetch(`/api/items/${encodeURIComponent(String(item.id))}`, { method: "DELETE", keepalive: true })
      .then((res) => {
        if (!res.ok) throw new Error(`Delete failed: ${res.status}`);
      })
      .catch(() => {
        restoreRow(item);
        toast.error(`Couldn't delete "${item.name}"`);
      });
  }
  const commit = () => finish(false);
  const id = toast(`Deleted "${item.name}"`, {
    duration: 6000,
    action: { label: "Undo", onClick: () => finish(true) },
    onAutoClose: commit,
    onDismiss: commit,
  });
  window.addEventListener("pagehide", commit, { once: true });
}
```

## Retry with backoff (step 11)

```ts
const backoff = (attempt: number) =>
  Math.min(30_000, 1000 * 2 ** attempt) * (0.5 + Math.random() / 2);
```

TanStack Query retries queries 3 times by default and mutations not at all,
which matches the rule: reads automatic, writes on command.

## Offline (step 12)

```ts
const [offline, setOffline] = useState(!navigator.onLine);

useEffect(() => {
  const goOffline = () => setOffline(true);
  const goOnline = () => {
    setOffline(false);
    queryClient.invalidateQueries(); // refetch what went stale
    flushWriteQueue();
  };
  window.addEventListener("offline", goOffline);
  window.addEventListener("online", goOnline);
  return () => {
    window.removeEventListener("offline", goOffline);
    window.removeEventListener("online", goOnline);
  };
}, []);
```

Also set `offline` when a request rejects with a `TypeError`, since the
`online` event fires on a captive portal or a dead Wi-Fi link too.

## Follow a stream only at the bottom (step 16)

```ts
function appendChunk(list: HTMLElement, chunk: string) {
  const atBottom = list.scrollHeight - list.scrollTop - list.clientHeight < 32;
  appendToLastMessage(chunk);
  if (atBottom) list.scrollTop = list.scrollHeight;
  else showJumpToLatest();
}
```

Read `atBottom` before the chunk renders. Read after, and the new content
has already pushed the user away from the bottom. In React, read it before
the state update and scroll in a layout effect.

## Skeleton with reduced motion (step 6)

```css
.skeleton {
  background: color-mix(in oklab, currentColor 8%, transparent);
  border-radius: 4px;
}

@media (prefers-reduced-motion: no-preference) {
  .skeleton {
    background-image: linear-gradient(
      90deg,
      transparent,
      color-mix(in oklab, currentColor 6%, transparent),
      transparent
    );
    background-size: 200% 100%;
    animation: shimmer 1.4s linear infinite;
  }
}

@keyframes shimmer {
  from { background-position: 100% 0; }
  to { background-position: -100% 0; }
}
```
