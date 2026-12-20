# Forms, Validation, and Mutations

## Select the form mechanism deliberately

For a stable SvelteKit application, native forms backed by `+page.server.ts` form actions remain a robust choice. They work without client JavaScript and can be progressively enhanced. If the project has explicitly opted into experimental Remote Functions, the `form()` primitive offers a typed alternative. Do not write a project-wide ban on stable form actions unless the application has deliberately adopted and tested the experimental alternative.

Use `+server.ts` for protocol endpoints such as webhooks, authenticated file streams, and APIs that genuinely need explicit HTTP methods or response bodies—not as a generic place to put application business logic.

## Form contract

- Parse and validate every submitted value on the server.
- Apply authorization and business invariants in the service, not in client validation.
- Preserve field-level and form-level error context.
- Disable repeated submissions while a request is pending, but do not rely on the UI to prevent duplicates.
- Make mutations idempotent where repeated submission could create consequential duplicates.
- Return only safe values; never echo password values, recovery codes, tokens, or secrets.
- Keep the form usable without JavaScript when the chosen transport supports progressive enhancement.

## Remote `form()` field usage

When the project has enabled Remote Functions, define forms in a `*.remote.ts` module and pass the resulting typed form object into the view. A leading underscore in a field name can be used as a convention to prevent sensitive values from being returned to the browser, but verify the exact behavior against the installed framework version.

```svelte
<script lang="ts">
  import { Button } from '#lib/components/ui/button';
  import { Input } from '#lib/components/ui/input';
  import { Label } from '#lib/components/ui/label';
  import type { signIn } from '#lib/remotes/auth.remote.ts';

  let { authForm }: { authForm: typeof signIn } = $props();
</script>

<form {...authForm}>
  <div>
    <Label for="email">Email</Label>
    <Input id="email" {...authForm.fields.email.as('email')} autocomplete="email" />
    {#each authForm.fields.email.issues() as issue}
      <p class="text-sm text-destructive">{issue.message}</p>
    {/each}
  </div>

  <div>
    <Label for="password">Password</Label>
    <Input
      id="password"
      {...authForm.fields._password.as('password')}
      autocomplete="current-password"
    />
    {#each authForm.fields._password.issues() as issue}
      <p class="text-sm text-destructive">{issue.message}</p>
    {/each}
  </div>

  <Button type="submit" disabled={Boolean(authForm.pending)}>
    {authForm.pending ? 'Signing in…' : 'Sign in'}
  </Button>
</form>
```

Use the `form()` field API from the installed framework release. The exact field methods and TypeScript types are experimental and may change.

## Client preflight validation

Client validation improves feedback but is not a security boundary. It should use the same schema where possible, and the server must always validate again. Do not make a client-only schema more permissive than the server's rules.

## Repeated forms and multiple actions

When a list contains one form per row, use the framework's per-instance form API if available so pending state and validation issues are isolated to the selected row. For one form with multiple submit intents, include an explicit validated intent field and map it to a small allow-list of server actions. Never accept arbitrary method names from the browser.

## Advanced Remote `form()` behavior

When the installed API supports it:

- Use `.for(id)` for repeated forms in a keyed list so pending state and field issues are associated with the correct row.
- Use the form's `pending` state to prevent accidental repeat submission and show progress.
- Use field-level `issues()` and form-level issue accessors to render validation errors next to the relevant control and at the form summary.
- Use `.preflight(schema)` for immediate client-side validation only when it improves feedback; server validation remains mandatory.
- Use `.enhance(...)` for carefully scoped client effects such as a toast or resetting a dialog after success. Preserve the underlying submission behavior and handle failure explicitly.
- For multiple submit buttons, submit a validated intent value or use the form library's documented button props. Never let a browser-controlled string select an arbitrary server function.

These methods belong to the experimental Remote Functions API and must be checked against the installed release. Do not build a generic mock of the entire framework form object unless several views genuinely need it; prefer small typed view props or a focused story helper.

## Accessibility and interaction

- Associate every input with a visible label.
- Connect error text with `aria-describedby` and set `aria-invalid` when appropriate.
- Announce submission errors and success with an appropriate live region.
- Preserve entered non-secret values after recoverable validation failures.
- Set focus to the first invalid field or error summary when it improves recovery.
- Ensure Enter submits the expected action and secondary buttons have `type="button"`.
- Do not use placeholder text as the only label.
