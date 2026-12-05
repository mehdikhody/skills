# Handle failed rows in RowPlay

## Set the failure policy

RowPlay 1.6.0 has two controls. Set `stopRowOnFailure: true` on a required step to skip the remaining steps in that row if it fails. In the run settings, choose **Skip it and continue** to go straight to the next row, **Pause and ask me** to decide after each failure, or **Stop the batch** to end the run on a failure. The row-failure setting is chosen in RowPlay for the run.

For a form workflow, make opening the page, filling required fields, selecting options, and confirming the outcome required steps. Leave a step optional only if the rest of the row can safely complete without it. Set `retries` to a small count on repeatable steps such as checking for a slow success indicator. After an unconfirmed save, check the record before retrying the submission.

```json
{
  "type": "extract",
  "selector": "[data-status=\"saved\"]",
  "tagName": "DIV",
  "stopRowOnFailure": true,
  "retries": 1
}
```

This is an example confirmation step. Use a selector that identifies the actual success state for the current row. A successful click only proves that the button was clicked.

## Find and report the failed Excel rows

1. Under **Results sheet**, use **Download** to save the CSV. It contains row inputs, status, error, and any extracted values. Keep the source workbook and the export together.
2. Match each failed result to the original workbook by a stable unique field, such as a record ID or URL. Use the actual worksheet row number. Filtering, blank lines, or previous retries can make the run index differ from the Excel row number. If IDs are missing or duplicated and the match is ambiguous, report the exported identifier and leave the Excel row unconfirmed.
3. Report the first failing step if the run details show it. Later steps may be marked skipped because a required step failed earlier. Preserve the actual error message. Distinguish failures before saving, failures after a save attempt with an uncertain outcome, and rows the batch never reached.

| Excel row | Record ID | Step | Error | Outcome |
| --- | --- | --- | --- | --- |
| 8 | EX-104 | Choose region | No option "West" in the dropdown | Stopped before saving |
| 12 | EX-112 | Confirm save | Element not found | Save outcome unconfirmed |

## Retry or resume

- **Retry failed rows** reruns rows marked failed. Correct input or selector problems first. If a failed row may already have written data, confirm its state before including it in a retry.
- **Resume from row N** continues with rows the stopped or interrupted run never reached. Use the same input and row order when resuming from the run summary.
- For a reproducible error, use **Step through** on a representative row. Check the first failing action, the resolved input value, and the selected element. For a dropdown failure, inspect the option labels and the spreadsheet cell type. RowPlay can import numeric-looking labels as numbers.
