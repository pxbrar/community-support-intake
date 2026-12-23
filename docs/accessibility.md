# Accessibility

Standard used: **WCAG 2.0 Level AA**, which is what Ontario's accessibility regulation (AODA, Integrated Accessibility Standards) requires for web content, with the WCAG 2.1 status-message criterion added.

A model-driven app inherits keyboard and screen-reader support from the platform. What the developer controls is the form design, the labels, the help text and the messages. Those are what this checklist covers.

## Design choices

- Every custom column has a plain-language label and a description. The description is the field's help text and is read by screen readers.
- Fields are grouped under two labelled sections, **Request** and **Decision**, in the order a worker fills them in.
- Warnings and errors are sentences that name the problem and the fix. None relies on colour alone.
- Calculated fields are read-only, not hidden, so every user gets the same information.
- No custom HTML or images, so there is no custom markup to audit.

## Checklist

Tested with: keyboard only, and a screen reader (________). Date: ______.

| Criterion | What to check | Result | Notes |
|---|---|---|---|
| 1.3.1 Info and Relationships | Sections and the checklist grid are announced with their labels. | | |
| 1.4.1 Use of Colour | The income warning and the consent error are understandable as text, without colour. | | |
| 2.1.1 Keyboard | Every field, the lookup, the choice list and the checklist grid can be reached and used with the keyboard. | | |
| 2.4.3 Focus Order | Tab order follows the visual order: Request section, then Decision, then the checklist. | | |
| 2.4.6 Headings and Labels | Each field has a label that makes sense on its own. | | |
| 3.3.1 Error Identification | The household-size error names the field and the problem. | | |
| 3.3.2 Labels or Instructions | Help text is available for Household Size, Monthly Income and Consent Given. | | |
| 3.3.3 Error Suggestion | Messages say what to do next, for example "Choose an active program". | | |
| 4.1.3 Status Messages (2.1) | The income warning is announced by the screen reader when it appears, without moving focus. | | |

## Findings

| # | Criterion | What was found | Fix or follow-up |
|---|---|---|---|
| | | | |

## Before real use

This is a self-check by the developer. A production release would need testing by people who use assistive technology, and an audit of any applicant-facing pages.
