# Security model (design)

This is a design, not a configured model. The trial environment used here has no administrator rights to change security roles, so the roles below are documented here and would be built as solution components in a full environment.

## Roles

| Privilege | Intake Worker | Supervisor | Program Administrator |
|---|---|---|---|
| Case: create, read, write | Own business unit | Organization | Read only |
| Case: set Eligibility Result to Eligible or Not eligible | No | Yes | No |
| Checklist Item: create, read, write | Own business unit | Organization | Read only |
| Program: read | Yes | Yes | Yes |
| Program: create, write | No | No | Yes |
| Contact: create, read, write | Own business unit | Organization | Read only |

## How each rule would be enforced

- **Row access** by business unit, using standard security role depth (User, Business Unit, Organization).
- **Decision field**: column-level security on Eligibility Result, with a field security profile granted to Supervisors.
- **Income and consent**: column-level security on Monthly Income and Consent Given so they are readable only by roles that need them.
- **Server-side checks**: the consent rule in the form script is a convenience for the user. In a production build the same rule would also run on the server (a real-time workflow or plug-in), because client-side checks can be bypassed through the API.
- **Auditing**: turn on auditing for Case and for the decision, income and consent columns.

## Data handling

- No real personal information is used anywhere in this project.
- A production version would need a privacy impact assessment, a retention rule for closed requests and a documented process for access requests.
