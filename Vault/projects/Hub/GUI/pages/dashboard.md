# Dashboard page

Visual evidence: [supplied dashboard screenshot](Screenshots/Screenshot_Dashboard.jpeg)
and the [screenshot evidence index](../screenshot-evidence.md). page

## Route and entry points

- Route: `/dashboard`
- Root route redirects here.
- Main menu opens it directly.
- Authenticated shell startup data is loaded before entry.

## Page regions and navigation

The dashboard is a widget-based work surface rather than a single form. It
contains configurable tiles, counters, lists, calendar content, and drill-down
views. Widgets can navigate to the corresponding domain search or detail page.

The live local dashboard showed a shell toolbar, a KPI section, a task-list
switch, currency control, refresh/edit actions, and independently rendered
widget columns. The widget editor exposes Add widget, Reset to default, Cancel
changes, and Save changes. Each widget can expose options and removal controls.
The editor was inspected without saving; Cancel changes restored the normal
dashboard.

The Add widget dialog in the inspected authenticated session listed
Notifications, Callbacks, Activities, ConneXions, Pitches, Requirements,
Contacts, Calendar, Instructions, Admin - Activities, Marketing, Web Enquiry,
and Fire Safety. This is live evidence for that session, not a universal
allow-list; role and service-line rules determine availability.

## Widget families evidenced in source

- activities;
- administrative activity and tenancy views;
- business generation and business support;
- callbacks and client callbacks;
- CDD;
- commercial agency availability, business generation, capital-market
  activities, deals, market overview, and requirements;
- end of tenancy;
- fire safety;
- instructions;
- leasing deals;
- marketing;
- market overview;
- notifications;
- property management and property visits;
- requirements;
- tenancies and tenancy renewals;
- web enquiries.

## Interactions

- Select a widget counter to open its drill-down.
- Select a drill-down row to navigate to a domain record or list.
- Open calendar entries and saved searches.
- Update task-list items from task widgets.
- Open notifications from the top-bar bell.
- Receive notification-state updates through the notification integration.

## P2 fields, controls, and variants

| Control or region | Type / behavior | Visibility or data dependency |
|---|---|---|
| KPI visibility | Switch controlling the KPI report region | Non-commercial dashboard users in Residential or Commercial divisions; visibility expiry is stored in browser local storage. |
| Task-list mode | Switch between widgets and task list | Non-commercial users in ResidentialSales, ResidentialLettings, or Other service lines. The current-user default-task-list preference selects the initial mode. |
| Currency | Shared toggle | Values are supplied by the currency control/runtime context; the live local view showed GBP. |
| Market and sector | Select controls plus reset command | Visible for Capital Markets and Commercial Agency dashboard contexts; options/defaults come from market-and-sector data. |
| Commercial Agency service line | Select control | CommercialAgencyUser role and CommercialAgency service line only; options are localized enum values. |
| Widget layout | Rows/columns, ordering, widget options | Loaded per user. Save persists; Cancel discards. An incompatible stored layout is replaced with a compatible default. |
| Widget eligibility | Role/service-line/department rules | A widget is available only when its required role, allowed service line, and optional department permit it. Fire Safety verification users use a dedicated widget branch. |
| Client callback widget | Conditional widget | Hidden unless the user belongs to Client Services. |
| Calendar | Day view with previous, today, and next commands | Its event data and loading state are independent of other widgets. |
| Team/My selectors | Radio controls on applicable widgets | Scope depends on widget and current-user permissions. |

Commercial dashboard status requires both a role and a matching service line:
`CapitalMarketsUser` with `CapitalMarkets`, or `CommercialAgencyUser` with
`CommercialAgency`. The market/sector header is shown for either context; the
service-line selector is specific to Commercial Agency. Non-commercial KPI,
task-list, and widget behavior is not inferred from that commercial rule.

## Product review decisions

On 2026-12-02, the user confirmed they can approve these decisions for the
replacement Dashboard:

- Retain the shell, KPI area, task-list mode and widgets with their documented
  conditions.
