# Empty, loading, feedback, and error states

Use these references when designing UI for no data, delayed work, synchronization, alerts, failed navigation, or user feedback.

## General gallery examples

- `../examples/gallery/cards/skeleton-loading.svelte` — skeleton/loading layout.
- `../examples/gallery/cards/no-team-members.svelte` — empty team state.
- `../examples/gallery/cards/not-found.svelte` — not-found state.
- `../examples/gallery/cards/anomaly-alert.svelte` — anomaly / attention state.
- `../examples/gallery/cards/feedback-form.svelte` — user feedback collection.
- `../examples/gallery/cards/report-bug.svelte` — error-report workflow.
- `../examples/gallery/cards/live-waveform.svelte` — live/active visualization surface.

## Domain gallery examples

- `../examples/domain-gallery/cards/empty-connect-bank.svelte`
- `../examples/domain-gallery/cards/empty-distribute-track.svelte`
- `../examples/domain-gallery/cards/empty-explore-catalog.svelte`
- `../examples/domain-gallery/cards/loading-card.svelte`
- `../examples/domain-gallery/cards/syncing-state.svelte`
- `../examples/domain-gallery/cards/new-milestone.svelte`

## Patterns to preserve

- **Empty:** explain why the region has no content and give a next action when one exists.
- **Loading:** keep the layout stable where possible; use skeletons when the expected content shape is known and a spinner for short indeterminate actions.
- **Syncing:** communicate what is happening without implying completion before it is true.
- **Error / anomaly:** explain what needs attention and make the recovery or escalation path clear.
- **Feedback:** provide a focused way to report or describe the problem.

Do not use a generic empty state for errors, permission problems, and genuinely empty datasets interchangeably. Keep status copy accurate to the real application state.
