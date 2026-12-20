# Utility Libraries: Runed and Lodash

Use the framework's built-in runes and JavaScript APIs first. When a repeated pattern is genuinely useful, prefer **Runed** for Svelte 5 reactive/lifecycle utilities and **Lodash** for general-purpose data manipulation. Do not hand-roll a utility that one of these packages already provides, but do not add abstraction for a one-line native operation either.

## Install

```bash
npm install runed lodash
npm install -D @types/lodash
```

Runed ships its own TypeScript declarations. Lodash's types are installed separately through `@types/lodash`; keep that package in development dependencies. Keep the lockfile committed and use the exact installed APIs.

## Runed: Svelte 5 reactive utilities

Runed is a collection of Svelte 5 utilities built around runes. It enhances Svelte's own reactivity rather than replacing `$state`, `$derived`, `$effect`, or context.

Useful categories and use cases include:

| Category | Utilities / use cases |
|---|---|
| Reactive observation | `watch`, `extract`, and `resource` for observing or coordinating reactive values and async resources |
| URL state | `useSearchParams` from `runed/kit` for reactive query-string state |
| State persistence/history | `PersistedState`, `Previous`, and `StateHistory` for preferences, previous values, and undo/history-style interfaces |
| State machines | `FiniteStateMachine` for explicit multi-step flows and constrained transitions |
| Rate control | `Debounced`, `Throttled`, `useDebounce`, and `useThrottle` for user input, resize, and repeated events |
| DOM measurements | `ElementSize`, `ElementRect`, `ScrollState`, and `TextareaAutosize` for layout-aware components |
| DOM observation | `useIntersectionObserver`, `useResizeObserver`, and `useMutationObserver` for visibility, size, and external DOM changes |
| Browser events | `useEventListener`, `activeElement`, `onClickOutside`, `IsFocusWithin`, and `PressedKeys` |
| Browser sensors | `IsDocumentVisible`, `IsIdle`, and `useGeolocation` where the product needs visibility, idle, or location awareness |
| Animation/lifecycle | `AnimationFrames`, `IsMounted`, `onCleanup`, and `useInterval` for managed lifecycles and timed UI behavior |
| Context | `Context` for typed component-subtree context without repeated boilerplate |

Use the package documentation to verify exact constructor and option signatures for the installed version. These utilities evolve as Svelte 5 APIs evolve.

### Example: keep filters in a typed URL query string

`useSearchParams` is particularly useful in SvelteKit list, search, and reporting pages where filters should be bookmarkable and shareable. The same schema can validate the incoming query parameters in the server load.

```ts
// src/lib/schemas/product-search.schema.ts
import { z } from 'zod';

export const productSearchSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  filter: z.string().trim().max(100).default(''),
  sort: z.enum(['newest', 'oldest', 'price']).default('newest')
});
```

```svelte
<script lang="ts">
  import { useSearchParams } from 'runed/kit';
  import { productSearchSchema } from '#lib/schemas/product-search.schema';

  const params = useSearchParams(productSearchSchema, {
    debounce: 250,
    pushHistory: false,
    noScroll: true
  });
</script>

<label>
  Search products
  <input bind:value={params.filter} />
</label>

<label>
  Sort
  <select bind:value={params.sort}>
    <option value="newest">Newest</option>
    <option value="oldest">Oldest</option>
    <option value="price">Price</option>
  </select>
</label>
```

```ts
// src/routes/products/+page.server.ts
import type { PageServerLoad } from './$types';
import { validateSearchParams } from 'runed/kit';
import { productSearchSchema } from '#lib/schemas/product-search.schema';
import { ProductService } from '#lib/server/services/product.service';

export const load: PageServerLoad = async ({ url, locals }) => {
  const { data } = validateSearchParams(url, productSearchSchema);
  return {
    products: await ProductService.search({ ...data, actor: locals.user })
  };
};
```

The server must still validate and authorize the query independently. URL parameters are user input, not trusted application state. Use the same schema where possible, but keep tenant scoping and access policy inside the service/query layer.

### Example: debounce a search action

```svelte
<script lang="ts">
  import { useDebounce } from 'runed';

  let search = $state('');
  let results = $state<string[]>([]);
  let pending = $state(false);

  const runSearch = useDebounce(
    async () => {
      pending = true;
      try {
        results = await searchCatalog(search.trim());
      } finally {
        pending = false;
      }
    },
    () => 250
  );

  function onInput(value: string) {
    search = value;
    runSearch();
  }
</script>

<input
  value={search}
  oninput={(event) => onInput(event.currentTarget.value)}
  aria-label="Search catalog"
/>
{#if pending}<p>Searching…</p>{/if}
```

The real search function should call the application's transport boundary, not import database or server modules into the component. Handle cancellation/stale responses when the request can overlap; debouncing alone does not guarantee response ordering.

### Example: observe visibility for lazy UI

```svelte
<script lang="ts">
  import { useIntersectionObserver } from 'runed';

  let target = $state<HTMLElement | null>(null);
  let visible = $state(false);

  useIntersectionObserver(
    () => target,
    ([entry]) => {
      visible = entry?.isIntersecting ?? false;
    },
    { threshold: 0.1 }
  );
</script>

<section bind:this={target}>
  {#if visible}
    <ExpensiveVisualization />
  {:else}
    <div aria-hidden="true" class="visualization-placeholder"></div>
  {/if}
</section>
```

