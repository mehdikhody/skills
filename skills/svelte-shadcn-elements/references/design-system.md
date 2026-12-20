# Design system and visual language

Use this guide when the task is primarily about the look and feel of an interface, visual consistency, typography, or selecting and composing common UI primitives.

## Start here

- `../examples/gallery/cards/style-overview.svelte` — compact design-system overview showing semantic color swatches and the active font/style labels.
- `../examples/gallery/cards/typography-specimen.svelte` — heading/body hierarchy, readable paragraph rhythm, and a feedback dialog with labeled fields.
- `../examples/gallery/cards/ui-elements.svelte` — a broad primitive showcase: button variants, item rows, slider, input group, textarea, badges, radio controls, checkboxes, and alert dialog.
- `../examples/gallery/cards/icon-preview-grid.svelte` — icon comparison/reference grid.

## Visual principles visible in the examples

- **Use semantic colors.** The visual overview is based on roles such as `background`, `foreground`, `primary`, `secondary`, `muted`, `accent`, and `destructive`, with chart colors kept in a separate chart palette. Prefer the host project's semantic tokens over hard-coded color values.
- **Establish type hierarchy.** Give page/card titles a clear role, keep supporting copy quieter, and use readable line-height for multi-line descriptions. The typography specimen is the best reference for heading/body contrast and paragraph cadence.
- **Group controls by task.** The primitive showcase composes controls into compact, purposeful groups rather than presenting disconnected widgets. Use field labels and helper text close to the control they explain.
- **Use card structure where it adds meaning.** Header, content, and footer areas can separate context, information, and actions. Avoid wrapping every small item in a card when a simple row is clearer.
- **Keep status and emphasis consistent.** Use badges and variants to communicate status or importance, not as decoration.
- **Treat icons as supporting signals.** Keep icon sizes and alignment consistent with their adjacent text; choose one icon set already used by the target application.

## Applying the references

Use `style-overview.svelte` to inspect token roles, not to assume its theme values exist in another app. Use `typography-specimen.svelte` when adjusting heading/body rhythm. Use `ui-elements.svelte` to compare control combinations and interaction affordances. For a full-page composition, pair these with the relevant page or card guide rather than using a primitive showcase as a complete page design.
