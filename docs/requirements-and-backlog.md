# Requirements and backlog

Written as user stories with acceptance criteria. Each story names the test that proves it (see [test-cases.md](test-cases.md)). Estimates are in hours for one developer.

## Version 1.0 scope

Status on 23 December 2026: US1, US2, US3, US4 and US7 are built and their tests pass. US5, US6 and US9 wait on the flows. US8 is built into the form design and its test has not been run. The household-size rule is not built yet.

| ID | User story | Acceptance criteria | Tests | Est. |
|---|---|---|---|---|
| US1 | As an intake worker, I want to record a support request against a program so that it can be assessed. | A request can be saved with a customer, program, household size, income and consent. | T1 | 1.5 |
| US2 | As an intake worker, I want to see the income limit for the household so that I do not have to calculate it. | The limit appears as soon as program and household size are entered, and updates when either changes. | T1, T3 | 1.0 |
| US3 | As a supervisor, I want requests over the income limit flagged so that I review them before a decision. | Income above the limit shows a warning with the amount over and moves an undecided request to Needs review. A recorded decision is not changed. | T2, T3 | 1.0 |
| US4 | As a program owner, I want consent recorded before a request is approved so that we meet our privacy obligations. | A request cannot be saved as Eligible unless Consent Given is Yes. | T4 | 0.5 |
| US5 | As an intake worker, I want the document checklist created for me so that nothing is missed. | Three checklist items exist within a minute of saving a request with a program. | T6 | 1.0 |
| US6 | As a supervisor, I want to know when a request is ready for a decision so that it does not wait. | When every required item is received, Documents Complete is Yes and a task is created, due in two days. | T7, T8 | 1.0 |
| US7 | As a program administrator, I want to close a program without deleting it so that history is kept. | An inactive program produces a warning when selected. | T9 | 0.5 |
| US8 | As a worker who uses a keyboard or a screen reader, I want to complete a request without a mouse. | Every field is reachable by keyboard in a logical order, has a label, and errors are announced as text. | T10 | 0.5 |
| US9 | As an existing intake system, I want to submit a request through an API so that staff do not re-key it. (Optional flow 3) | A valid JSON request creates a request and returns 201 with its number. An unknown applicant or inactive program returns 422. | T12 | 1.5 |

Data quality rule: household size must be at least 1 (business rule, T5).

## Next (prioritized)

| Priority | Item | Why | Est. |
|---|---|---|---|
| 1 | Move the income and consent checks to the server (plug-in or real-time workflow) | Client-side checks do not run for requests created by the API or a flow. | 6 |
| 2 | Build the security roles and column security in `security-model.md` | Needs an environment with admin access. | 4 |
| 3 | Program Document Requirement table | Each program defines its own documents. Removes the fixed list in flow 1. | 3 |
| 4 | Environment variables and connection references for all configuration | Clean promotion between environments. | 2 |
| 5 | Automated deployment to a test environment | Needs a service principal. See `alm-and-release.md`. | 4 |
| 6 | Applicant-facing form (Power Pages) | Lets people apply online. Needs a full accessibility audit first. | 16 |

## Definition of done

- Acceptance criteria met and the linked test recorded as Pass.
- Unit tests pass in CI.
- Change is inside the solution and exported.
- Documentation updated in the same commit.
