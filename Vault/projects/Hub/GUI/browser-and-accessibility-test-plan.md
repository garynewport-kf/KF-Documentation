# Browser, responsive and accessibility test plan

**Status:** Draft for tester review. No results have been recorded.

This plan turns the open P4 items into executable checks. Targets come from the
[traceability and open questions](./traceability-and-open-questions.md): current
desktop Edge and Chrome, and WCAG 2.2 AA. Expected visuals come from the
[P3 visual contract](./p3-visual-contract.md); expected behaviour from the
[page specifications](./pages/README.md).

## Scope and approach

| Item | Decision |
|---|---|
| Subject | Existing Hub Angular GUI (pre-production), then any replacement or the [portability proof](./non-angular-portability-proof.md) |
| Browsers | Latest stable desktop Microsoft Edge and Google Chrome; record exact versions |
| Out of scope | Safari, Firefox, mobile devices (not an approved target) unless product extends it |
| Roles | At least: standard negotiator, Property Manager, CDD Team Member, System Administrator (role-dependent controls are in the field catalogue) |
| Data | Non-production data only; record the environment and build |

## Test matrix

Run each smoke journey on both browsers at each viewport.

| Viewport width | Breakpoint (source) |
|---|---|
| 1920 px and wider | `xl` |
| 1280 px | `lg` (canonical desktop) |
| 960 px | `md` |
| 600 px | `sm` |

Smoke journeys, one per page family in the [status table](./pages/README.md#page-specification-status):

| ID | Journey |
|---|---|
| J1 | Dashboard: load, edit dashboard, add widget, open a widget search; web-enquiry panel apply and close with pending changes |
| J2 | Contact: search, preview, create, edit, business history dates |
| J3 | Company: search, view, edit CDD validity |
| J4 | Property/assets: search, view, edit |
| J5 | Activity: search, create, status change |
| J6 | Requirement: search, create, edit |
| J7 | Tenancy: view, edit renewal terms (weeks and months), termination panel |
| J8 | Offer: add, edit |
| J9 | Instruction: create directly and from Activity, Requirement and Referral; pitch; referral |
| J10 | Marketing lists: create, membership, export |
| J11 | Reports: run and export |
| J12 | Administration/configuration: translation export (xlsx and csv) |
| J13 | Development/building/estate/phase/portfolio: view and edit |
| J14 | Quick create, preferences, no-access and not-found routes |

For each run record: pass/fail, build, browser version, viewport, role, defect ID
and screenshot.

## Browser and responsive checks

| ID | Check | Expected |
|---|---|---|
| B1 | Shell at each viewport | Left rail 240 px expanded / 68 px collapsed; content takes remaining width; page inset 24 px |
| B2 | Narrow widths (960, 600 px) | Columns collapse per the contract; no clipped controls; focus order preserved |
| B3 | Wide tables | Horizontal overflow preserved, not truncated |
| B4 | Modals and side panels | Dashboard dialogs 600 px / 900 px; panel scrolls within viewport |
| B5 | Date controls | Format `dd-mm-yyyy`; min/max enforced; timezone round trip (enter, save, reopen, compare) |
| B6 | Downloads | PDF/XLS/CSV exports download with expected file name and extension in both browsers |
| B7 | Chrome reported issue | Obtain the reported issue details from product, reproduce, and record |
| B8 | Navigation guard | Unsaved edit then navigate/reload: confirmation appears on the routes that protect drafts; list the routes that do not (open question 7) |
| B9 | HTTP failure outcomes | Simulate 400, 401, 403, 404, 405, 408, 500, 503 and compare with [shared UI and feedback](./shared-ui-and-feedback.md) |

## Known behaviours to verify at runtime

These were derived from source and need confirmation in a running build.

| ID | Behaviour | Page |
|---|---|---|
| R1 | Weeks term adds the number of days, not weeks (`this.term ?? 0 * 7`) | [Tenancy](./pages/tenancy.md) |
| R2 | Confirmed save-before-close closes the panel before the save finishes; a failed save loses edits | [Dashboard](./pages/dashboard.md) |
| R3 | Excel translation export works with `format=xlsx` via the default value | [Marketing, reports, administration](./pages/marketing-reports-administration.md) |
| R4 | Activity-linked Instruction create does not show client validation messages | [Instruction](./pages/instruction-pitch-referral.md) |
| R5 | 401 and 405 produce no redirect or message | [Shared UI](./shared-ui-and-feedback.md) |

## WCAG 2.2 AA checks

Use automated scanning (axe or equivalent) per page as a first pass, then the
manual checks below; automated tools do not cover most of these.

| Area | Criteria | Manual check |
|---|---|---|
| Keyboard | 2.1.1, 2.1.2, 2.4.3, 2.4.7, 2.4.11 | Every journey completable without a mouse; no traps in modals, side panels and datepickers; visible, unobscured focus; logical order |
| Names and roles | 1.3.1, 4.1.2 | Controls have accessible names, roles and states; required and invalid states announced |
| Forms | 3.3.1, 3.3.2, 3.3.3, 3.3.7, 3.3.8 | Errors identified in text and associated with fields; labels present; no redundant entry; no cognitive-test authentication |
| Feedback | 4.1.3 | Toasts, spinners and validation summaries announced to a screen reader |
| Contrast | 1.4.3, 1.4.11 | Text 4.5:1 (3:1 large); controls and focus indicators 3:1, including the dark navigation rail and 11 px captions |
| Reflow and zoom | 1.4.4, 1.4.10, 1.4.12 | 200% zoom and 320 px equivalent reflow, with allowance for data tables |
| Targets | 2.5.8 | Interactive targets at least 24 x 24 px, including dense tables and icon buttons |
| Pointer | 2.5.7 | Any drag action (dashboard layout editor) has a non-drag alternative |
| Page structure | 1.3.1, 2.4.2, 2.4.6 | Page titles, heading order and landmarks per route |
| Screen readers | - | One pass per journey with NVDA on Edge and Chrome |

## Exit criteria

- All journeys J1-J14 run on both browsers at all four viewports, or a recorded
  reason why not.
- No open critical or serious defects; every WCAG failure logged with criterion,
  page, severity and owner.
- R1-R5 each confirmed or refuted, and the page specifications updated.
- Results recorded in the [verification register](../Planning%20%26%20Tracking/TASK-COMPLETION-SUMMARY.md#verification-register)
  with evidence, verifier and date.
- Product signs off the page-level P4 status in the page specification table.
