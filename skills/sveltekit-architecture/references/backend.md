# Backend Layers and Use-Case Design

## Responsibilities

| Layer | Typical location | Owns |
|---|---|---|
| Transport | `#lib/remotes/*.remote.ts`, route handlers, jobs | Protocol parsing, request identity, response/status mapping |
| Service | `#lib/server/services/*.service.ts` | One business operation, orchestration, authorization sequence, transaction boundary |
| Domain | `#lib/server/domain/*.domain.ts` | Pure calculations, state transitions, business invariants |
| Policy | `#lib/server/policies/*.policy.ts` | Whether an actor may perform an action on a current resource |
| Query | `#lib/server/queries/*.query.ts` | SQL, persistence projections, visibility scopes, guarded writes |
| Table | `#lib/server/db/tables/*.table.ts` | Drizzle schema, constraints, indexes, inferred row types |
| Adapter | `#lib/server/adapters/*.adapter.ts` | External services and replaceable I/O implementations |

The exact file layout is flexible. Dependency direction is not: domain logic must not depend on services, queries, adapters, SvelteKit, or environment modules. Queries should not decide application authorization. Transport handlers should not contain the business operation.

## Functional core

Keep business rules in pure functions. Inputs should be plain values or narrow domain types. Pass dependencies such as the current date, exchange rates, or generated IDs as arguments. Return a decision or typed expected failure.

```ts
export interface StockLine {
  productId: string;
  unitPriceCents: number;
  available: number;
  quantity: number;
}

export interface OrderPlan {
  subtotalCents: number;
  totalCents: number;
  deductions: Array<{ productId: string; quantity: number }>;
}

export const OrderDomain = {
  plan(lines: StockLine[]): OrderPlan | { kind: 'invalid' | 'insufficient-stock' } {
    if (lines.length === 0) return { kind: 'invalid' };
    if (lines.some((line) => !Number.isInteger(line.quantity) || line.quantity < 1)) {
      return { kind: 'invalid' };
    }
    if (lines.some((line) => line.quantity > line.available)) {
      return { kind: 'insufficient-stock' };
    }

    const subtotalCents = lines.reduce(
      (sum, line) => sum + line.unitPriceCents * line.quantity,
      0
    );
    return {
      subtotalCents,
      totalCents: subtotalCents,
      deductions: lines.map(({ productId, quantity }) => ({ productId, quantity }))
    };
  }
};
```

The example is intentionally small. Real order planning should also validate currency, duplicate product lines, maximum quantities, integer overflow assumptions, discounts, tax, and rounding policy.

## Imperative service shell

A service loads current state, applies visibility and authorization, delegates pure decisions, executes persistence, and schedules side effects.

```ts
export const OrderService = {
  async place(actor: Actor | null, input: PlaceOrderInput): Promise<PlaceOrderOutcome> {
    if (!actor) return { kind: 'unauthenticated' };

    return withTx(async () => {
      const products = await ProductQuery.findForOrder(actor.organizationId, input.items);
      if (products.length !== input.items.length) return { kind: 'missing' } as const;

      const plan = OrderDomain.plan(toStockLines(products, input.items));
      if ('kind' in plan) return plan;

      const changed = await ProductQuery.decrementStockGuarded(
        actor.organizationId,
        plan.deductions
      );
      if (!changed) return { kind: 'conflict', reason: 'stock-changed' } as const;

      const order = await OrderQuery.insert(actor, plan);
      afterCommit(() => OrderEvents.orderPlaced({ orderId: order.id }));
      return { kind: 'placed', orderId: order.id } as const;
    });
  }
};
```

Adapt the transaction/result mechanics to the actual DB abstraction. The important rule is that the service owns the whole use case. Avoid passing raw `Request`, `RequestEvent`, form objects, or framework-specific objects into the domain layer.

## Query layer

Queries describe persistence: `findById`, `listVisible`, `insert`, and narrowly named guarded mutations. They may accept explicit tenant or actor-scope values, but should not independently decide whether the actor is allowed to perform a business action. Keep SQL filters, row projections, and transaction participation close to the query code.

## Server-only boundaries

Put credentials, DB clients, provider SDKs, auth internals, and server services under `src/lib/server/` or in `*.server.ts` modules. Keep their imports out of browser-facing components and shared modules. Use lint rules to enforce the boundary because test tooling may not enforce the same import graph as the production build.

Type-only imports may be safe when they erase at runtime, but verify the generated dependency graph and avoid importing server value exports from client code. A type import is not a reason to expose secret-bearing shapes as a public client contract.

## Do not over-layer

A CRUD screen with no independent domain rule may need only a route, a schema, a service, and a query. Add a dedicated domain module, policy object, event abstraction, or adapter when it owns a real rule or boundary. Keep the architecture navigable, not ceremonial.
