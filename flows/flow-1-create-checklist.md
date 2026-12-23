# Flow 1: CSI - Create document checklist

Creates the three standard checklist items when a support request is added.

| # | Step | Settings |
|---|---|---|
| 1 | Trigger: Microsoft Dataverse, **When a row is added, modified or deleted** | Change type: **Added**. Table name: **Cases**. Scope: **Organization**. Filter rows: `_csi_program_value ne null` |
| 2 | **Initialize variable** | Name: `Documents`. Type: **Array**. Value: `["Proof of identity","Proof of income","Proof of address"]` |
| 3 | **Apply to each** | Select an output from previous steps: variable `Documents` |
| 3a | Inside the loop: Dataverse, **Add a new row** | Table name: **Checklist Items**. Name: expression `items('Apply_to_each')`. Case (Cases): `incidents(@{triggerOutputs()?['body/incidentid']})`. Required: **Yes**. Received: **No** |

## Notes

- The filter stops the flow running for ordinary Customer Service cases that have no program.
- The Case lookup takes the entity set name and the row identifier in brackets: `incidents(<guid>)`.
- Concurrency on the loop can stay at the default. Three rows do not need parallel runs.

## How to check it

Create a request with a program. Within a minute the Document checklist subgrid shows three rows, and the flow's run history shows **Succeeded**.
