# SME and product review questions

**Status:** Draft for issue to reviewers. No answers have been recorded.

These questions come from the open items in
[traceability and open questions](./traceability-and-open-questions.md), the
source findings in the [page specifications](./pages/README.md), and the
[Planning README](../Planning%20%26%20Tracking/README.md). Each asks whether
source-derived behaviour is **approved product behaviour** or a defect to be
corrected in any replacement.

## How to answer

For each question choose one outcome and add a note:

- **Keep**: the documented behaviour is correct and must be preserved.
- **Change**: the behaviour is wrong or undesirable; state the intended behaviour.
- **Unsure/Escalate**: name who can decide.

Suggested reviewers: Product owner (P), Hub SME (S), Front-end SME (F),
Accessibility lead (A), Operations (O).

## A. Behavioural rules

| # | Question | Evidence | Reviewer |
|---|---|---|---|
| A1 | Which client-side defaults and calculations are contractual (for example default salutation, callback frequency, default activity sort, CDD expiry from completion date and risk rating, activity status preference order)? | [P2 field catalogue](./p2-field-catalogue.md) | S, P |
| A2 | Which status transitions (Activity, Requirement, Tenancy, Instruction) must show a hard confirmation step? | [Interaction matrix](./interaction-validation-matrix.md) | P, S |
| A3 | After each command, what must refresh and which events must fire (lists, widgets, counts, previews)? | [API interaction contract](./api-interaction-contract.md) | F, S |
| A4 | Which attachment visibility and document actions are restricted by role? | [User interactions](./user-interactions-and-workflows.md) | S, P |
| A5 | When two users edit the same record, what must happen (last write wins, version conflict message, merge)? Attachments already show a different-versions error. | [Shared UI](./shared-ui-and-feedback.md) | S, F |
| A6 | What should the user see when an asynchronous integration (for example Qube, Thirdfort, email) is pending or fails? | [Process flows](../Architecture%20%26%20Infrastructure/process-flows.md) | S, O |

## B. Source-observed defects: keep or fix

| # | Observation | Question | Reviewer |
|---|---|---|---|
| B1 | Tenancy renewal: for a weeks term, expiry is calculated by adding the term in **days** (a term of 6 adds 6 days). Months behave correctly. See [tenancy](./pages/tenancy.md). | Is weeks-as-days relied upon by anyone? Confirm the intended calculation (term x 7 days, and whether to subtract one day as for months). | S, P |
| B2 | Dashboard web-enquiry panel: confirming "save" on close starts the save and closes the panel immediately; a failed save loses the edits. See [dashboard](./pages/dashboard.md). | Should the panel stay open and show the error when the save fails? | P, F |
| B3 | Translation export sends `format=xlsx`, which does not match the server enum `Xslx`; it works only through the default. See [administration](./pages/marketing-reports-administration.md). | Confirm Excel is the intended default and that the value should be corrected. | S, F |
| B4 | Instruction created from an Activity: client validation messages (for example incomplete vendor/landlord address) are not shown and the failing client is dropped. See [instruction](./pages/instruction-pitch-referral.md). | What must the user see when a client cannot be added? | P, S |
| B5 | 401 and 405 responses produce no redirect or message; the old dashboard-redirect TODOs are disabled. Non-GET 400 responses are handled only by the caller. | What should the user see for session expiry (401), method not allowed (405) and non-GET validation errors (400)? | P, F |
| B6 | Business-history dates accept equal From/To dates and a missing endpoint. | Is a same-day period valid? | S |
| B7 | Instruction metadata: the negotiator department check has an exception that is skipped when the additional-department list is empty. | Is this the intended eligibility rule? | S |

## C. Unsaved work and long-running operations

| # | Question | Reviewer |
|---|---|---|
| C1 | Which routes and panels must protect unsaved changes? Today only selected edit and administration routes do. Please mark each as required, optional or not needed. | P, F |
| C2 | Is draft recovery (restore after a crash or timeout) required for any workflow? | P |
| C3 | Which long-running actions (exports, matching, bulk update, document generation) need progress, cancellation or resumability? Today none are cancellable. | P, F |

## D. Roles, access and authorization

| # | Question | Reviewer |
|---|---|---|
| D1 | Confirm role visibility for navigation and key actions: standard negotiator, Property Manager, Regional Property Manager, CDD Team Member, CDD Flagged Contact Manager, System Administrator, Application Administrator. | S, P |
| D2 | Instruction department/service line become read-only unless System Administrator, no registration reference, or no service line. Is this policy or an implementation artefact? | S |
| D3 | Valuation role handling: valuation is hidden if the user has no valuation role, or if the stored role differs. Is hiding sufficient, or must the server authorize? | S, O |
| D4 | Communal Expense Account status is limited to certain roles for UK residential letting. Confirm the role list. | S |

## E. Experience, layout and assets

| # | Question | Reviewer |
|---|---|---|
| E1 | Which screens, panels and widgets does each role use most? Use this to prioritise parity work. | P |
| E2 | Which layouts, columns, tabs and fields are mandatory versus configurable per user, service line or market? | P, S |
| E3 | What responsive behaviour is required beyond the current mobile menu mode at the `sm` (600 px) and `md` (960 px) breakpoints? | P, F |
| E4 | Which visual assets, branding, icons and report previews must be retained? | P |
| E5 | Empty-state wording varies by screen. Should a single standard be adopted? | P, F |

## F. Browser and accessibility scope

| # | Question | Reviewer |
|---|---|---|
| F1 | Which Edge/Chrome versions and operating systems must be covered within the approved target? | P, F |
| F2 | What is the reported Chrome pre-production issue (steps, version, screenshot)? | F, O |
| F3 | Which assistive technologies and pages are in scope to demonstrate WCAG 2.2 AA (suggested: NVDA on Edge and Chrome)? | A |
| F4 | Is a non-drag alternative required for the dashboard layout editor (WCAG 2.5.7)? | A, P |
| F5 | Who signs off the page-level P4 status? | P |

## G. Operations and production

| # | Question | Reviewer |
|---|---|---|
| G1 | Does deployment replace only the `local`/`dev` environment token with `prd` for queue and topic names? | O |
| G2 | What are the retry, visibility-timeout, dead-letter, poison-message and idempotency policies per transport? | O |
| G3 | Which API and WebJob projects run on which production resources, and which SQL database and schemas are authoritative? | O |
| G4 | What identity, authorization and secret-management model protects the API and jobs? | O, Security |
| G5 | What are the monitoring, alerting, SLA, rollback and incident-response responsibilities? | O |

## Recording answers

Record each answer against its ID with reviewer, date and outcome. Update the
affected page specification and the
[verification register](../Planning%20%26%20Tracking/TASK-COMPLETION-SUMMARY.md#verification-register);
an item is not complete until evidence, verifier and date are recorded.
