# Routing, Route Parameters, and Route Handlers

## Filesystem routing

SvelteKit routes live under `src/routes`. Keep route files focused on URL-specific composition, loading, form wiring, and navigation. Use route groups such as `(marketing)`, `(auth)`, and `(app)` to share layouts without adding URL segments.

A typical route folder may contain:

```text
src/routes/(app)/orders/[orderId=uuid]/
  +page.svelte
  +page.ts
  +error.svelte
```

Use `+page.ts`/`+page.server.ts` `load` functions for route data where appropriate. Use `+page.server.ts` actions for stable form handling when preferred by the application. Use `+server.ts` only for explicit HTTP endpoints, webhooks, streams, or protocol integrations.

## Typed parameter matchers in SvelteKit 3

SvelteKit 3 centralizes custom route matchers in `src/params.ts` using `defineParams` from `@sveltejs/kit/params`. A matcher can be a function returning a parsed value or `undefined`, or a Standard Schema that validates and transforms a segment. Confirm this API against the installed SvelteKit release.

```ts
import { defineParams } from '@sveltejs/kit/params';
import { z } from 'zod';

export const params = defineParams({
  uuid: z.uuid(),
  year: (value: string) => {
    if (!/^\d{4}$/.test(value)) return undefined;
    const year = Number(value);
    return year >= 2000 && year <= 2100 ? year : undefined;
  },
  tab: z.enum(['overview', 'activity', 'settings'])
});
```

Then use a matched parameter in a directory such as `[orderId=uuid]`. Matchers select a route and improve the type/shape of a parameter; they do not replace service authorization or validation of a broader input object.

## Optional and rest parameters

- `[slug]` matches one segment.
- `[[lang]]` is optional and can represent routes with or without a locale segment.
- `[...path]` captures a rest path and may match multiple segments.

Validate rest segments before using them in file paths, storage keys, or SQL. Do not concatenate an untrusted rest parameter into a filesystem path.

## Route ordering and layout composition

Static routes are more specific than unconstrained dynamic parameters. Constrained matchers can disambiguate route families. Optional and rest segments have lower precedence. When a route collision is possible, inspect the generated route manifest or write a route-level test instead of relying on intuition.

Use `+layout.svelte` for shared structural UI and `+page@...` layout breakouts for a print view, fullscreen reader, or other screen that intentionally leaves a parent shell. A parenthesized route group changes layout organization without changing the URL.

## Route entry guards

Use `svelte-guard` for directory-scoped route-entry checks. A `-guard.ts` file applies to its route directory and nested routes; parent guards run before child guards. Register the guard hook after the authentication hook has populated `event.locals`. Do not use a layout `load` as the only route-entry gate. Read [Authorization](authorization.md) for client-navigation, Remote Function, prerender, and static-adapter limitations, and [Hooks](hooks.md) for hook ordering.

## Page data and route shells

Where possible, let the route load the data it needs and pass a typed DTO to its view. Avoid a second server round trip merely to follow an architectural diagram. If the page uses a remote query, pass route params and filters as explicit arguments.

## HTTP handlers

For a `+server.ts` endpoint:

- Validate method, content type, size limits, and input schema.
- Authenticate and authorize using the same service/policy logic as other entry points.
- Set explicit cache, content-type, and security headers.
- Return a safe, documented response shape.
- For webhooks, verify authenticity and make processing idempotent.
- For streams, ensure the authorization check occurs before returning file or event bytes.

## Version-specific changes

SvelteKit 3 moved configuration into the Vite plugin, centralizes parameter matchers in `src/params.ts`, removes `$app/stores`, and changes shallow-routing APIs. Review the [SvelteKit 3 migration guide](https://svelte.dev/docs/kit/migrating-to-sveltekit-3) when migrating or using version-sensitive route behavior.
