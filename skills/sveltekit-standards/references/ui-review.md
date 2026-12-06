# UI review

Run this after any visible UI change. The reviewer inspects and reports. The session that built the UI makes the fixes.

## Who reviews

If the project or harness has an agent configured for UI or UX review, give it the brief below. Otherwise the current session does the review itself, with its current model.

> Review these stories by following `<path to this file>`: `<story files>`.
> Changed: `<one line>`. Intended result: `<one line>`.
> Report findings only. Leave the files as they are.

## Connect

1. Run `npx histoire dev --no-tui` in the background. It prints the book URL (normally `http://localhost:6006/`) and the MCP endpoint (normally `http://127.0.0.1:6007/mcp`). Use the printed addresses, because a busy port moves them.
2. Use the `histoire_*` tools if the harness has them. To add them in Claude Code, put this in `.mcp.json`. The server may only load in the next session.

   ```json
   { "mcpServers": { "histoire": { "type": "http", "url": "http://127.0.0.1:6007/mcp" } } }
   ```

3. Without those tools, open the book in a browser tool, pick each variant, and do the same checks there. A variant's isolated page is `/__sandbox.html?storyId=<id>&variantId=<id>`, using the IDs from the book's URL.

A config change restarts Histoire and closes MCP sessions, so reconnect afterwards.

## Inspect

1. Call `histoire_get_project` until `status` is `ready`. Check its `capabilities` for screenshots, inspection and tests.
2. Call `histoire_list_stories` and copy the story and variant IDs exactly. List the states the component's props allow. A state with no variant is a finding.
3. Run these tools on every variant in scope:

   | Tool | Look for |
   | --- | --- |
   | `histoire_capture_screenshot` | Hierarchy, spacing, overflow, clipping, contrast |
   | `histoire_inspect_accessibility` | Missing names, wrong roles, skipped heading levels |
   | `histoire_get_runtime_diagnostics` | Errors and warnings from the app's own code |

   Capture each variant at 390×844 and 1280×800. Repeat with `colorScheme: "dark"` if the app has a dark theme, and with `textDirection: "rtl"` if it has an RTL locale.
4. Call `histoire_run_tests` for each story. If it fails without detail, run `npx histoire test` in the shell for the full error.
5. Open each interactive variant's `sandboxUrl` from `histoire_get_preview` in a browser tool, because MCP can't click or type. Complete the main action once by pointer and once by keyboard alone. Check focus order, visible focus, and where focus lands when a control disappears.

Screenshots, inspections and tests are jobs. Start each with a fresh UUID as `requestKey`, then poll `histoire_get_operation` with the returned `operationId` until it is `completed`, `failed` or `cancelled`. Results expire after ten minutes.

Know what the captures leave out:

- Dark captures put the `dark` class on `<html>`. RTL captures leave `lang` and `dir` off `<html>`, so `html:lang(fa)` rules, such as a Persian font, stay inactive. Check those on the real page.
- The accessibility result is a tree to read. It is not an audit.
- Stories use fixtures. Check navigation, real loading and the surrounding layout on the real page.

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
[Major] PostCard / Failed / 390×844 dark
Seen: the error text is dark red on near-black and can't be read in the screenshot.
Effect: the user doesn't learn that publishing failed.
Suggest: use the destructive foreground token.
```

Every finding names the story, variant and viewport, and cites what was seen. Finish with the variants covered and any check that was skipped, with the reason. If there are no findings, say so and still list the coverage.

The builder fixes blockers and majors, then repeats **Inspect** for the affected variants. Minor findings go to the user.
