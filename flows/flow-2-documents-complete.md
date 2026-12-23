# Flow 2: CSI - Mark documents complete

When a checklist item is marked received, checks whether any required item is still outstanding. If none is, marks the request complete and creates a task for the decision.

| # | Step | Settings |
|---|---|---|
| 1 | Trigger: Microsoft Dataverse, **When a row is added, modified or deleted** | Change type: **Modified**. Table name: **Checklist Items**. Scope: **Organization**. Select columns: `csi_received`. Filter rows: `csi_received eq true` |
| 2 | Dataverse, **List rows** | Table name: **Checklist Items**. Row count: `1`. Filter rows: `_csi_case_value eq @{triggerOutputs()?['body/_csi_case_value']} and csi_required eq true and csi_received eq false` |
| 3 | **Condition** | Left: expression `length(outputs('List_rows')?['body/value'])`. Operator: **is equal to**. Right: `0` |
| 4 | If yes: Dataverse, **Update a row** | Table name: **Cases**. Row ID: expression `triggerOutputs()?['body/_csi_case_value']`. Documents Complete: **Yes** |
| 5 | If yes: Dataverse, **Add a new row** | Table name: **Tasks**. Subject: `Complete eligibility decision`. Regarding (Cases): `incidents(@{triggerOutputs()?['body/_csi_case_value']})`. Due Date: expression `addDays(utcNow(), 2)` |

## Notes

- **Select columns** means the flow only fires when Received changes, not on every edit.
- **Row count 1** is enough: the flow only needs to know whether any outstanding item exists.
- If the designer names the action `List_rows_2`, use that name inside `outputs('...')`.

## How to check it

Mark two of three items received: nothing changes. Mark the third: within a minute Documents Complete is Yes and a task appears on the request's timeline.
