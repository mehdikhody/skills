# SvelteKit Layouts and Application Shells

## Separate route layout wiring from visual layout components

A SvelteKit `+layout.svelte` is a framework composition point. It may read layout data, render the route's child snippet, and wire navigation. It should not become a large reusable UI component or contain business authorization logic.

Build reusable visual shells under `src/lib/components/layouts/`. A route layout should pass explicit display data into that component.

```text
src/lib/components/layouts/
  AppLayout.svelte
  PublicLayout.svelte
  AuthLayout.svelte
  AdminLayout.svelte
  Sidebar.svelte
  MobileNavigation.svelte

src/routes/
  +layout.svelte
  (app)/+layout.svelte
  (public)/+layout.svelte
```

Do not create a separate layout component for every route if they are visually identical. Use a small number of well-defined shells with typed inputs.

## Layout responsibilities

A layout component may own:

- application header, sidebars, mobile navigation, breadcrumbs, and content frame;
- active navigation presentation supplied as an `activePath` or explicit active item;
- responsive navigation open/collapsed state;
- theme-aware presentation and layout-level slots/snippets;
- global visual containers and shared notification/account controls.

A layout component should not own:

- authentication/session resolution;
- resource-level permission decisions;
- database queries or server-only service calls;
- private environment access;
- business workflows that belong to a page or feature component.

Supply minimal client-safe actor and navigation projections from server layout data. A hidden menu item is presentation only, never authorization.

## Route layout example

```svelte
<!-- src/routes/(app)/+layout.svelte -->
<script lang="ts">
  import AppLayout from '#lib/components/layouts/AppLayout.svelte';

  let { data, children } = $props();
</script>

<AppLayout actor={data.actor} activePath={data.pathname}>
  {@render children()}
</AppLayout>
```

The server load prepares only what the shell needs:

```ts
// src/routes/(app)/+layout.server.ts
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async ({ locals, url }) => ({
  actor: locals.user
    ? { id: locals.user.id, displayName: locals.user.displayName, role: locals.user.role }
    : null,
  pathname: url.pathname
});
```

Do not serialize the complete auth session, full ORM record, or permission internals into layout data. If route guards require server re-evaluation on client navigation, make the root server layout depend on `url.pathname` as described in [Authorization](authorization.md).

## Layouts must be Storybook subjects

Create stories for each reusable layout, not only pages that happen to render inside it. Layout stories make global chrome, responsive navigation, content sizing, and overflow behavior reviewable without starting the live app.

At minimum, cover:

- desktop expanded sidebar;
- desktop collapsed sidebar;
- mobile navigation closed and open;
- current/active navigation item;
- guest and authenticated actor;
- role-limited or feature-limited navigation;
- long title, long organization name, and overflowing menu content;
- light/dark theme and RTL where the product supports them.

Mock layout inputs with deterministic actor and navigation fixtures. Render a representative child content snippet to inspect content boundaries, scroll areas, sticky elements, and safe-area padding.

For story setup and review, see [Storybook](storybook.md) and [UI review](ui-review.md).

## Layout data and authorization

A server layout load is useful for supplying the actor projection and shared shell data. It is not a route guard and it is not the sole place to enforce access. Layout and page server loads can execute in parallel; use `svelte-guard` for route-entry gating and service policies for resource/action authorization.

Avoid a broad layout query that fetches every navigation badge or resource count on every route if it makes unrelated routes expensive. Keep shared layout data small, cache only safe values, and use targeted updates for frequently changing badges.
