# Build guide: Community Support Intake

A small case-intake application on **Dynamics 365 Customer Service** and **Dataverse**. A worker records a support request against a program, the form checks household income against the program's limit through the Web API, and Power Automate creates and tracks the document checklist.

Everything here is fictional sample data. Do not enter real names or real cases.

**Total time:** about 4 hours for the core build, about 2 hours for the short path.
**Short path (if time is tight):** steps 0 to 4, 6, flow 1 in step 7, then 8, 9 (tests T1, T2, T6) and 10.

**Add-ons**, in order of value for the time. Each is marked *Add-on* below.

1. Release workflow (5 min): continuous delivery.
2. Column help text and a screen-reader pass (10 min): accessibility.
3. Solution checker (5 min): quality control.
4. Flow 3, the intake API (25 min): integration with another system.

Button names in the maker portal change from time to time. If a label differs slightly, pick the closest match.

| Step | What you build | Time |
|---|---|---|
| 0 | Free trial environment | 15 min |
| 1 | Publisher and solution | 5 min |
| 2 | Tables and columns | 40 min |
| 3 | Sample data | 10 min |
| 4 | Support Request form | 30 min |
| 5 | Business rule | 10 min |
| 6 | Form script (JavaScript, Web API) | 20 min |
| 7 | Two Power Automate flows (add-on: a third, the intake API) | 40 min (+25) |
| 8 | Model-driven app | 15 min |
| 9 | Testing | 30 min |
| 10 | Export and publish to GitHub (add-ons: solution checker, release) | 25 min (+10) |

---

## Step 0. Get a trial environment (15 min)

1. On a personal device, open `https://dynamics.microsoft.com/dynamics-365-free-trial/` and choose **Try for free** under **Customer Service**.
2. Enter a **personal** email address. Microsoft creates an account and a 30-day trial environment for you. No credit card is needed.
3. When the Customer Service app opens, copy the address from the browser. It looks like `https://orgXXXXXXXX.crm3.dynamics.com`. This is your **environment URL**. Keep it; you need it in step 9.
4. Open `https://make.powerapps.com` in a new tab with the same account. In the environment picker at the top right, choose the trial environment (the name usually contains "Customer Service Trial").

**Known limit of a personal-email trial:** you cannot open the Power Platform admin center or change security roles. The security model for this project is therefore written as a design (`docs/security-model.md`), not built.

## Step 1. Publisher and solution (5 min)

Everything you build goes inside one solution so it can be exported and versioned.

1. **Solutions** > **New solution**.
2. Display name: `Community Support Intake`.
3. Publisher > **New publisher**: display name `Community Support Intake`, name `csi`, **prefix `csi`**. Save.
   The prefix must be exactly `csi`. The script and the flows use names that start with it.
4. Version `1.0.0.0` > **Create**. Open the solution. Do every later step from inside it.

## Step 2. Tables and columns (40 min)

After you create each column, open it and check that the **logical name** matches the table below. If it does not, delete the column and create it again with the display name shown.

*Add-on (accessibility):* fill in the **Description** of each new column with one plain sentence, for example "Number of people who live in the household, including the applicant." The description is the field's help text and is read by screen readers.

### 2a. New table: Program

**New** > **Table** > **Table**. Display name `Program`, plural `Programs`, primary column `Name`. Save.

| Display name | Data type | Logical name | Notes |
|---|---|---|---|
| Name | Text (primary) | `csi_name` | Created with the table |
| Base Income Limit | Currency | `csi_baseincomelimit` | Monthly limit for a household of one |
| Per Person Increment | Currency | `csi_perpersonincrement` | Added for each extra person |
| Active | Yes/No | `csi_active` | Default Yes |
| Description | Text | `csi_description` | Optional |

### 2b. Existing table: Case

**Add existing** > **Table** > search `Case` > **Next**. Do **not** tick "Include all objects". **Add**. Then open Case and add these columns.

| Display name | Data type | Logical name | Notes |
|---|---|---|---|
| Program | Lookup to **Program** | `csi_program` | |
| Household Size | Whole number | `csi_householdsize` | Minimum 0, maximum 30 |
| Monthly Income | Currency | `csi_monthlyincome` | |
| Income Limit | Currency | `csi_incomelimit` | Filled by the script |
| Eligibility Result | Choice (local) | `csi_eligibilityresult` | Options, spelled exactly: `Pending` (default), `Eligible`, `Not eligible`, `Needs review` |
| Consent Given | Yes/No | `csi_consentgiven` | Default No |
| Documents Complete | Yes/No | `csi_documentscomplete` | Default No. Set by flow 2 |

### 2c. New table: Checklist Item

**New** > **Table** > **Table**. Display name `Checklist Item`, plural `Checklist Items`, primary column `Name`.

