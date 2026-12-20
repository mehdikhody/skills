# URL State, History Snapshots, and Shallow Routing

## Choose the correct persistence scope

| Requirement | Appropriate mechanism | Lifetime |
|---|---|---|
| Shareable filters, sort, page, or selected tab | URL search parameters | Bookmarkable and shareable |
| Temporary input/scroll state across Back and Forward | SvelteKit snapshots | Browser history entry |
| Browser history entry for an overlay/detail view | Shallow navigation with `goto` and `page.state` | History entry; not a substitute for server data |
| User preference such as compact density | Explicit persisted browser storage | Across sessions, if desired |
| Authoritative business state | Server/database | Shared across users and devices |

Do not put secrets or authoritative permissions in browser storage or `page.state`.

## URL search parameters

Use the URL for state that users should be able to bookmark, share, or restore. Parse query parameters through a schema with defaults and bounds. Keep the URL as the source of truth when it represents the current visible filter state. Debounce only expensive updates, and use `replaceState` semantics when intermediate keystrokes should not create a long history stack.

The `runed/kit` `useSearchParams` helper can reduce boilerplate when already installed. A small project-local utility is also reasonable; do not add a dependency solely for a one-field query string.

## Snapshots

SvelteKit snapshots preserve small, transient component state as the user navigates through browser history. In SvelteKit 3, the `snapshot(...)` API is called during component initialization. Give each component instance a stable, distinct ID when multiple instances can exist, and implement restore/reset behavior intentionally.

```svelte
<script lang="ts">
  import { snapshot } from '$app/navigation';

  let draft = $state('');

  snapshot({
    id: 'post-note-composer',
    capture: () => draft,
    restore: (saved) => { draft = saved; },
    reset: () => { draft = ''; }
  });
</script>
```

Keep the captured object small and serializable. Never capture passwords, tokens, private data, or large domain objects. Snapshot behavior and custom value transport should be checked against the installed SvelteKit release.

## Shallow navigation

Use `goto(url, { shallow: true, state })` for overlays that should be reflected in the URL while keeping the current page component tree mounted. Declare a project-specific `App.PageState` in `src/app.d.ts`.

```ts
await goto(`/orders/${order.id}`, {
  shallow: true,
  state: { orderDrawerId: order.id }
});
```

Read `page.state` and `page.shallow` from `$app/state`. Provide a real route for the same URL so a hard reload or shared link still renders a complete page; shallow state is not guaranteed to exist on the server or after opening the link in a new tab.

Use `goto` rather than direct `history.pushState`/`replaceState` for framework-managed shallow navigation in SvelteKit 3. Verify current options and navigation-hook behavior in the migration guide.

## Close and restore behavior

For an overlay opened as a new history entry, browser Back should close it. Ensure an overlay opened from a direct route does not accidentally navigate away from the application when closed. Track whether the current entry was created by the overlay interaction, or provide an explicit URL fallback.

## Preferences

Persist only non-sensitive preferences. `runed` utilities such as `PersistedState` can help with cross-tab synchronization. Keep values JSON-serializable and plan for schema/version changes when the preference shape evolves.
