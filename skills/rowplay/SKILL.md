---
name: rowplay
description: Create, edit, or explain general-purpose RowPlay (formerly EasyAgent) browser macros, including recording actions, binding spreadsheet columns, writing importable .rowplay.json files, and handling failed batch rows.
---

# Create RowPlay macros

1. Open a representative page, start a recording, perform the task once, and stop the recording. Export the macro when you need the exact format for an action or a newer version.
2. Keep the actions the workflow needs. Prefer stable CSS selectors such as an input's `name`, a unique ID, or a scoped data attribute. Check that selectors identify the intended element across rows.
3. For a batch, load a spreadsheet with a header row and one record per row. Bind each changing step to its source header. Use a fixed starting URL for shared entry pages, or bind an **Open tab** step to a column of complete URLs.
4. Save the JSON as `.rowplay.json` and import it from **Macros → Import a shared macro**. Verify the resulting step list and test with one representative row using **Step through**. For testing up to a submission, stop before the save action. Mark steps required for the rest of the row with `stopRowOnFailure: true`.

## Test in the harness browser

- Use the agent harness's internal browser for live testing. Reuse an open tab for the target site when one is available. If no suitable tab is open, open the target URL in the internal browser.
- If the page requires sign-in, pause and hand browser control to the user when the harness supports it. Ask them to sign in in that tab and click **Continue** in the harness. Resume in the same tab once control is returned and verify that the expected page loaded.
- Test one representative row with **Step through**. If the harness browser lacks the RowPlay extension, use the page to verify navigation, selectors, and form interactions, and report that the macro itself was not replayed there. RowPlay Dry run replays the first row and can write data. Use Step through and stop before save or submit unless the user requested a live write.

## Importable JSON

RowPlay 1.6.0 exports this version-1 wrapper with the legacy `easyagent-macro` identifier. Set `macro.name` and provide a nonempty ordered `macro.steps` array. The importer requires a string `type` and `selector` on each step. Other fields depend on the action.

```json
{
  "kind": "easyagent-macro",
  "version": 1,
  "macro": {
    "name": "Fill contact form",
    "recordingUrl": "https://example.com/contact",
    "skipNavigation": false,
    "steps": [
      {
        "type": "change",
        "selector": "input[name=\"contact_name\"]",
        "tagName": "INPUT",
        "variable": "contact_name",
        "value": "{{contact_name}}",
        "stopRowOnFailure": true
      },
      {
        "type": "click",
        "selector": "button[data-action=\"preview\"]",
        "tagName": "BUTTON",
        "stopRowOnFailure": true
      }
    ]
  }
}
```

Replace the example URL, selectors, and column name with values from the actual workflow. `skipNavigation: true` starts on the active tab. `urlVariable` on the macro can bind its starting URL to a spreadsheet header containing full URLs.

| Action | JSON fields |
| --- | --- |
| Click an element | `type: "click"`, CSS `selector`, and the element's `tagName`. |
| Fill an input or select a native option | `type: "change"`, CSS `selector`, `tagName` such as `"INPUT"` or `"SELECT"`, and literal `value` or a column binding. |
| Select a custom dropdown option | Record or write a click to open the menu, then a second `click` step targeting the option with `optionSelect: true` and `role: "option"` when applicable. Bind `variable` to a column of exact option labels, or use `textContent` for a fixed label. Store numeric-looking labels as text if the runner fails on numeric values. |
| Wait | `type: "wait"`, `selector: "wait"`, and `waitMs` in milliseconds. Prefer a required step targeting the element that signals readiness when practical. |
| Extract from an element | `type: "extract"` with its CSS `selector`. |
| Open a tab at a URL | `type: "openTabUrl"`, `selector: "openTabUrl"`, and either a complete URL in `value` or a `variable` naming a full-URL column. Version 1.6.0 reads the bound URL directly, so supply the complete URL rather than embedding a placeholder inside it. |
| Close a tab opened by the macro | `type: "closeTab"`, `selector: "closeTab"`. |

For supported text values, `{{column_header}}` interpolates a spreadsheet field. The `variable` property binds a step directly to a header. Optional fields include `selectorCandidates` for verified fallback CSS selectors and `retries` for steps safe to repeat. Use a recording export from the installed version as the reference for other actions or version differences.

## Failed batch rows

Read [Handle failed rows in RowPlay](references/failed-rows.md) when configuring skip, pause, or stop behavior, checking a save, or mapping exported errors back to the original spreadsheet.

## Documentation and glossary

Read the [RowPlay reference](references/rowplay-reference.md) for the publisher documentation index and glossary of recording, spreadsheet input, runs, screenshots, extraction, tabs, scheduling, and sharing.