- Allow users to add, remove, arrange and save eligible widgets.
- Retain the documented role, service-line and department conditions for
  widget and control eligibility.
- Use approved production metrics and drill-downs, not the prototype's local
  synthetic counts.

These are high-level Dashboard decisions, not approval of every widget's
metric definition or a claim that the prototype enforces access. The exact
production metrics, drill-down mappings, runtime configuration and verification
remain to be established.

The complete machine-readable route/page contract, conditions, operation
references, runtime dependencies, and tokens are in
[`specification/ui-contract.v1.json`](../specification/ui-contract.v1.json).
Its schema is
[`specification/ui-contract.schema.json`](../specification/ui-contract.schema.json).

## Loading and refresh

Widget data is loaded independently. A replacement must support individual
busy, empty, error, and refresh states rather than blocking the whole dashboard
on one widget.

During the live review, the Dashboard and Contact Search rendered after reload
without captured REST failures. Browser events did show intermittent
notification SignalR connection failures; real-time delivery is therefore not
verified. See [runtime dependencies](../runtime-dependencies.md).

## Web Enquiry preview: selected reconciliation

The Web Enquiry widget drill-down, notifications and activity leads control
can open this side panel. The following is a source trace of the preview and
its single-enquiry update path, not a live save or an authorization test. The
separate drill-down `updateAll` endpoint is not covered by this table.

| Field or interaction | Client source | Server source and limits |
|---|---|---|
| Status | Options are Unable to Progress, Fading, Actioned, New, Assigned and Referred to Client Services. The selector is active when saving is allowed. Actioned without a linked contact shows a dialog and does not apply the selection. Leaving Unable to Progress clears the reason and status note. | `UpdateWebEnquiryCommandValidator` requires a nonempty contact ID for Actioned. The traced handler resolves the enquiry and applies its version mapping; actual validation-pipeline and conflict responses require runtime verification. |
| Unable-to-progress reason and note | Reason is shown and required for Unable to Progress. The note is shown for reason Other, required when both conditions hold, active when saving is allowed, and has a 255-character schema limit. Changing to a different reason clears the note. | The handler rejects an empty or null note when status is Unable to Progress and reason is Other. The traced command validator does not itself require the reason or enforce the client note length; other server layers and runtime responses are not established. |
| Assignee and department | The assignee selector is active only when saving is allowed and the current status is not Referred to Client Services. Removing the assignee changes status to New; choosing a user sets the displayed department and department ID. Selecting Referred to Client Services sets the displayed department to Client Services and clears the assignee. | The handler routes a referred enquiry to the configured Client Services department and records original-department/negotiator metadata under its specified conditions. Client presentation is not proof of permission to update. |
| Contact | With no linked contact and when saving is allowed, the panel offers check/create contact. A strong-match request informs which hint appears. Quick or full contact creation is opened separately with the enquiry context; its save callback links the contact locally and selects Actioned. Removing the link sets Assigned if an assignee exists, otherwise New. | The update command carries the linked contact ID. If it changes, the handler sends note-synchronization commands; contact creation and update persistence are separate operations and were not exercised here. |
| Call attempts | Checking the increment control when the existing total is at least two opens a confirmation. Confirming selects Unable to Progress with No Contact; declining does not itself uncheck the control in the traced callback. | When the submitted increment flag is true, the handler increments the total and sets the last-call time and current user. Verify the declined-confirmation and persistence behavior in a safe test environment. |
| Bulk update | The checkbox initially reflects whether the preview contains related-enquiry summaries. It remains user selectable. | When enabled, the handler finds enquiries in the current user's department with the same email, excluding the current ID for that branch, or with `ParentId` equal to the current reference ID. It copies status, assignment, contact, reason and note and optionally increments call attempts. The lookup is not limited to the summaries displayed earlier; confirm the affected set before saving. |
| Sensitive lead fields | The panel displays enquiry contact details if provided. | On Unable to Progress, the handler clears first name, last name, full name, email, phone and address on the primary enquiry. In the traced bulk loop it copies changes to related enquiries without calling that clearing method for each one; downstream persistence and related-record behavior need verification. Do not assume that linked contacts, notes or all related enquiries are erased. |
| Display-only fields | Contact name, phone, email, department, call details, creation time, source, type, reference, original assignment, address, postcode, property details and virtual-tour request use view controls; their config hides individual fields when the corresponding value is null. Agent name/email/office are hidden unless the source equals Folio. An empty appointments array is hidden. | Preview data and metadata come from `GET webEnquiry/{id}/preview`. The server formats the phone using configured prefixes, supplies related summaries from the current department, and only marks a linked activity visible after an activity visibility check. Empty strings and deployed configuration may differ from null; inspect runtime behavior. |
| Activity and regional variant | A linked activity is fetched only when the preview says it is visible. Property address/postcode fall back to enquiry values when the activity card lacks them. The template hides enquiry address, postcode, virtual-tour and questionnaire region for the component's AE-department condition; lease-advisory activity omits the activity property-type/bedroom summary block. | Activity visibility does not establish access to every enquiry operation. Regional settings and viewer rendering remain unverified. |
| Notes and audit | A separate note form disables its add control for an empty description or busy state; the notes preview initially requests five, including related notes. An Audit tab loads the business-event list. | `POST webEnquiry/{id}/notes` sets the entity ID and ignores version. The handler conditionally associates the note with the linked contact. Note validation, permission and version effects outside this path remain unverified. |
| Apply and close | Normal Apply runs the form-summary validation and submits the enquiry ID, version, status, reason, note, assignment, contact and checkbox flags. Success reloads widgets/leads and closes the panel; errors use the shared handler. When `hasChangesPending` is set, the close confirmation invokes `apply()` if confirmed, then closes without waiting for that request's result. | The update handler checks the existing assigned department: a normal user must match it; Client Services also permits an unassigned department. The server uses a configured Client Services name, whereas the client compares the literal `Client Services`. Error handling and save-before-close outcomes need runtime verification. |

