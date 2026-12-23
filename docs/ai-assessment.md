# Where AI could help, and where it should not

An options assessment for this application. Nothing in version 1.0 uses AI.

## Context

Any use of AI in an Ontario ministry falls under the **Responsible Use of Artificial Intelligence Directive**, in effect since December 1, 2024. It applies to all ministries and provincial agencies and requires transparent, responsible and accountable use, including risk management and public disclosure of AI use cases. Reference: https://www.ontario.ca/page/responsible-use-artificial-intelligence-directive

Intake for a support program involves personal information and decisions that affect people's income. That sets the bar for any option below.

## Options

| # | Option | Benefit | Risk | Effort | Verdict |
|---|---|---|---|---|---|
| 1 | Summarize a request's notes and activity for the supervisor | Saves reading time on long files | Low if a person still reads the source. A summary can leave out a relevant detail. | Low: a prompt action in a flow | **Recommend as a pilot**, with the summary labelled as AI-generated and the source one click away |
| 2 | Read uploaded documents and pre-fill fields (for example, income from a pay stub) | Less re-keying, fewer typing errors | Medium. Extraction errors on poor scans. Personal information is processed by the model. | Medium: document processing model, training samples, a review step | **Consider after option 1**, with a person confirming every extracted value |
| 3 | Suggest which checklist documents are missing or unreadable | Faster follow-up with applicants | Medium. Wrong suggestions delay a request. | Medium | **Consider later** |
| 4 | Draft plain-language letters to applicants | Consistent tone, faster replies | Medium. Wrong content sent to a member of the public. | Low | **Only with staff review before sending** |
| 5 | Recommend or make the eligibility decision | Speed | **High.** A wrong or biased decision harms a person, is hard to explain and hard to appeal. | High | **Do not do this.** The income rule is arithmetic and is already automated without AI. The decision stays with a person. |

## Conditions for any pilot

- A named owner, a risk assessment and disclosure under the Directive before anything goes live.
- A privacy impact assessment covering what data reaches the model and where it is processed.
- A person makes or confirms every decision that affects an applicant.
- AI output is labelled, logged and traceable to its source.
- An evaluation set of real, de-identified cases with a pass mark agreed before the pilot, re-run after every change to the prompt or model.
- A measured baseline (minutes per request today) so the benefit can be shown or disproved.

## Feasibility in this environment

A personal-email trial cannot customize the Copilot agent, so no option was built here. Option 1 would be the first build in a full environment: one flow action, one new column for the summary and one evaluation set.
