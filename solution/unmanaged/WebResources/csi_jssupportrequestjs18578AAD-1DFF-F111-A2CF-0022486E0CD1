/*
 * Community Support Intake - form logic for the Support Request (Case) form.
 *
 * Web resource name : csi_/js/supportrequest.js
 * Form event        : OnLoad -> CSI.SupportRequest.onLoad
 *                     (tick "Pass execution context as first parameter")
 *
 * The script registers its own OnChange and OnSave handlers, so OnLoad is the
 * only event you wire up in the form designer.
 *
 * Two parts:
 *   CSI.Eligibility    - pure calculation, no platform calls, unit tested in Node.
 *   CSI.SupportRequest - form behaviour using the Dataverse client API and Web API.
 */
var CSI = (typeof window !== "undefined" && window.CSI) || {};

CSI.Eligibility = (function () {
  "use strict";

  function toNumber(value) {
    if (value === null || value === undefined || value === "") {
      return null;
    }
    var n = Number(value);
    return Number.isFinite(n) ? n : null;
  }

  function round2(n) {
    return Math.round(n * 100) / 100;
  }

  /**
   * Monthly income limit for a household.
   * limit = base limit + per-person increment x (household size - 1)
   * Returns null when the inputs are not enough to calculate a limit.
   */
  function incomeLimit(baseLimit, perPersonIncrement, householdSize) {
    var base = toNumber(baseLimit);
    var size = toNumber(householdSize);
    var increment = toNumber(perPersonIncrement);
    if (base === null || size === null || size < 1) {
      return null;
    }
    if (increment === null) {
      increment = 0;
    }
    return round2(base + increment * (Math.floor(size) - 1));
  }

  /**
   * Compare a request with its program.
   * status is one of:
   *   "incomplete" - not enough information yet
   *   "inactive"   - the program is not accepting requests
   *   "review"     - income is above the limit, a supervisor must review
   *   "within"     - income is at or below the limit
   */
  function assess(input) {
    var data = input || {};
    var limit = incomeLimit(data.baseLimit, data.perPersonIncrement, data.householdSize);
    var income = toNumber(data.monthlyIncome);

    if (data.programActive === false) {
      return { status: "inactive", limit: limit };
    }
    if (limit === null || income === null) {
      return { status: "incomplete", limit: limit };
    }
    if (income > limit) {
      return { status: "review", limit: limit, over: round2(income - limit) };
    }
    return { status: "within", limit: limit };
  }

  return { incomeLimit: incomeLimit, assess: assess };
})();

