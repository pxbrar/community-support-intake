# Manual test cases

Environment: Dynamics 365 Customer Service trial. Tester: Prabhdeep Brar. Date: 23 December 2026.

Run so far: T1, T2, T3, T4 and T9. The others wait on the flows, the business rule or a later session.

Use **Family Wellness Fund** (base 2,400, increment 450) unless a test says otherwise. For a household of 3 the limit is 2,400 + 450 x 2 = **3,300**.

| ID | Steps | Expected result | Actual result | Pass/Fail |
|---|---|---|---|---|
| T1 | New request for Test Applicant One. Program Family Wellness Fund, household 3, income 3,000. | Income Limit shows 3,300. No warning. Eligibility Result stays Pending. | Income Limit showed CA$3,300.00. No warning. Eligibility Result stayed Pending. | Pass |
| T2 | Same request. Change income to 3,600. | Warning banner says income is $300.00 above the limit of $3,300.00. Eligibility Result changes to Needs review. | Warning: "Monthly income is $300.00 above the limit for this program ($3,300.00). A supervisor must review this request." Eligibility Result changed to Needs review. | Pass |
| T3 | Same request. Change household to 4. | Income Limit becomes 3,750. Warning disappears. Eligibility Result returns to Pending. | Income Limit became CA$3,750.00. Warning cleared. Eligibility Result returned to Pending. | Pass |
| T4 | Set Consent Given to No and Eligibility Result to Eligible. Save. | Save is blocked. Error says consent must be recorded first. | Save was blocked with the consent error. Saved normally once the result was set back to Pending. | Pass |
| T5 | Set Household Size to 0. | Field error: "Household size must be at least 1." | Not run. Business rule not built yet. | |
| T6 | Save a new request with a program. Wait up to a minute and refresh. | Document checklist shows three items: Proof of identity, Proof of income, Proof of address. Flow 1 run history shows Succeeded. | Not run. Flow 1 not built yet. | |
| T7 | Mark two of the three items Received = Yes. | Documents Complete stays No. No task is created. | Not run. Flow 2 not built yet. | |
| T8 | Mark the third item Received = Yes. Wait up to a minute and refresh. | Documents Complete becomes Yes. A task "Complete eligibility decision" appears on the request, due in two days. | Not run. Flow 2 not built yet. | |
| T9 | Choose Seasonal Clothing Fund as the program. | Warning says the program is not active. | Warning: "This program is not active. Choose an active program before continuing." | Pass |
| T10 | Create a request using the keyboard only (Tab, Enter, arrow keys), then again with a screen reader on (VoiceOver or Narrator). Fill in `accessibility.md` as you go. | Every field can be reached and filled in, in a logical order. Labels and help text are read out. The income warning is announced as text. | Not run yet. | |
| T11 | In the same browser session open `<environment URL>/api/data/v9.2/incidents?$select=title,csi_householdsize,csi_monthlyincome,csi_incomelimit&$filter=_csi_program_value ne null&$top=5` | JSON is returned with the test requests and their saved income limits. | Not run yet. | |

| T12 | Optional (flow 3). POST `integration/sample-request.json` to the flow's URL with Postman or curl. Then change `programName` to `Seasonal Clothing Fund` and send again. | First call returns 201 with a request number, the request appears in the app and its checklist is created. Second call returns 422 and creates nothing. | Not run. Flow 3 not built yet. | |

## Defects found

Record anything that did not behave as expected, even if you fixed it.

| # | Test | What happened | Cause | Fix |
|---|---|---|---|---|
| 1 | T2 | The warning shows amounts as "$300.00" while the form fields show "CA$3,600.00". The numbers are right; the symbols differ. | The script formats amounts with a fixed dollar sign. | Open. Format with the user's currency settings from the client API. |
