# Data model

Publisher prefix: `csi`. All custom tables and columns sit in the **Community Support Intake** solution.

## Program (`csi_program`, custom)

| Display name | Logical name | Type | Purpose |
|---|---|---|---|
| Name | `csi_name` | Text (primary) | Program name |
| Base Income Limit | `csi_baseincomelimit` | Currency | Monthly income limit for a household of one |
| Per Person Increment | `csi_perpersonincrement` | Currency | Added to the limit for each extra person |
| Active | `csi_active` | Yes/No | Whether the program accepts requests |
| Description | `csi_description` | Text | Short description |

## Case (`incident`, Dynamics 365 Customer Service, extended)

| Display name | Logical name | Type | Purpose |
|---|---|---|---|
| Program | `csi_program` | Lookup to Program | Program the request is made under |
| Household Size | `csi_householdsize` | Whole number | People in the household |
| Monthly Income | `csi_monthlyincome` | Currency | Household income per month |
| Income Limit | `csi_incomelimit` | Currency | Calculated by the form script, read-only |
| Eligibility Result | `csi_eligibilityresult` | Choice | Pending, Eligible, Not eligible, Needs review |
| Consent Given | `csi_consentgiven` | Yes/No | Consent recorded |
| Documents Complete | `csi_documentscomplete` | Yes/No | Set by flow 2 |

Standard columns used: Case Title, Customer (Contact), Owner, Status.

## Checklist Item (`csi_checklistitem`, custom)

| Display name | Logical name | Type | Purpose |
|---|---|---|---|
| Name | `csi_name` | Text (primary) | Document name |
| Case | `csi_case` | Lookup to Case | Request the document belongs to |
| Required | `csi_required` | Yes/No | Whether it is needed before a decision |
| Received | `csi_received` | Yes/No | Whether it has arrived |
| Received On | `csi_receivedon` | Date only | When it arrived |

## Relationships

- Contact 1:N Case (standard Customer relationship)
- Program 1:N Case
- Case 1:N Checklist Item

## Web API names

| Table | Entity set | Lookup value property |
|---|---|---|
| Case | `incidents` | `_csi_program_value` |
| Program | `csi_programs` | |
| Checklist Item | `csi_checklistitems` | `_csi_case_value` |
