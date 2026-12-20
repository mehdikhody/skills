# Route Shells and Full-Page Views

## Keep route files focused

A route file composes framework data, parameters, navigation, and server transport. It should not become a second service layer or contain complex domain decisions.

Use `+page.svelte` and `+layout.svelte` for framework-level composition. Use `load` where it is the stable and natural way to fetch data. If the project explicitly uses experimental Remote Functions, a route can call those from the shell and pass results down to a view.

## When to create a `*PageView.svelte`

Extract a full-page view when it is substantial, reused, benefits from isolated Storybook development, or has enough interaction/state that a prop contract improves clarity. Do not create a wrapper around a few lines of simple page markup just to match a naming convention.

A useful path is:

`src/lib/components/pages/orders/OrdersPageView.svelte`

The view receives typed DTOs and callback props. It may compose feature widgets and design-system primitives. It should not import `#lib/server/*` or remote runtime definitions.

## Route wiring example

```svelte
<!-- src/routes/(app)/orders/+page.svelte -->
<script lang="ts">
  import OrdersPageView from '#lib/components/pages/orders/OrdersPageView.svelte';
  import { placeOrder } from '#lib/remotes/orders.remote.ts';

  let { data } = $props();
</script>

<OrdersPageView
  actor={data.actor}
  orders={data.orders}
  onPlaceOrder={(input) => placeOrder(input)}
/>
```

This sample assumes the project has enabled Remote Functions. For a stable load/action architecture, pass the loaded data and an action callback from the same route instead.

## View contract

- Pass only the fields the page needs, not a raw ORM record or full server session.
- Pass a minimal actor/ability projection for visual permission hints.
- Use callbacks for mutations, filter changes, selection, and navigation intent.
- Keep pending/error state close to the interaction that it describes.
- Make long lists, loading states, empty states, and failed states explicit.
- Provide a skeleton only when it improves perceived continuity and is stable enough to maintain.

## Responsive application shell

For interactive applications, choose navigation patterns based on information architecture and device constraints. A mobile bottom navigation can work for a small number of top-level destinations; a drawer may be better for dense navigation. Desktop sidebars should be collapsible when space is limited. Do not force a mobile tab bar onto content sites or admin tools where it does not fit.

Respect safe areas for fixed elements on modern mobile devices. Account for keyboard overlays, dynamic viewport height, and content scroll regions. Avoid nested scroll containers unless their behavior is intentional and tested.

## Important UI states

Every operational view should deliberately handle the states it can reach:

- initial/loading
- pending mutation (block accidental duplicates)
- success/updated
- validation failure
- authorization/read-only
- empty result
- unavailable/server failure
- long or unusually formatted content

The main action and its result should be apparent. Do not let a transient toast be the only indication that a durable operation succeeded or failed.

## Storybook page stories

Create Storybook stories for substantial `*PageView.svelte` screens. Supply deterministic DTOs and callback props from fixtures. Include populated, empty, loading/pending, error, permission-limited/read-only, and long-content cases when applicable. Compose a page story inside its relevant reusable layout story or decorator so the page's spacing, width, header, and navigation context are visible. Do not import route loaders, server services, auth internals, DB modules, or remote runtime functions into a page story. See [Storybook](storybook.md).