Source-derived example:

```gherkin
Scenario: Actioning a web enquiry without a contact
  Given an enquiry has no linked contact
  When Actioned is selected in the preview
  Then the client shows the no-linked-contact dialog
  And the update command validator requires a contact ID for Actioned
```

Sources: Angular `web-enquiry/web-enquiry-preview-panel/`,
`common/models/commands/web-enquiry/update-web-enquiry-command.ts` and
`dashboard/drill-downs/web-enquiry/`; server
`WebEnquiryController.cs`, `WebEnquiry/Validators/UpdateWebEnquiryCommandValidator.cs`,
`WebEnquiry/QueryHandlers/WebEnquiryPreviewQueryHandler.cs` and
`WebEnquiry/CommandHandlers/UpdateWebEnquiryCommandHandler.cs`. The checked-in
handler unit tests cover selected empty-note and primary-enquiry clearing
cases; they were not run as part of this documentation trace.

## Portability prototype

The [prototype dashboard](../prototype/index.html) shows browser-local record
counts for Activities, Requirements, Tenancies, ConneXions, Pitches, and
Instructions. Their **View all** actions open unfiltered local searches.
The KPI region also counts synthetic marketing lists. These counts are not
production widget counters. Other widgets are explicitly marked as fixtures or
not implemented; calendar, notification, and production drill-down behavior
remain out of scope.

Edit mode offers a widget chooser, with save, cancel and reset of the local
layout. Tenancies is offered as a source-derived prototype option even though
it was not in the Add widget dialog observed for the inspected session.
Production widget eligibility depends on role and service line; the prototype
does not enforce those rules.

## Source evidence

`src/app/dashboard/view/dashboard-view.component.*`,
`src/app/dashboard/widgets/`, `src/app/dashboard/drill-downs/`, and
`src/app/dashboard/widgets/widgets-helper.service.ts`. Live evidence was
collected from `http://localhost:4200/dashboard`; no layout changes were saved.
