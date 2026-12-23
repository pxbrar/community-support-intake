# Integration

How this application exchanges data with other systems, what is built, and what would be added in a larger deployment.

## Built and designed

Built so far: the Web API read inside the form, and the CSV load. The flows are designed and not built yet.

| Direction | Mechanism | Where |
|---|---|---|
| Read inside the app | Dataverse Web API through `Xrm.WebApi.retrieveRecord` | Form script reads the program's limits |
| Read from outside | Dataverse Web API (OData v4) query | Test T11 |
| Event-driven processing | Dataverse row events trigger cloud flows, which run asynchronously | Flows 1 and 2 |
| Bulk load | CSV import | `data/programs.csv` loaded into the Program table |
| Inbound API (optional) | HTTP endpoint on a cloud flow that accepts JSON | Flow 3, test T12 |

## Inbound API (flow 3)

A system that already takes requests, for example an older intake system, posts JSON to the endpoint. The flow validates the applicant and the program, creates the request, and returns the request number. Creating the request raises the same row event as the app does, so flow 1 builds the checklist with no extra code.

```mermaid
sequenceDiagram
    participant L as Existing system
    participant F3 as Flow 3 (HTTP)
    participant D as Dataverse
    participant F1 as Flow 1
    L->>F3: POST request (JSON)
    F3->>D: find contact by email, find active program
    alt both found
        F3->>D: create Case
        F3-->>L: 201 with request number
        D-)F1: row added event
        F1->>D: create checklist items
    else not found
        F3-->>L: 422 with reason
    end
```

Contract: [`integration/request-schema.json`](../integration/request-schema.json). Example: [`integration/sample-request.json`](../integration/sample-request.json).

### Known gap

The income check runs in the form script, so a request created through the API has no Income Limit and is not moved to Needs review. The household-size business rule does run, because it has Entity scope. Moving the income check to the server is the first item in the backlog.

## Choosing an integration pattern

| Need | Pattern | Notes |
|---|---|---|
| Another system needs an answer now | Synchronous API call (Web API, or an HTTP flow) | Simple. The caller waits, so keep the work short. |
| Many events, the receiver may be down | Messaging (publish Dataverse events to a queue or topic such as Azure Service Bus) | The sender does not wait and nothing is lost if the receiver is offline. Needs idempotent receivers. |
| Nightly or weekly volumes | Batch data exchange (dataflows, CSV, or an ETL tool) | Cheap and easy to audit. Data is only as fresh as the last run. |
| A legacy system that cannot call an API | File drop or database staging table picked up by a scheduled job | Often the only option. Needs reconciliation counts on both sides. |
| Showing another system's data without copying it | Virtual tables | No duplicate data. Depends on the other system being available. |

## What a production API would add

- Authentication with Microsoft Entra ID (OAuth 2.0 client credentials) in place of a signed URL.
- An API gateway for throttling, logging and versioning.
- An idempotency key so a retried request does not create a duplicate.
- Field-level validation with clear error messages, and a dead-letter path for requests that fail.
