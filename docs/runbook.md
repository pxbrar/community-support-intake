# Support runbook

How to check the application is healthy and what to do when it is not. Draft: the sections about flows apply once the flows are built.

## Daily check (5 minutes)

1. Open **Power Automate** > **Solutions** > **Community Support Intake** > **Cloud flows**. Each flow shows its last run. Look for **Failed**.
2. In the app, open the view **Requests awaiting documents**. A request older than a minute with an empty checklist means flow 1 did not run.

## Common problems

| Symptom | Likely cause | How to confirm | Fix |
|---|---|---|---|
| New request has no checklist | Flow 1 is off, failed, or the request has no program | Flow 1 run history | Turn the flow on or fix the error, then **Resubmit** the failed run |
| Checklist created twice | Flow 1 run was resubmitted after it had partly succeeded | Six items on one request | Delete the duplicates. Permanent fix: check for existing items before creating (backlog) |
| Documents Complete stays No after all items are received | Flow 2 failed, or an item is Required but not Received | Flow 2 run history. Check each item. | Fix the item or resubmit the run |
| No income warning on the form | Script not loaded, or the program has no limit values | Browser developer tools console. Open the Program row. | Re-add the library and publish the form, or fill in the limits |
| "The program could not be read" on the form | The user cannot read the Program table, or the row was deleted | The message includes the platform error | Grant read on Program, or choose another program |
| Intake API returns 422 | Unknown applicant email or inactive program | Response body | Correct the request. This is expected behaviour, not a fault. |
| Intake API returns 400 or 500 | Request does not match the schema, or a rule rejected the row | Flow 3 run history shows the failing action | Fix the payload. If a rule rejected it, the error text says which. |

## Resubmitting a failed flow run

Open the flow > **Run history** > select the failed run > **Resubmit**. The run uses the original trigger data. Check for duplicates afterwards.

## Changing a program's limits

Open the Program row and edit Base Income Limit or Per Person Increment. Forms pick up the new values the next time they are opened. No deployment is needed.

## Releasing a change

1. Make the change inside the solution in development.
2. Run the unit tests (`npm test`) if the script changed.
3. Run solution checker. Record the result in `alm-and-release.md`.
4. Raise the solution version and export managed and unmanaged.
5. Commit, push, and run the **Release** workflow.

## Rolling back

Import the previous managed version from the GitHub Releases page. See `alm-and-release.md`.

## Escalation

| Problem | Who |
|---|---|
| Flow or form defect | Developer on support |
| Access or licence problem | Environment administrator |
| Platform outage | Microsoft service health, then the vendor support channel |
