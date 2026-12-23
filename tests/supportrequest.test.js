// Unit tests for the Support Request form logic.
// Run with:  npm test   (Node 20 or newer, no packages to install)
//
// The calculation is tested directly. The form behaviour is tested against a
// small fake of the Dataverse client API, so no environment is needed.

const test = require("node:test");
const assert = require("node:assert/strict");

const CSI = require("../webresources/csi_supportrequest.js");

// ---------- fakes ----------

const OPTIONS = [
  { text: "Pending", value: 100000000 },
  { text: "Eligible", value: 100000001 },
  { text: "Not eligible", value: 100000002 },
  { text: "Needs review", value: 100000003 }
];
const PENDING = 100000000;
const ELIGIBLE = 100000001;
const REVIEW = 100000003;

function fakeAttribute(initial, options) {
  let value = initial;
  const handlers = [];
  return {
    getValue: () => value,
    setValue: (v) => { value = v; },
    addOnChange: (fn) => handlers.push(fn),
    fireOnChange: () => handlers.forEach((fn) => fn()),
    getOptions: options ? () => options : undefined,
    submitMode: null,
    setSubmitMode(mode) { this.submitMode = mode; }
  };
}

function fakeForm(values) {
  const attributes = {
    csi_program: fakeAttribute(values.program === undefined
      ? [{ id: "{11111111-2222-3333-4444-555555555555}", name: "Family Wellness Fund", entityType: "csi_program" }]
      : values.program),
    csi_householdsize: fakeAttribute(values.householdSize ?? 3),
    csi_monthlyincome: fakeAttribute(values.monthlyIncome ?? 3000),
    csi_incomelimit: fakeAttribute(null),
    csi_eligibilityresult: fakeAttribute(values.result ?? PENDING, OPTIONS),
    csi_consentgiven: fakeAttribute(values.consent ?? false)
  };
  const notifications = {};
  const saveHandlers = [];
  const formContext = {
    getAttribute: (name) => attributes[name] || null,
    ui: {
      setFormNotification: (message, level, id) => { notifications[id] = { message, level }; },
      clearFormNotification: (id) => { delete notifications[id]; }
    },
    data: { entity: { addOnSave: (fn) => saveHandlers.push(fn) } }
  };
  return { formContext, attributes, notifications, saveHandlers };
}

function executionContext(formContext) {
  const args = { prevented: false, preventDefault() { this.prevented = true; } };
  return { getFormContext: () => formContext, getEventArgs: () => args, args };
}

function fakeWebApi(record) {
  const calls = [];
  global.Xrm = {
    WebApi: {
      retrieveRecord: (table, id, query) => {
        calls.push({ table, id, query });
        return record instanceof Error ? Promise.reject(record) : Promise.resolve(record);
      }
    }
  };
  return calls;
}

const PROGRAM = { csi_baseincomelimit: 2400, csi_perpersonincrement: 450, csi_active: true };

// ---------- calculation ----------

test("income limit adds the increment for each extra person", () => {
  assert.equal(CSI.Eligibility.incomeLimit(2400, 450, 1), 2400);
  assert.equal(CSI.Eligibility.incomeLimit(2400, 450, 3), 3300);
});

test("income limit is null when it cannot be calculated", () => {
  assert.equal(CSI.Eligibility.incomeLimit(null, 450, 3), null);
  assert.equal(CSI.Eligibility.incomeLimit(2400, 450, 0), null);
  assert.equal(CSI.Eligibility.incomeLimit(2400, 450, null), null);
});

test("a missing increment is treated as zero", () => {
  assert.equal(CSI.Eligibility.incomeLimit(2400, null, 4), 2400);
});

test("income exactly at the limit is within the limit", () => {
  const outcome = CSI.Eligibility.assess({ programActive: true, baseLimit: 2400, perPersonIncrement: 450, householdSize: 3, monthlyIncome: 3300 });
  assert.deepEqual(outcome, { status: "within", limit: 3300 });
});

test("income above the limit needs review and reports the difference", () => {
  const outcome = CSI.Eligibility.assess({ programActive: true, baseLimit: 2400, perPersonIncrement: 450, householdSize: 3, monthlyIncome: 3450.5 });
  assert.deepEqual(outcome, { status: "review", limit: 3300, over: 150.5 });
});

test("an inactive program is reported before anything else", () => {
  const outcome = CSI.Eligibility.assess({ programActive: false, baseLimit: 2400, perPersonIncrement: 450, householdSize: 3, monthlyIncome: 100 });
  assert.equal(outcome.status, "inactive");
});

test("missing income is incomplete, not a failure", () => {
  const outcome = CSI.Eligibility.assess({ programActive: true, baseLimit: 2400, perPersonIncrement: 450, householdSize: 3, monthlyIncome: null });
  assert.equal(outcome.status, "incomplete");
});

// ---------- form behaviour ----------