CSI.SupportRequest = (function () {
  "use strict";

  var FIELDS = {
    program: "csi_program",
    householdSize: "csi_householdsize",
    monthlyIncome: "csi_monthlyincome",
    incomeLimit: "csi_incomelimit",
    result: "csi_eligibilityresult",
    consent: "csi_consentgiven"
  };
  var PROGRAM_TABLE = "csi_program";
  var PROGRAM_COLUMNS = "?$select=csi_baseincomelimit,csi_perpersonincrement,csi_active";
  var NOTE_INCOME = "csi_income_check";
  var NOTE_CONSENT = "csi_consent_check";

  // Guards against a slow Web API reply overwriting a newer one.
  var requestCounter = 0;

  function getValue(formContext, name) {
    var attribute = formContext.getAttribute(name);
    return attribute ? attribute.getValue() : null;
  }

  function setValue(formContext, name, value) {
    var attribute = formContext.getAttribute(name);
    if (attribute && attribute.getValue() !== value) {
      attribute.setValue(value);
    }
  }

  // Choice values depend on the publisher prefix, so look them up by label.
  function optionValue(formContext, name, label) {
    var attribute = formContext.getAttribute(name);
    if (!attribute || typeof attribute.getOptions !== "function") {
      return null;
    }
    var wanted = label.toLowerCase();
    var match = attribute.getOptions().filter(function (option) {
      return String(option.text || "").toLowerCase() === wanted;
    })[0];
    return match ? Number(match.value) : null;
  }

  function money(amount) {
    return Number(amount).toLocaleString("en-CA", { style: "currency", currency: "CAD" });
  }

  function apply(formContext, outcome) {
    var pending = optionValue(formContext, FIELDS.result, "Pending");
    var review = optionValue(formContext, FIELDS.result, "Needs review");
    var current = getValue(formContext, FIELDS.result);

    setValue(formContext, FIELDS.incomeLimit, outcome.limit);

    if (outcome.status === "inactive") {
      formContext.ui.setFormNotification(
        "This program is not active. Choose an active program before continuing.",
        "WARNING",
        NOTE_INCOME
      );
      return;
    }

    if (outcome.status === "review") {
      formContext.ui.setFormNotification(
        "Monthly income is " + money(outcome.over) + " above the limit for this program (" +
          money(outcome.limit) + "). A supervisor must review this request.",
        "WARNING",
        NOTE_INCOME
      );
      // Only move an undecided request. A recorded decision is never overwritten.
      if (review !== null && (current === null || current === pending)) {
        setValue(formContext, FIELDS.result, review);
      }
      return;
    }

    formContext.ui.clearFormNotification(NOTE_INCOME);
    if (outcome.status === "within" && pending !== null && current === review) {
      setValue(formContext, FIELDS.result, pending);
    }
  }

  function evaluate(formContext) {
    var ticket = ++requestCounter;
    var program = getValue(formContext, FIELDS.program);

    if (!program || !program.length) {
      formContext.ui.clearFormNotification(NOTE_INCOME);
      setValue(formContext, FIELDS.incomeLimit, null);
      return Promise.resolve();
    }

    var programId = String(program[0].id).replace(/[{}]/g, "");

    return Xrm.WebApi.retrieveRecord(PROGRAM_TABLE, programId, PROGRAM_COLUMNS).then(
      function (record) {
        if (ticket !== requestCounter) {
          return; // a newer change is already being evaluated
        }
        apply(
          formContext,
          CSI.Eligibility.assess({
            programActive: record.csi_active,
            baseLimit: record.csi_baseincomelimit,
            perPersonIncrement: record.csi_perpersonincrement,
            householdSize: getValue(formContext, FIELDS.householdSize),
            monthlyIncome: getValue(formContext, FIELDS.monthlyIncome)
          })
        );
      },
      function (error) {
        formContext.ui.setFormNotification(
          "The program could not be read, so the income limit was not checked. " +
            (error && error.message ? error.message : ""),
          "ERROR",
          NOTE_INCOME
        );
      }
    );
  }

  function onSave(executionContext) {
    var formContext = executionContext.getFormContext();
    var eligible = optionValue(formContext, FIELDS.result, "Eligible");
    var result = getValue(formContext, FIELDS.result);
    var consent = getValue(formContext, FIELDS.consent);

    if (eligible !== null && result === eligible && consent !== true) {
      executionContext.getEventArgs().preventDefault();
      formContext.ui.setFormNotification(
        "Consent must be recorded before a request can be marked Eligible.",
        "ERROR",
        NOTE_CONSENT
      );
      return;
    }
    formContext.ui.clearFormNotification(NOTE_CONSENT);
  }

  function onLoad(executionContext) {
    var formContext = executionContext.getFormContext();

    [FIELDS.program, FIELDS.householdSize, FIELDS.monthlyIncome].forEach(function (name) {
      var attribute = formContext.getAttribute(name);
      if (attribute) {
        attribute.addOnChange(function () {
          evaluate(formContext);
        });
      }
    });

    // The limit is read-only on the form, so tell the platform to save it anyway.
    var limit = formContext.getAttribute(FIELDS.incomeLimit);
    if (limit) {
      limit.setSubmitMode("always");
    }

    formContext.data.entity.addOnSave(onSave);
    return evaluate(formContext);
  }

  return { onLoad: onLoad, onSave: onSave, evaluate: evaluate };
})();

if (typeof window !== "undefined") {
  window.CSI = CSI;
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = CSI;
}
