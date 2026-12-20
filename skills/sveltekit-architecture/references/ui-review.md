# UI Review Inside Storybook

## Review environment

All visual and interactive UI review happens inside **Storybook**. Do not launch or inspect the running SvelteKit application for UI review. Do not switch to a live app or a development-server browser session as a workaround.

Start the repository's configured Storybook process and open the affected component, page, and layout stories. If a necessary state is missing, add a story first; a UI review is incomplete when the relevant state cannot be rendered in Storybook.

Storybook review is distinct from full-stack E2E testing. E2E tests may exercise the built application to validate routing, SSR, authentication, and integrations, but that is not the visual UI-review workflow.

## What must have stories

Review the affected stories for all three UI levels:

1. **Components:** the reusable primitives and feature widgets changed by the task.
2. **Pages:** the affected `*PageView.svelte` and their default, empty, pending, error, and read-only states.
3. **Layouts:** the app shell and relevant route layout, including desktop/mobile navigation and active/permission-limited variants.

A component or page story alone is not enough when the change affects the surrounding layout, navigation, global spacing, or responsive shell.

## Viewports and visual states

Use Storybook's viewport tool to inspect at least:

- a narrow mobile viewport around 390×844;
- a desktop viewport around 1280×800;
- default and dark themes if supported;
- RTL locale/direction if supported;
- long labels, long organization names, long table cells, and overflow states;
- default, loading/pending, empty, error, success, selected, disabled, and read-only states where applicable.

Use realistic fixture data. Do not rely only on a short label and a happy-path state.

## Interaction and accessibility

Interact with the stories in Storybook. Use the pointer and keyboard to complete the main task. Check:

- meaningful accessible names and roles;
- heading hierarchy and landmarks;
- visible focus and logical focus order;
- dialog/menu focus entry and return;
- validation/error announcement;
- keyboard dismissal and activation;
- no accidental double submission;
- adequate text contrast and target size;
- reduced-motion behavior where animation is used.

Use available accessibility checks and Storybook interaction tests. Add an interaction test when the behavior is important and repeatable; do not replace a real user flow with assertions about internal component state.

## Evaluate

- **Task:** Is the primary action obvious, and is the result visible?
- **State:** Do loading, pending, empty, error, and success states make sense?
- **Layout:** Is content readable without horizontal scrolling or clipped text?
- **Access:** Can a keyboard and assistive-technology user understand and operate the UI?
- **Consistency:** Does it use the project's components, tokens, terminology, spacing, and layout rules?
- **Composition:** Does the page still work inside the actual application layout, including navigation, header, sidebars, and responsive behavior?

## Findings format

List findings from highest severity to lowest. Every finding should name the Storybook story, state, viewport, theme, what was observed, its user impact, and a concrete correction.

- **Blocker:** prevents task completion or gives a materially false result.
- **Major:** makes the task difficult or breaks an important state/accessibility requirement.
- **Minor:** visual or interaction polish that does not block the task.

Example:

```text
[Major] Layouts/AppLayout · Mobile/NavigationOpen · 390×844 · dark theme
Observed: The navigation drawer covers the page title and has no visible close control.
Impact: Keyboard and touch users can lose their position and cannot discover how to close the drawer.
Suggested fix: Add a labeled close button, trap focus while open, and return focus to the trigger.
```

Finish with the stories, viewports, themes, and states reviewed. Name anything not inspected and why. Fix blockers and majors, then recheck the affected stories inside Storybook. Do not claim a visual review occurred unless the stories were actually inspected.

## What Storybook review does not prove

Storybook does not prove SSR correctness, hydration behavior, real route guards, database authorization, Remote Function security, or production integrations. Verify those concerns with type checks, service/integration tests, and E2E tests at their proper layer. Do not convert those verification steps into a reason to conduct visual review against the running app.
