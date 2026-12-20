# Tracing, Metrics, and Operational Observability

## Observe the operation, not just the request

Use the Pino logger and request-scoped context described in [Logging](logging.md). Use a request ID or trace ID to connect the route, service, database work, background delivery, and provider call that make up one business operation. Keep each signal focused: structured logs explain discrete events, traces explain latency and dependency relationships, and metrics show rates and trends.

## SvelteKit tracing

SvelteKit 3 can emit server-side OpenTelemetry spans for framework work such as `handle` hooks, server-side `load` functions, form actions, and Remote Functions. The tracing and instrumentation setup is documented as experimental and can add runtime overhead. Enable it deliberately, confirm adapter support, and consider limiting it to development/staging until the production impact is understood.

Follow the current [SvelteKit observability documentation](https://svelte.dev/docs/kit/observability) and use `src/instrumentation.server.ts` where supported by the deployment platform and adapter. Do not copy setup from an older SvelteKit config format into a SvelteKit 3 Vite configuration.

## Span attributes

Add low-cardinality, non-sensitive attributes such as operation name, resource type, provider name, tenant tier, and result category. Avoid raw email addresses, full user IDs, tokens, file names, or arbitrary request values as span attributes. Never attach credentials or personal content to traces.

## Metrics

Useful metrics include:

- request and remote-operation latency by route/operation;
- error rate by safe category;
- database pool saturation and query duration;
- outbox queue age, attempts, and dead-letter count;
- provider timeout/throttle rate;
- live listener connections and reconnect count;
- notification delivery latency.

Keep metric labels low-cardinality. Use logs or traces for individual request identifiers rather than adding them as metric dimensions.

## Operational alerts

Alert on conditions that users feel: rising server error rates, sustained latency, unavailable DB connections, a stalled outbox, provider delivery failures, or a broken event listener. Define thresholds from observed baselines and service-level expectations rather than arbitrary one-size-fits-all numbers.

## Correlation and privacy

Use the same trace/request ID in logs and durable outbox records where it helps correlate delivery. Apply the same redaction rules to logs, traces, metrics exemplars, screenshots, and test artifacts. Observability data often has wider access and longer retention than application data; treat it as a sensitive data store.
