# Design decisions

Short records of the choices made and what else was considered.

## 1. Extend the Case table instead of creating a custom request table

**Decision:** use the Dynamics 365 Customer Service Case table and add columns to it.

**Why:** Case already brings ownership, status, activities, queues, timelines and SLA support. A custom table would have to rebuild all of that.

**Trade-off:** the Case table carries behaviour that is not needed here, such as the resolve dialog. A separate main form and a focused app keep that out of the worker's way.

## 2. A separate main form, not changes to the default Case form

**Decision:** create a `Support Request` main form and show only that form in the app.

**Why:** the default Case forms are shared with the Customer Service apps. Changing them would affect every other app in the environment and makes upgrades harder.

## 3. Read the program limits at run time through the Web API

**Decision:** the script calls `Xrm.WebApi.retrieveRecord` for the selected program each time an input changes.

**Considered:** copying the limits onto the Case, or hard-coding them in the script.

**Why:** limits change. Keeping them on the Program row means an administrator changes one record and every form picks it up. A counter discards a slow reply if a newer change is already being checked.

## 4. Look up choice values by label

**Decision:** the script finds `Pending`, `Eligible` and `Needs review` by their labels through `getOptions()`.

**Why:** the numeric values of a choice depend on the publisher's option prefix, which differs between environments. Hard-coded numbers would break on import.

**Trade-off:** renaming a label would break the lookup. The labels are listed in the data model and covered by a unit test.

## 5. Keep the calculation separate from the form code

**Decision:** `CSI.Eligibility` is pure calculation. `CSI.SupportRequest` handles the form.

**Why:** the calculation can be unit tested in Node with no environment, and the form behaviour can be tested against a small fake of the client API. Both run in GitHub Actions on every push.

## 6. Two small flows instead of one large one

**Decision:** one flow creates the checklist when a request is added. A second reacts when a checklist item is received.

**Why:** each has one trigger and one job, so the run history is easy to read and a failure in one does not hide the other.

**Trade-off:** the checklist items are a fixed list in flow 1. The next step would be a Program Document Requirement table so each program defines its own documents.

## 7. A business rule for household size, a script for consent

**Decision:** household size is checked by a business rule with Entity scope. The consent check is in the script.

**Why:** a business rule with Entity scope also runs on the server, so it holds for records created through the API or a flow. The consent check needs the choice label lookup, which a business rule cannot do. See the security model for how it would be enforced on the server.
