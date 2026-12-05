# RowPlay glossary and documentation index

This reference summarizes every section of the publisher's Help & FAQ in original wording. Use the linked pages for the full documentation and confirm version-specific behavior against an export from the installed extension.

## Getting started

- **Macro** is a named sequence of browser actions. **Replay** runs it once. **Run batch** applies it to successive data rows.
- Open the target page, record one representative pass, stop recording, then review and bind the steps before testing. [Help & FAQ](https://rowplay.app/help)

## Recording and editing

- **Recording** captures clicks, input changes, and navigation. The recorder can reattach after a page load and follow a link into a new tab.
- **Frame-scoped step** belongs to an embedded frame. Replay uses the recorded frame URL to locate its context.
- **Selector** identifies the target. Recorded steps may retain alternative CSS selectors or role and text cues so a small layout change has less impact.
- **Edit macro as JSON** is the in-extension editor under Advanced. Apply a focused edit there, or use the shared-file wrapper described in the skill for import.
- **Password step** can capture which field to interact with. The recorder omits the password value from the recording and export. [Recording](https://rowplay.app/help#recording)

## Data and variables

- **Record table** has headers across the first row and a record underneath per line. **Field/Value template** lists fields vertically and puts each run in a separate column.
- **Batch Data Builder** maps a normal spreadsheet to a macro's template and produces tab-separated paste data. **Binding** connects a macro step or starting URL to a data header. An unbound field repeats its recorded value.
- **Starting URL** can come from the macro or a full-URL column. **Don't navigate automatically** starts on the active tab. Explicit tab-opening steps still run.
- **Checkbox binding** accepts true forms such as `yes`, `y`, `true`, `1`, `x`, or `checked`, and false forms such as `no`, `n`, `false`, or `0`. A blank preserves the recorded state.
- **Native select** accepts the exact displayed label or underlying option value. **Custom dropdown** uses an opener click followed by a data-bound option click matched by label.
- **Only run if** gates optional steps. For fields shown by a checkbox, bind the checkbox and apply a condition to its dependent steps.
- **Placeholders** include `{{column_header}}`, `{{today}}`, `{{today+7}}`, `{{today-1}}`, `{{today|DD/MM/YYYY}}`, `{{now}}`, `{{now|HH:mm:ss}}`, `{{row}}`, `{{random}}`, and `{{random:10}}`. Supported value fields can combine literal text and placeholders. [Data and spreadsheets](https://rowplay.app/help#data) · [Batch Data Builder](https://rowplay.app/batch-builder)

## Running and results

- **Dry run** replays one real row. It can submit changes. After it passes, **Run remaining** advances beyond the first row. **Run all** includes that row again.
- **Step through** pauses before each step and highlights the target. **Next step** executes it. **Run the rest** continues normally. **Stop** ends the run after the step in flight.
- **Speed** adjusts pauses between steps. Element and navigation waits still apply. Single-page apps can replay without full document loads.
- **Retry on failure** allows up to three extra attempts in the documented UI. **Stop this row if it fails** ends dependent actions in that row. Batch-level settings determine whether to continue, pause, or stop.
- **Retry failed rows** replays failures. **Resume from row N** continues an interrupted run. **Results sheet** can be copied or downloaded as CSV and includes input values, status, errors, and extracted fields. [Running](https://rowplay.app/help#running) · [Failed-row guide](failed-rows.md)

## Screenshots and extraction

- **Screenshot** explicitly captures the visible tab or a fixed rectangular region. Captures appear in the run log and are saved under Downloads, by default in **RowPlay Screenshots**. Failure alone does not capture an image.
- **Extract** reads text from a chosen element or the current value of a form control. **Extract table** captures a set of rows. Export results to CSV.
- **Fetch URL** reads an endpoint from the page context with normal browser session and cross-origin rules. Bind a full URL if it changes per row. **JSON path** narrows a JSON response by property or array index, for example `results.0.value`. A blank path captures the response as text. [Screenshots](https://rowplay.app/help#screenshots) · [Extracting data](https://rowplay.app/help#extracting) · [Chrome listing](https://chromewebstore.google.com/detail/rowplay-browser-macro-rec/mjblojggmgdphikcigcpcbfdnlnfijkn)

## Tabs and scheduling

- **Open new tab** follows tabs opened by a recorded action. **Open tab** targets a specified URL. **Close tab** returns playback to the opener. RowPlay cleans up leftover tabs between rows.
- **Schedule** runs one saved macro automatically using its saved inputs, one replay per firing. The FAQ describes one active schedule and requires Chrome to be running with a recorded starting page. **Run log** records timestamps, success or failure, and extracted values. The default Downloads subfolder is **RowPlay Logs**. [Tabs](https://rowplay.app/help#tabs) · [Schedule](https://rowplay.app/help#schedule)

## Saving, sharing, and troubleshooting

- **Macros** stores named recordings and optional groups. Sharing exports a JSON file for **Import a shared macro**. Same-name imports become copies. Older documentation uses `.easyagent.json`; the installed RowPlay 1.6.0 exporter uses `.rowplay.json` with the legacy `easyagent-macro` identifier.
- **Side panel** is the Chrome interface described by the FAQ. It describes Firefox as using a popup.
- **Element not found** calls for checking target visibility, page or frame, and the selector. A slow render may need a wait. For a replay that never starts, confirm the URL or active tab. For blank extraction, reselect the exact element holding the value. For a missed schedule, check that it is enabled, Chrome is running, and the macro has a starting URL. [Macros and sharing](https://rowplay.app/help#macros) · [Troubleshooting](https://rowplay.app/help#troubleshooting)

## Publisher references

- [RowPlay product site](https://rowplay.app/)
- [Official Help & FAQ](https://rowplay.app/help)
- [Batch Data Builder](https://rowplay.app/batch-builder)
- [Chrome Web Store listing](https://chromewebstore.google.com/detail/rowplay-browser-macro-rec/mjblojggmgdphikcigcpcbfdnlnfijkn) and [Firefox Add-ons listing](https://addons.mozilla.org/en-US/firefox/addon/rowplay/)
- [Publisher's spreadsheet automation walkthrough](https://www.portal-fox.com/blog/browser-automation-without-an-api/) and [macro recording walkthrough](https://www.portal-fox.com/blog/why-i-built-my-own-imacros-alternative/)
- [Publisher privacy policy](https://rowplay.app/privacy) and [terms](https://rowplay.app/terms)