| Display name | Data type | Logical name | Notes |
|---|---|---|---|
| Name | Text (primary) | `csi_name` | For example "Proof of income" |
| Case | Lookup to **Case** | `csi_case` | |
| Required | Yes/No | `csi_required` | Default Yes |
| Received | Yes/No | `csi_received` | Default No |
| Received On | Date only | `csi_receivedon` | |

## Step 3. Sample data (10 min)

1. Open the **Program** table > **Edit** (or **Import** > **Import data from Excel** with `data/programs.csv`).
2. Enter the five rows from `data/programs.csv`. Typing them takes about three minutes. Set **Seasonal Clothing Fund** to Active = No.
3. In the Customer Service app, create two contacts: `Test Applicant One` and `Test Applicant Two`.

## Step 4. Support Request form (30 min)

1. In the solution, open **Case** > **Forms** > **New form** > **Main form**. Name it `Support Request`.
2. Make sure **Case Title** and **Customer** are on the form. Both are required by the platform.
3. Add a one-column tab named `Support request` with two sections.
   - Section **Request**: Program, Household Size, Monthly Income, Income Limit, Consent Given.
   - Section **Decision**: Eligibility Result, Documents Complete.
4. Select **Income Limit** and **Documents Complete** and tick **Read-only**. People do not type these.
5. Add a **Subgrid** under the sections: tick **Show related records**, table **Checklist Items (Case)**, default view **Active Checklist Items**. Label it `Document checklist`.
6. **Save and publish**.
7. Still in Case, open **Views** > **New view** named `Requests awaiting documents`. Columns: Case Title, Customer, Program, Eligibility Result, Created On. Filter: Documents Complete equals No, and Program contains data. Save and publish.

## Step 5. Business rule (10 min)

A no-code rule that also runs on the server, so it holds even when a record is created outside the form.

1. **Case** > **Business rules** > **New business rule**. Name: `Household size must be at least 1`.
2. Condition: **Household Size** is less than `1`.
3. Action when true: **Show error message** on Household Size: `Household size must be at least 1.`
4. Set **Scope** (top right) to **Entity**. **Save**, then **Activate**.

## Step 6. Form script (20 min)

The script is `webresources/csi_supportrequest.js`. It is already unit tested (18 tests, `npm test`).

1. Open the **Support Request** form in the designer. In the left rail choose **Form libraries** > **Add library** > **New web resource**.
2. Upload `csi_supportrequest.js`. Name: `csi_/js/supportrequest.js`. Type: JavaScript (JS). **Save and publish**, then select it and **Add**.
3. Select the form itself (click an empty area), open the **Events** tab > **On Load** > **Event Handler**.
   - Library: `csi_/js/supportrequest.js`
   - Function: `CSI.SupportRequest.onLoad`
   - Tick **Pass execution context as first parameter**.
4. **Done** > **Save and publish**.

You only register On Load. The script registers its own On Change and On Save handlers.

What it does:

- Reads the chosen program through `Xrm.WebApi.retrieveRecord`.
- Calculates the limit: base limit + increment x (household size - 1), and writes it to Income Limit.
- If income is above the limit, shows a warning and moves an undecided request to **Needs review**. It never overwrites a recorded decision.
- Warns when the program is not active.
- Blocks saving a request as **Eligible** when consent is not recorded.

## Step 7. Power Automate flows (40 min)

Create both from inside the solution: **New** > **Automation** > **Cloud flow** > **Automated**. Full field-by-field details are in `flows/`.

### Flow 1: CSI - Create document checklist

1. Trigger: Microsoft Dataverse > **When a row is added, modified or deleted**. Change type **Added**, table **Cases**, scope **Organization**. Filter rows: `_csi_program_value ne null`
2. **Initialize variable**: name `Documents`, type Array, value:
   `["Proof of identity","Proof of income","Proof of address"]`
3. **Apply to each** over `Documents`. Inside it, Dataverse > **Add a new row**:
   - Table: **Checklist Items**
   - Name: the current item, expression `items('Apply_to_each')`
   - Case (Cases): `incidents(` + the **Case** unique identifier from the trigger + `)`
     Typed as an expression value it reads: `incidents(@{triggerOutputs()?['body/incidentid']})`
   - Required: Yes. Received: No.
4. Save. Turn the flow on.

### Flow 2: CSI - Mark documents complete

1. Trigger: **When a row is added, modified or deleted**. Change type **Modified**, table **Checklist Items**, scope **Organization**. Select columns: `csi_received`. Filter rows: `csi_received eq true`
2. Dataverse > **List rows**: table **Checklist Items**, row count `1`, filter rows:
   `_csi_case_value eq @{triggerOutputs()?['body/_csi_case_value']} and csi_required eq true and csi_received eq false`
3. **Condition**: expression `length(outputs('List_rows')?['body/value'])` **is equal to** `0`
4. If yes:
   - Dataverse > **Update a row**: table **Cases**, Row ID `triggerOutputs()?['body/_csi_case_value']`, Documents Complete = Yes.
   - Dataverse > **Add a new row**: table **Tasks**, Subject `Complete eligibility decision`, Regarding (Cases) `incidents(@{triggerOutputs()?['body/_csi_case_value']})`, Due Date `addDays(utcNow(), 2)`.
