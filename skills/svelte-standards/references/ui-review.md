# UI review

Run this after any visible UI change. The reviewer inspects and reports. The session that built the UI makes the fixes.

## Who reviews

If the project or harness has an agent configured for UI or UX review, give it the brief below. Otherwise the current session does the review itself, with its current model.

> Review these routes by following `<path to this file>`: `<routes and changed components>`.
> Changed: `<one line>`. Intended result: `<one line>`.
> Report findings only. Leave the files as they are.

## Connect

1. Reuse a running dev server or start the app (`npm run dev`, or `npm run tauri dev` for Tauri) in the background, and note the app URL (usually `http://localhost:5173/` or `https://localhost:5173/` when HTTP/2 is enabled).
2. Open each affected route with `agent-browser` or the harness's browser tool.

## Inspect

1. Open each changed route at 390×844 and 1280×800. Repeat in dark mode if the app has a dark theme, and in each RTL locale (checking `dir="rtl"` and `html:lang(...)` typography such as the Persian font).
2. Inspect screenshots, layout and the accessibility tree for hierarchy, spacing, overflow, clipping, contrast, accessible names, roles and heading order.
3. Check browser console and network output for runtime errors, hydration warnings or failed requests.
4. Check every visible state the page can reach (default, pending, failed, empty, read-only, long text). Leave hard-to-force states to Vitest component tests instead of mocking the running app.
5. Complete the main action once by pointer and once by keyboard alone. Check focus order, visible focus, and where focus lands when a control disappears.

## Judge

- **Task:** the main action is obvious, and its result is visible.
- **States:** pending blocks repeats, failure says what to do next, and empty explains itself.
- **Layout:** there is no horizontal scroll or clipped text at 390 px, including with long text.
- **Access:** every control has a name, works by keyboard and shows focus. Text contrast is at least 4.5:1, or 3:1 for large text. Touch targets are at least 44×44 px.
- **Consistency:** it uses the project's components, tokens and wording. Apply any design skills or guidelines the project has installed.

## Report

List findings by severity, worst first:

- **Blocker:** a user can't complete the task, or is misled about the result.
- **Major:** the task is hard for some users, or a state is broken or missing.
- **Minor:** polish.

```
[Major] /posts/[id] (PostCard) / Failed / 390×844 dark
Seen: the error text is dark red on near-black and can't be read in the screenshot.
Effect: the user doesn't learn that publishing failed.
Suggest: use the destructive foreground token.
```

Every finding names the route, state and viewport, and cites what was seen. Finish with the routes and states covered and any check that was skipped, with the reason. If there are no findings, say so and still list the coverage.

The builder fixes blockers and majors, then repeats **Inspect** for the affected routes and states. Minor findings go to the user.
