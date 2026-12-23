# Community Support Intake

A small case-intake application built on **Dynamics 365 Customer Service** and **Microsoft Dataverse**, packaged as a solution.

A worker records a support request against a program. The form checks the household's income against the program's limit and flags requests that need a supervisor. Each request carries a document checklist. Two Power Automate flows are designed to create that checklist and to mark a request ready for a decision. They are not built yet (see Status).

> This is a learning project. Every program, person and figure in it is made up. It is not connected to any government program or organization.

## Status (23 December 2026)

| | Item |
|---|---|
| Built and tested | Solution and publisher (`csi`). Case table extended with seven columns. Two custom tables, Program and Checklist Item. Sample programs loaded from CSV. Support Request main form with a related-records grid. JavaScript form script registered on form load. Model-driven app. |
| Exported | Unmanaged (1.0.0.1) and managed (1.0.0.2) solution packages in `solution/`. |
| Tested | 18 unit tests for the form script. Manual tests T1, T2, T3, T4 and T9 run in the app and passed (see [docs/test-cases.md](docs/test-cases.md)). |
| Designed, not built yet | The three cloud flows. The household-size business rule. The custom view. Security roles. |
| Written, not run yet | Accessibility checklist. Solution checker. Release workflow. |

Documents under `docs/` describe the full design. Where a document covers something that is not built yet, it says so.

## How it was built

I built the Dataverse tables, the form, the app and the solution by hand in the maker portal, and ran the manual tests myself. The form script, its unit tests and the first drafts of the documents were written with an AI coding assistant (Claude). I deployed the script as a web resource, wired it to the form and tested it in the app.

![Income warning on the Support Request form](screenshots/t2-income-warning.png)

## What it shows

| Area | In this project |
|---|---|
| Dynamics 365 | Extends the Customer Service **Case** table with custom columns and a custom main form |
| Dataverse | Two custom tables, lookups, a choice column and currency columns under one publisher prefix |
| Model-driven app | A focused app over Cases, Programs and Checklist Items |
| Client scripting | A JavaScript web resource using the form client API and `Xrm.WebApi` |
| Business logic | Income limit calculation, review flag and save validation in the form script |
| Integration | Dataverse Web API (OData) read from the form, and a CSV load. Flows and an HTTP intake endpoint are designed in `flows/` and `docs/integration.md` |
| Requirements | User stories with acceptance criteria, each traced to a test, and a prioritized backlog |
| Testing | 18 unit tests for the form logic, and manual test cases with recorded results |
| DevOps | Solution-based development, source in Git, continuous integration on every push |
| Accessibility | A WCAG 2.0 AA checklist for the form. Messages are text, not colour alone |
| Security | Role and column-security design, with what must move to the server |
| Operations | Draft support runbook for the full design |
| Emerging technology | An options assessment for AI in intake, with a recommendation and conditions |

## How it fits together

```mermaid
flowchart LR
    W[Worker] --> A[Model-driven app]
    A --> F[Support Request form]
    F -- "Xrm.WebApi.retrieveRecord" --> P[(Program)]
    F --> C[(Case)]
    C -. "row added (planned)" .-> F1[Flow 1: create checklist]
    F1 --> I[(Checklist Item)]
    I -. "Received = Yes (planned)" .-> F2[Flow 2: documents complete]
    F2 -. "update + task (planned)" .-> C
```

## Data model

```mermaid
erDiagram
    CONTACT ||--o{ CASE : "customer of"
    PROGRAM ||--o{ CASE : "requested under"
    CASE ||--o{ CHECKLIST_ITEM : "needs"
    PROGRAM {
        text csi_name
        currency csi_baseincomelimit
        currency csi_perpersonincrement
        boolean csi_active
    }
    CASE {
        lookup csi_program
        int csi_householdsize
        currency csi_monthlyincome
        currency csi_incomelimit
        choice csi_eligibilityresult
        boolean csi_consentgiven
        boolean csi_documentscomplete
    }
    CHECKLIST_ITEM {
        text csi_name
        lookup csi_case
        boolean csi_required
        boolean csi_received
        date csi_receivedon
    }
```

Full column list: [docs/data-model.md](docs/data-model.md).

## The income check

```
income limit = base income limit + per person increment x (household size - 1)
```

- Income at or below the limit: no message.
- Income above the limit: a warning with the amount over, and an undecided request moves to **Needs review**.
- A decision that has already been recorded is never changed by the script.
- An inactive program produces its own warning.
- A request cannot be saved as **Eligible** unless consent is recorded.

The calculation lives in `CSI.Eligibility` with no platform calls, so it runs under Node. The form behaviour lives in `CSI.SupportRequest` and is tested against a small fake of the client API.

## Repository layout

```
webresources/csi_supportrequest.js   form script (web resource csi_/js/supportrequest.js)
tests/supportrequest.test.js         unit tests, Node built-in test runner, no dependencies
flows/                               the cloud flows as designed, step by step (not built yet)
integration/                         JSON contract and sample request for the intake API
data/programs.csv                    fictional sample programs
docs/requirements-and-backlog.md     user stories, acceptance criteria, backlog
docs/data-model.md                   tables, columns and logical names
docs/decisions.md                    design decisions and the options considered
docs/integration.md                  integration patterns, what is built, known gaps
docs/security-model.md               role design (not built: see Limits)
docs/accessibility.md                WCAG checklist (not run yet)
docs/test-cases.md                   manual test cases and recorded results
docs/alm-and-release.md              lifecycle and target pipeline
docs/runbook.md                      support procedures
docs/ai-assessment.md                where AI could help, and where it should not
solution/                            exported solution, unmanaged (unpacked) and managed
.github/workflows/ci.yml             runs the unit tests on every push
.github/workflows/release.yml        publishes the managed solution as a release (not run yet)
BUILD_GUIDE.md                       how to rebuild the whole thing from an empty trial
```

## Run the tests

```
npm test
```

Needs Node 20 or newer. Nothing to install.

## Limits

- Built in a 30-day trial environment without administrator rights, so the security model is a written design, not a configured one.
- The flows are not built yet. Checklist items are added by hand until flow 1 exists.
- The warning message shows amounts with a plain dollar sign while the form fields show the environment's currency symbol. Logged in the test record.
- The income and consent checks run in the form. Requests created through the API or a flow skip them. Moving them to the server is the first backlog item.
- The income rule is deliberately simple. Real eligibility rules are set by policy and would be configured, reviewed and tested with the program area.