5. Save. Turn the flow on.

If an action is renamed by the designer (for example `List_rows_2`), use that name inside `outputs('...')`.

### Flow 3: CSI - Intake API (add-on, 25 min)

An HTTP endpoint that lets another system submit a request as JSON. Follow `flows/flow-3-intake-api.md`, then run test T12 with Postman or curl. Never commit or screenshot the flow's URL, and turn the flow off when you have finished testing. The HTTP trigger is a premium connector. If the trial will not let you save the flow, skip this add-on and delete its lines from the README.

## Step 8. Model-driven app (15 min)

1. In the solution: **New** > **App** > **Model-driven app**. Name `Community Support Intake`. **Create**.
2. **Add page** > **Dataverse table**. Select **Cases**, **Contacts**, **Programs**, **Checklist Items**. Add.
3. Under Cases, select **Cases form**. In the right pane choose **Manage forms** and leave only **Support Request** ticked.
4. Under Cases, select **Cases view** and add **Requests awaiting documents**.
5. **Save**, **Publish**, **Play**.

## Step 9. Test (30 min)

Open `docs/test-cases.md`. Run each test in the app, write the actual result and Pass or Fail, and take a screenshot of T2, T6 and T8 into `screenshots/`. Crop out your email address and the environment URL.

If a test fails, write down what happened before you fix it. A recorded defect and its fix is worth more than a clean sheet.

*Add-on (accessibility):* for T10, turn on a screen reader (VoiceOver on a Mac: Command + F5. Narrator on Windows: Ctrl + Windows + Enter) and fill in the Result column of `docs/accessibility.md`.

## Step 10. Export and publish (25 min)

1. In **Solutions**, select **Community Support Intake** > **Publish all customizations**.
   *Add-on (quality):* with the solution selected, choose **Solution checker** > **Run**. When it finishes, write the number of findings by severity into `docs/alm-and-release.md`. Fix anything Critical or High.
2. **Export solution** > **Next** > **Unmanaged** > **Export**. Download the zip.
3. Export again, version `1.0.0.1`, **Managed**. Download.
4. Unzip the unmanaged zip into `solution/unmanaged/`. Put the managed zip in `solution/managed/`.
5. Create a **public** GitHub repository named `community-support-intake`. Upload the whole `community-support-intake` folder, or from a terminal in that folder:

```
git init
git add .
git commit -m "Community Support Intake: Dataverse solution, form script, tests and docs"
git branch -M main
git remote add origin https://github.com/<your-user>/community-support-intake.git
git push -u origin main
```

6. Open the **Actions** tab on GitHub. The CI workflow runs the 18 unit tests on every push. Wait for the green tick.
7. Before you push, check that no file contains your trial sign-in email or a real person's details.
8. Edit `README.md` so it matches what you built. If you skipped a step, remove its row from the "What it shows" table. Rows that depend on an add-on:

   | If you skipped | Change in README.md |
   |---|---|
   | Flow 3 | In the Integration row, delete "and an optional HTTP endpoint that accepts JSON from another system". Testing row becomes 11 manual test cases. |
   | Screen-reader pass | Accessibility row: "Checked against WCAG 2.0 AA with keyboard" (drop "and screen reader"). |
   | Help text on columns | Accessibility row: delete "help text on every field". |
   | Solution checker | DevOps row: delete "solution checker". |
   | Release workflow | DevOps row: delete "and a release workflow that publishes the managed solution". |

9. *Add-on (release):* on GitHub open **Actions** > **Release** > **Run workflow**, enter the solution version (for example `1.0.0.1`) and run it. It re-runs the tests and publishes the managed solution zip under **Releases**.
10. Read `docs/` once from top to bottom and change anything that does not match what you built or that you would not say yourself.

---

## If something blocks you

| Problem | What to do |
|---|---|
| The trial will not accept your email | Try a different personal address, or a private browser window signed out of every Microsoft account. |
| You cannot see the trial environment in make.powerapps.com | Open the Customer Service app first, then use the gear icon > **Advanced settings** or **Power Apps** to jump to the maker portal for that environment. |
| A logical name does not match | Delete the column and create it again. Names cannot be edited after creation. |
| The form shows "CSI is not defined" | The library was not added to the form, or the form was not published after adding it. |
| The income warning never appears | Check that the On Load handler has **Pass execution context** ticked, and that the Program has both money columns filled in. |
| Flow 1 runs but creates nothing | Open the run history. If the Case lookup fails, retype it as `incidents(<identifier>)` with no leading slash and no spaces. |
| Flow 2 never fires | The trigger only fires when Received changes to Yes. Edit a checklist item and save. Allow up to a minute. |
| You cannot create a new main form for Case | Open the existing main Case form instead, **Save as** `Support Request`, and add the new tab to the copy. |
