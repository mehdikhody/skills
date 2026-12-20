# Forms and authentication

Use this guide for sign-in, sign-up, one-time-password / verification, settings, feedback, and other data-entry flows.

## Authentication page variations

The blocks collection contains five variations for each authentication flow. Compare the variants rather than assuming one layout is canonical.

- **Login:** `../examples/blocks/login-01/` through `login-05/`. Each folder contains `+page.svelte` and `components/login-form.svelte`.
- **Signup:** `../examples/blocks/signup-01/` through `signup-05/`. Each folder contains `+page.svelte` and `components/signup-form.svelte`.
- **OTP / verification:** `../examples/blocks/otp-01/` through `otp-05/`. Each folder contains `+page.svelte` and `components/otp-form.svelte`.

Open the folder's `+page.svelte` to understand how the form is placed in its page context. Open the component file to inspect its fields, card composition, helper text, and actions.

## Structured form and field patterns

- `../examples/blocks/new-components-01/components/field-demo.svelte` — field composition and field states.
- `../examples/blocks/new-components-01/components/field-choice-card.svelte` — selectable choice-card pattern.
- `../examples/blocks/new-components-01/components/field-slider.svelte` — labeled slider field.
- `../examples/blocks/new-components-01/components/input-group-demo.svelte` — input group composition.
- `../examples/blocks/new-components-01/components/input-group-button.svelte` — input with an attached action.
- `../examples/blocks/new-components-01/components/input-group-textarea.svelte` — textarea with grouped context.
- `../examples/blocks/new-components-01/components/button-group-demo.svelte`, `button-group-input-group.svelte`, `button-group-nested.svelte`, and `button-group-popover.svelte` — grouped actions and compound controls.

## Gallery form examples

- `../examples/gallery/cards/feedback-form.svelte` — feedback dialog with labeled inputs, category selection, and message textarea.
- `../examples/gallery/cards/book-appointment.svelte` — appointment-oriented form.
- `../examples/gallery/cards/file-upload.svelte` — file selection/upload surface.
- `../examples/gallery/cards/shipping-address.svelte` — address-entry form.
- `../examples/gallery/cards/environment-variables.svelte` — editable key/value configuration form.
- `../examples/gallery/cards/report-bug.svelte` — issue-report flow.
- `../examples/gallery/cards/invite-team.svelte` — team invitation form.
- `../examples/gallery/cards/assign-issue.svelte` — assignment workflow.

## Domain-specific form/settings examples

- `../examples/domain-gallery/cards/account-access.svelte`
- `../examples/domain-gallery/cards/receiving-method.svelte`
- `../examples/domain-gallery/cards/qr-connect.svelte`
- `../examples/domain-gallery/cards/preferences.svelte`
- `../examples/domain-gallery/cards/notification-settings.svelte`
- `../examples/domain-gallery/cards/social-links.svelte`

## Form adaptation checklist

When borrowing a form, preserve a clear label-to-control relationship, suitable input types, required/optional signals, helper/error copy, a visible submit or next action, and a useful success/failure state. Add real validation and submission behavior in the host application; sample forms are not a substitute for application logic.