Use this for deferring heavy visualization or media work, not to hide meaningful content from assistive technology or search indexing. Consider `IsInViewport` for a simple visibility state and the observer directly when custom pause/resume behavior is needed.

### Runed guidance

- Prefer Runed for Svelte-aware debounce/throttle, DOM observation, lifecycle cleanup, reactive persistence, and browser sensors.
- Use `useSearchParams` when URL query parameters are genuinely part of the reactive UI state; continue to validate query values at the server boundary.
- Use `PersistedState` only for non-sensitive preferences. Never persist sessions, tokens, permissions, or server-trusted values in browser storage.
- Use `FiniteStateMachine` for workflows with real transition rules (wizard, upload, checkout, editor modes), not for a two-state boolean.
- Use browser/DOM utilities only in browser-safe component or `.svelte.ts` contexts. Avoid touching `window`, `document`, or local storage during server rendering.
- Use one source of truth. Do not wrap a native rune in Runed without gaining lifecycle, typing, or behavior value.

## Lodash: general-purpose data utilities

Lodash complements native JavaScript for data transformations used by server services, pure domain helpers, and UI view-model preparation.

| Category | Useful methods | Typical use |
|---|---|---|
| Arrays | `chunk`, `compact`, `flatten`, `uniqBy`, `differenceBy`, `intersectionBy` | Grouping into pages, deduplication by identity, set-like comparisons |
| Collections | `groupBy`, `keyBy`, `partition`, `orderBy`, `sortBy`, `countBy` | Building view-model lookup maps, grouped lists, deterministic ordering |
| Objects | `get`, `has`, `pick`, `omit`, `merge`, `cloneDeep` | Safe access to optional nested fields, shaping values, merging trusted configuration |
| Strings | `camelCase`, `kebabCase`, `startCase`, `truncate`, `words` | Display formatting and normalization |
| Function control | `debounce`, `throttle`, `once`, `memoize` | Generic function wrapping and memoization outside Svelte lifecycle-aware code |
| Numbers | `clamp`, `inRange`, `random`, `round` | Small, predictable numerical helpers |

Prefer native `map`, `filter`, `reduce`, `Set`, `Map`, `Intl`, `URLSearchParams`, and `structuredClone` when they already express the behavior clearly. For reactive UI timing and DOM lifecycle, prefer Runed over Lodash's generic `debounce`/`throttle` so cleanup and reactivity stay aligned with Svelte.

### Example: group and index records

```ts
import groupBy from 'lodash/groupBy';
import keyBy from 'lodash/keyBy';
import orderBy from 'lodash/orderBy';

type Ticket = {
  id: string;
  status: 'open' | 'closed';
  priority: number;
};

export function buildTicketViewModel(tickets: Ticket[]) {
  return {
    byId: keyBy(tickets, 'id'),
    byStatus: groupBy(tickets, 'status'),
    ordered: orderBy(tickets, ['priority', 'id'], ['desc', 'asc'])
  };
}
```

Keep utility calls inside a pure mapper or query/view-model boundary. Do not let Lodash decide authorization, tenant visibility, database query scope, or domain policy.

### Example: remove duplicates by stable identity

```ts
import uniqBy from 'lodash/uniqBy';

const uniqueMembers = uniqBy(members, (member) => member.userId);
```

### TypeScript configuration

`@types/lodash` supplies the declarations. Default subpath imports such as `import groupBy from 'lodash/groupBy'` require TypeScript's normal CommonJS interop support (`esModuleInterop` or `allowSyntheticDefaultImports`). Follow the repository's established TypeScript module configuration; do not weaken compiler settings just for an import style.

## Safety and performance rules

- Import only the Lodash methods needed by a module; avoid importing the full namespace into a small browser component.
- Do not use generic object merge or path mutation on untrusted input. Validate first and avoid prototype-sensitive keys.
- `cloneDeep` is not a universal serializer and does not replace a domain-specific copy/DTO mapping.
- `memoize` requires a bounded lifetime/key strategy; unbounded memoization can grow memory indefinitely.
- Prefer server-only code for heavy transformations over sending large collections to the browser solely to reshape them.

## References

- [Runed documentation](https://runed.dev/docs)
- [Runed getting started](https://runed.dev/docs/getting-started)
- [Runed reactive URL parameters](https://runed.dev/docs/utilities/use-search-params)
- [Runed debouncing](https://runed.dev/docs/utilities/use-debounce)
- [Runed DOM intersection observer](https://runed.dev/docs/utilities/use-intersection-observer)
- [Runed browser geolocation](https://runed.dev/docs/utilities/use-geolocation)
- [Runed state machines](https://runed.dev/docs/utilities/finite-state-machine)
- [Runed utilities index](https://runed.dev/docs)
- [Lodash documentation](https://lodash.com/docs/)
- [Lodash package](https://www.npmjs.com/package/lodash)
- [Lodash TypeScript declarations](https://www.npmjs.com/package/@types/lodash)
