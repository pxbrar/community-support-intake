# Flow 3 (optional): CSI - Intake API

An HTTP endpoint that lets another system submit a support request as JSON.

Before you start: open **Test Applicant Two** and set the email to `test.applicant.two@example.com`.

| # | Step | Settings |
|---|---|---|
| 1 | Trigger: **When an HTTP request is received** | Who can trigger the flow: **Anyone**. Method: **POST**. Request Body JSON Schema: paste `integration/request-schema.json` |
| 2 | Dataverse, **List rows** (rename to `List contacts`) | Table name: **Contacts**. Row count: `1`. Filter rows: `emailaddress1 eq '@{triggerBody()?['applicantEmail']}'` |
| 3 | Dataverse, **List rows** (rename to `List programs`) | Table name: **Programs**. Row count: `1`. Filter rows: `csi_name eq '@{triggerBody()?['programName']}' and csi_active eq true` |
| 4 | **Condition** | Expression `and(greater(length(outputs('List_contacts')?['body/value']), 0), greater(length(outputs('List_programs')?['body/value']), 0))` **is equal to** `true` |
| 5 | If yes: Dataverse, **Add a new row** (rename to `Create request`) | Table name: **Cases**. Case Title: `Support request @{triggerBody()?['sourceReference']}`. Customer (Contacts): `contacts(@{first(outputs('List_contacts')?['body/value'])?['contactid']})`. Program (Programs): `csi_programs(@{first(outputs('List_programs')?['body/value'])?['csi_programid']})`. Household Size, Monthly Income and Consent Given: from the trigger body |
| 6 | If yes: **Response** | Status code: `201`. Body: `{"requestNumber": "@{outputs('Create_request')?['body/ticketnumber']}"}` |
| 7 | If no: **Response** | Status code: `422`. Body: `{"error": "Unknown applicant email or inactive program."}` |

After the first save, the trigger shows the **HTTP POST URL**. Treat it like a password. Do not commit it or put it in a screenshot. Turn the flow off when you have finished testing.

## Call it

Postman: new POST request to the URL, Body > raw > JSON, paste `integration/sample-request.json`. Or from a terminal:

```
curl -i -X POST "<HTTP POST URL>" -H "Content-Type: application/json" -d @integration/sample-request.json
```

## How to check it

- Valid request: `201` with a request number. The request appears in the app, and flow 1 adds its checklist within a minute.
- Change `programName` to `Seasonal Clothing Fund` (inactive): `422` with the error message. Nothing is created.

## Notes

- The signed URL is acceptable for a demonstration only. See `docs/integration.md` for what a production API needs.
- Requests created here skip the form script, so Income Limit stays empty. That gap is recorded in the backlog.
