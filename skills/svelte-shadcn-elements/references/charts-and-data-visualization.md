# Charts and data visualization

Use this guide whenever the task calls for a chart, graph, visual comparison, or tooltip/legend treatment.

The chart examples are standalone Svelte files in `../examples/blocks/`. Most use LayerChart together with the shadcn-svelte Chart wrapper. Open the exact variant that matches the data shape and interaction you need.

## Chart families

| Family | Example files | Variations represented |
|---|---|---|
| Area | `chart-area-*.svelte` (10 files) | Default, axes, gradient, icons, interactive, legend, linear, stacked, stacked-expand, step |
| Bar | `chart-bar-*.svelte` (10 files) | Default, active, horizontal, interactive, labels, custom labels, mixed series, multiple series, negative values, stacked |
| Line | `chart-line-*.svelte` (10 files) | Default, dots, dot colors/custom dots, interactive, labels/custom labels, linear, multiple series, step |
| Pie / donut | `chart-pie-*.svelte` (11 files) | Simple, donut, active donut, donut text, interactive, labels, custom labels, label list, legend, separator behavior, stacked |
| Radar | `chart-radar-*.svelte` (14 files) | Default, dots, grid treatments, fill treatments, icons, labels, legend, multiple series, radius, lines-only |
| Radial | `chart-radial-*.svelte` (6 files) | Simple, grid, label, shape, stacked, center text |
| Tooltip | `chart-tooltip-*.svelte` (9 files) | Default, advanced content, formatter, icons, indicator variants, custom labels, label formatter, no label |

## Useful starting points

- `../examples/blocks/chart-area-default.svelte` — a simple area series with an X axis and tooltip.
- `../examples/blocks/chart-bar-default.svelte` — a simple bar series.
- `../examples/blocks/chart-line-default.svelte` — a simple line series.
- `../examples/blocks/chart-pie-simple.svelte` — a simple categorical distribution.
- `../examples/blocks/chart-radar-default.svelte` — a radar comparison.
- `../examples/blocks/chart-radial-simple.svelte` — a radial metric.
- `../examples/blocks/chart-tooltip-default.svelte` — tooltip baseline.
- `../examples/blocks/chart-area-interactive.svelte`, `chart-bar-interactive.svelte`, `chart-line-interactive.svelte`, and `chart-pie-interactive.svelte` — interaction-focused variants.

## Selection guidance

Choose the chart by the question the data should answer, not by visual novelty. Use time-series charts for trends, bars for category comparison, pie/donut for a small part-to-whole view, and radar only when comparing several dimensions on a shared scale. Prefer direct labels or a useful legend where they reduce decoding effort. Use a table or text summary alongside the chart when exact values matter.

## Dependencies and adaptation

The examples commonly import `layerchart`, `d3-scale`, `d3-shape`, Svelte easing helpers, and shadcn-svelte Chart/Card components. Verify the project's existing charting stack before copying a sample. Preserve meaningful axis labels, units, tooltip formatting, empty-data handling, and responsive sizing; do not copy demo values into a real product.