test("on load: reads the program through the Web API and fills the income limit", async () => {
  const calls = fakeWebApi(PROGRAM);
  const form = fakeForm({ householdSize: 3, monthlyIncome: 3000 });
  await CSI.SupportRequest.onLoad(executionContext(form.formContext));

  assert.equal(calls.length, 1);
  assert.equal(calls[0].table, "csi_program");
  assert.equal(calls[0].id, "11111111-2222-3333-4444-555555555555"); // braces removed
  assert.equal(form.attributes.csi_incomelimit.getValue(), 3300);
  assert.equal(form.attributes.csi_incomelimit.submitMode, "always");
  assert.deepEqual(form.notifications, {});
  assert.equal(form.attributes.csi_eligibilityresult.getValue(), PENDING);
});

test("income above the limit shows a warning and moves Pending to Needs review", async () => {
  fakeWebApi(PROGRAM);
  const form = fakeForm({ householdSize: 3, monthlyIncome: 3600 });
  await CSI.SupportRequest.onLoad(executionContext(form.formContext));

  assert.equal(form.notifications.csi_income_check.level, "WARNING");
  assert.match(form.notifications.csi_income_check.message, /supervisor must review/);
  assert.equal(form.attributes.csi_eligibilityresult.getValue(), REVIEW);
});

test("a larger household raises the limit, clears the warning and returns to Pending", async () => {
  fakeWebApi(PROGRAM);
  const form = fakeForm({ householdSize: 3, monthlyIncome: 3600 });
  await CSI.SupportRequest.onLoad(executionContext(form.formContext));
  assert.equal(form.attributes.csi_eligibilityresult.getValue(), REVIEW);

  form.attributes.csi_householdsize.setValue(4); // limit becomes 3750
  await CSI.SupportRequest.evaluate(form.formContext);

  assert.equal(form.attributes.csi_incomelimit.getValue(), 3750);
  assert.deepEqual(form.notifications, {});
  assert.equal(form.attributes.csi_eligibilityresult.getValue(), PENDING);
});

test("a recorded decision is never overwritten by the script", async () => {
  fakeWebApi(PROGRAM);
  const form = fakeForm({ householdSize: 1, monthlyIncome: 9000, result: ELIGIBLE, consent: true });
  await CSI.SupportRequest.onLoad(executionContext(form.formContext));

  assert.equal(form.notifications.csi_income_check.level, "WARNING");
  assert.equal(form.attributes.csi_eligibilityresult.getValue(), ELIGIBLE);
});

test("an inactive program shows its own warning", async () => {
  fakeWebApi({ ...PROGRAM, csi_active: false });
  const form = fakeForm({});
  await CSI.SupportRequest.onLoad(executionContext(form.formContext));
  assert.match(form.notifications.csi_income_check.message, /not active/);
});

test("no program selected: nothing is read and the limit is cleared", async () => {
  const calls = fakeWebApi(PROGRAM);
  const form = fakeForm({ program: null });
  await CSI.SupportRequest.onLoad(executionContext(form.formContext));
  assert.equal(calls.length, 0);
  assert.equal(form.attributes.csi_incomelimit.getValue(), null);
});

test("a Web API failure is shown to the user as an error", async () => {
  fakeWebApi(new Error("Record not found"));
  const form = fakeForm({});
  await CSI.SupportRequest.onLoad(executionContext(form.formContext));
  assert.equal(form.notifications.csi_income_check.level, "ERROR");
  assert.match(form.notifications.csi_income_check.message, /Record not found/);
});

test("changing a field re-runs the check through the registered handler", async () => {
  const calls = fakeWebApi(PROGRAM);
  const form = fakeForm({});
  await CSI.SupportRequest.onLoad(executionContext(form.formContext));
  form.attributes.csi_monthlyincome.setValue(5000);
  form.attributes.csi_monthlyincome.fireOnChange();
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(calls.length, 2);
  assert.equal(form.attributes.csi_eligibilityresult.getValue(), REVIEW);
});

test("save is blocked when Eligible is chosen without consent", async () => {
  fakeWebApi(PROGRAM);
  const form = fakeForm({ result: ELIGIBLE, consent: false });
  const ctx = executionContext(form.formContext);
  CSI.SupportRequest.onSave(ctx);
  assert.equal(ctx.args.prevented, true);
  assert.equal(form.notifications.csi_consent_check.level, "ERROR");
});

test("save goes through when consent is recorded", async () => {
  fakeWebApi(PROGRAM);
  const form = fakeForm({ result: ELIGIBLE, consent: true });
  const ctx = executionContext(form.formContext);
  CSI.SupportRequest.onSave(ctx);
  assert.equal(ctx.args.prevented, false);
  assert.deepEqual(form.notifications, {});
});

test("on load registers the save handler", async () => {
  fakeWebApi(PROGRAM);
  const form = fakeForm({});
  await CSI.SupportRequest.onLoad(executionContext(form.formContext));
  assert.equal(form.saveHandlers.length, 1);
});
