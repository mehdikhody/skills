# Dashboards and data surfaces

Use this guide for KPI summaries, analytical workspaces, invoices, tables, lists of activity, and data-heavy cards.

## Full dashboard example

Start with `../examples/blocks/dashboard-01/+page.svelte`. It composes:

- `components/app-sidebar.svelte` and `components/site-header.svelte` for the application shell.
- `components/section-cards.svelte` for the summary/KPI region.
- `components/chart-area-interactive.svelte` for an interactive time-series view.
- `components/data-table.svelte` for the primary dataset.
- `components/data-table-*.svelte`, `components/data-table-features.ts`, `components/schemas.ts`, and `data.ts` for supporting table cells, metadata, types, and sample data.

Read the parent page and these components together when using this as a dashboard reference. It is a multi-file design, not a single self-contained card.

## Analytics and metrics cards

General gallery:

- `../examples/gallery/cards/analytics-card.svelte`
- `../examples/gallery/cards/bar-chart-card.svelte`
- `../examples/gallery/cards/bar-visualizer-card.svelte`
- `../examples/gallery/cards/pie-chart-card.svelte`
- `../examples/gallery/cards/visitors.svelte`
- `../examples/gallery/cards/observability-card.svelte`
- `../examples/gallery/cards/usage-card.svelte`
- `../examples/gallery/cards/contributions-activity.svelte`
- `../examples/gallery/cards/contributors.svelte`
- `../examples/gallery/cards/anomaly-alert.svelte`

Domain gallery:

- `../examples/domain-gallery/cards/contribution-history.svelte`
- `../examples/domain-gallery/cards/dividend-income.svelte`
- `../examples/domain-gallery/cards/index-investing.svelte`
- `../examples/domain-gallery/cards/power-usage.svelte`
- `../examples/domain-gallery/cards/savings-progress.svelte`
- `../examples/domain-gallery/cards/savings-targets.svelte`
- `../examples/domain-gallery/cards/stock-performance.svelte`

## Tables, invoices, and transaction lists

- `../examples/blocks/dashboard-01/components/data-table.svelte` — full table composition with related cell components.
- `../examples/gallery/cards/invoice.svelte` — invoice summary / document surface.
- `../examples/domain-gallery/cards/recent-transactions.svelte` — recent activity list.
- `../examples/domain-gallery/cards/payments.svelte` — payment summary/list.
- `../examples/domain-gallery/cards/upcoming-payments.svelte` — scheduled payment items.
- `../examples/domain-gallery/cards/claimable-balance.svelte` — available/claimable balance.
- `../examples/domain-gallery/cards/payout-threshold.svelte` — payout threshold information.

## Composition guidance

- Put the key metric and its context before secondary breakdowns.
- Make table columns and row actions scannable; keep status, owner, dates, and numeric values visually consistent.
- Use chart-plus-table composition when users need both a trend overview and inspectable records.
- Distinguish real-time/current status from historical metrics in labels and supporting copy.
- Replace all sample figures and labels with domain-accurate data; the included data is illustrative.
