# Storybook for Components, Pages, and Layouts

## Storybook is the UI development and review environment

Use Storybook as the single place to develop, inspect, and review the visual UI. This includes reusable components, composed page views, and application layouts. Do not use the live SvelteKit application as a visual-review environment, and do not start a separate running app to inspect a UI change.

Use the current SvelteKit Storybook framework integration and the setup instructions for the installed Storybook version. Current Storybook 11 documentation lists SvelteKit 3 and Vite 8 as minimum requirements; if the repository is on an older framework toolchain, choose a compatible Storybook major rather than upgrading the application implicitly. Keep Storybook configuration aligned with the actual application theme, CSS, fonts, breakpoints, and design tokens.

Set up and run the visual workshop with the repository's package manager. With npm, the standard commands are:

```bash
npm create storybook@latest
npm run storybook
npm run build-storybook
```

The first command is for initial setup only. Use the existing Storybook script for day-to-day visual work; do not boot the live SvelteKit application to review a story.

## Required story coverage

### Components

Create stories for reusable UI primitives and feature components. Cover meaningful variants and states such as:

- default, dense/compact, and size variants;
- loading, pending, success, and failed states;
- empty, populated, and long-content states;
- disabled, read-only, selected, and permission-limited states;
- destructive confirmation and validation behavior;
- theme, locale, RTL, and responsive variants where supported.

### Pages

Create stories for substantial `*PageView.svelte` files. A page story should supply deterministic DTOs and callbacks, rather than importing a route's server data loader, service, database, or remote runtime module.

Cover at minimum: normal populated page, empty state, loading/pending state, error state, permission-limited/read-only state, and a realistic long-content case where those states apply. Use story args/controls for useful variation and interaction tests for behavior.

### Layouts

Create stories for reusable application layouts and route-level visual shells. Layouts are first-class Storybook subjects, not merely decorators hidden behind page stories.

Story the layout component itself, including variants such as:

- desktop sidebar expanded and collapsed;
- mobile navigation drawer or bottom navigation open and closed;
- active route/navigation item;
- signed-in actor, guest, and role-limited navigation;
- notification badge or account menu open;
- long application title, long organization name, and overflowing navigation;
- light/dark theme and RTL direction where supported.

Use mock `actor`, `navigationItems`, `activePath`, and content/snippet props. Do not import `+layout.server.ts`, auth internals, `locals`, DB clients, or private environment values into a story.

## Keep UI code storyable

The route shell owns SvelteKit-specific data acquisition and navigation wiring. Reusable components, page views, and layout components receive typed display data and callbacks. Keep server loading and service calls outside the component being rendered by Storybook.

For example, the route layout may pass data into a reusable shell:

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

Story `AppLayout.svelte` directly with deterministic props and a representative content snippet. Do not make the Storybook story depend on the route file.

## Example: story a reusable application layout

Use a small story wrapper when the layout expects a child snippet. This keeps the story's inputs serializable and allows the preview to render representative content.

```svelte
<!-- AppLayoutStory.svelte (story fixture) -->
<script lang="ts">
  import AppLayout from './AppLayout.svelte';

  interface Props {
    actor: { id: string; displayName: string; role: string } | null;
    activePath: string;
    sidebarCollapsed?: boolean;
    mobileNavigationOpen?: boolean;
  }

  let {
    actor,
    activePath,
    sidebarCollapsed = false,
    mobileNavigationOpen = false
  }: Props = $props();
</script>

<AppLayout {actor} {activePath} {sidebarCollapsed} {mobileNavigationOpen}>
  <main>
    <h1>Orders</h1>
    <p>Representative page content for inspecting the layout frame.</p>
  </main>
</AppLayout>
```

```svelte
<!-- AppLayoutStory.stories.svelte; native Svelte CSF syntax for Storybook 11 -->
<script module lang="ts">
  import preview from '../../../../.storybook/preview';
  import AppLayoutStory from './AppLayoutStory.svelte';

  const { Story } = preview.meta({
    component: AppLayoutStory,
    parameters: { layout: 'fullscreen' }
  });
</script>

<Story
  name="Desktop Expanded"
  args={{
    actor: { id: 'user-1', displayName: 'Ada Lovelace', role: 'admin' },
    activePath: '/orders',
    sidebarCollapsed: false
  }}
/>

<Story
  name="Desktop Collapsed"
  args={{
    actor: { id: 'user-1', displayName: 'Ada Lovelace', role: 'admin' },
    activePath: '/orders',
    sidebarCollapsed: true
  }}
/>

<Story
  name="Mobile Navigation Open"
  args={{
    actor: { id: 'user-1', displayName: 'Ada Lovelace', role: 'admin' },
    activePath: '/orders',
    mobileNavigationOpen: true
  }}
/>
</svelte>
```

Adjust the relative preview import and prop names to the repository. Keep the story wrapper as a fixture; the production layout remains the component under review.

## Story structure and fixtures

- Keep fixtures deterministic and local to the story or a small story-only fixture module.
- Give stories descriptive names that communicate the state, not just `Test1` or `Variant2`.
- Use the story format supported by the installed Storybook version. Keep TypeScript metadata and args aligned with the component's public props.
- Use decorators for shared preview concerns such as app CSS, theme, locale, or a required context provider. Do not put an entire route/server runtime into a decorator.
- Use full-screen story layout for pages and app shells; use centered/padded story layout for smaller components.
- Prefer independent story state. Avoid mutable singleton fixtures shared across unrelated stories.

## SvelteKit runtime limits

Storybook renders UI outside the normal SvelteKit request lifecycle. It cannot provide a real database, private environment values, authenticated server session, or arbitrary server-only runtime modules. SvelteKit private modules and server-only Remote Functions must not be imported by story-rendered components.

Mock browser-facing dependencies at the UI boundary. For navigation, pass an `onNavigate` callback or a lightweight story-only location mock. For server results, pass a typed fixture representing the loaded state. Do not attempt to make the Storybook story execute a real service or private remote.

If Storybook cannot load a view because the view imports server-only code, fix the component/page/layout boundary or provide a narrow story mock. Do not switch to inspecting the live application as a workaround.

## Review and tests

Run Storybook with the project's configured Storybook script and review all relevant stories in its UI. Use the viewport controls, theme/global controls, accessibility checks, and interaction tests. Storybook interaction tests are useful for component workflows; they do not replace unit tests for domain/state logic, service integration tests with a real test database, or Playwright E2E tests for full application journeys.

Storybook is not automatically a pixel-diff visual regression system. Use the project's configured visual test capability when screenshot comparisons are required.

## References

- [Storybook for SvelteKit](https://storybook.js.org/docs/get-started/frameworks/sveltekit)
- [Building pages and screens with Storybook](https://storybook.js.org/docs/writing-stories/build-pages-with-storybook)
- [Storybook interaction testing](https://storybook.js.org/docs/writing-tests/interaction-testing)
- [Storybook viewport tool](https://storybook.js.org/docs/essentials/viewport)
