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
| Widget layout | Rows/columns, ordering, widget options | Loaded per user. Save submits the configuration; Cancel restores the edit-start snapshot. An incompatible stored layout is replaced with a compatible default. |
| Widget eligibility | Role/service-line/department rules | A widget is available only when its required role, allowed service line, and optional department permit it. Fire Safety verification users use a dedicated widget branch. |
| Client callback widget | Conditional widget | Hidden unless the user belongs to Client Services. |
| Calendar | Day view with previous, today, and next commands | Its event data and loading state are independent of other widgets. |
| Team/My selectors | Radio controls on applicable widgets | Scope depends on widget and current-user permissions. |

Commercial dashboard status requires both a role and a matching service line:
`CapitalMarketsUser` with `CapitalMarkets`, or `CommercialAgencyUser` with
`CommercialAgency`. The market/sector header is shown for either context; the
service-line selector is specific to Commercial Agency. Non-commercial KPI,
task-list, and widget behavior is not inferred from that commercial rule.

### Widget layout editor

This selected source trace describes editing the widget dashboard, not the
separate task-list category editor. No live layout was changed for this trace.

| Action | Source-derived behavior |
|---|---|
| Enter and cancel | Entering edit mode deep-clones the current edit model, closes side panels and publishes the edit-mode change. Cancel restores that clone, rebuilds grid options and leaves edit mode. |
| Arrange and remove | Each configured column has a single-column grid that accepts widgets, uses a move handle and disables resize. Remove deletes widgets of the selected type from that column, removes the grid item and reconciles placements. |
| Add widget | Before opening the chooser, the current grid placements are copied into the edit model. The chooser displays eligible widgets and marks already-added types; selecting an available type initializes its default options, inserts it at the start of the first row's first column, and closes the chooser. |
| Options | For widgets that allow options, the add-options dialog starts with a copy of the current list. It marks existing options selected and lets the user add unselected options; Apply returns the list, while Cancel closes without returning it. Removing an option from the edit list changes that list; removing the last option triggers removal of the widget from the configuration. |
| Reset and layout | Reset replaces the edit model's configuration with the applicable default and rebuilds grids. In the applicable commercial dashboard variant, the separate layout dialog offers two-column, three-column and mixed structures. Its Save publishes the selected structure, causing the dashboard to replace its configuration with the corresponding default model; preserving the prior widget arrangement is not established by this path. |
| Save | The client reconstructs each column's widgets from the grids and submits the configuration. On a successful response it reloads widgets and rebuilds grid options. The button invokes `toggleEditMode` immediately after starting Save, rather than waiting for its response. The traced subscription has no local error callback; verify failure feedback, the displayed unsaved state and recovery without assuming persistence. |

These are client observations, not proof of server persistence or an
exhaustive widget-options contract. Sources: Angular
`dashboard/view/dashboard-view.component.ts` and `.html`,
`dashboard/components/add-widget-modal/`, `edit-dashboard-layout-modal/`,
`widget-add-options-modal/`, `widget-add-options/`, `widget-edit-list/`,
`dashboard/templates/widget-template/` and `dashboard/helpers/dashboard.helper.ts`.

### Task-list filters and category editor

This is a selected client-source trace, not a live interaction or a complete
contract for every task type. The task-list view is rendered in the
non-commercial dashboard when widget mode is off. Its header offers a time
category toggle, a grouped widget-category selector and a Team/My toggle.

| Control or state | Source-derived behavior |
|---|---|
| Initial and restored filters | The component initially sets the time category to Today. It can restore time category, selected widget category, Team/My, page and page size from search history, so Today is not guaranteed after restoration. Changing a time or widget category closes open panels, returns to the first page and searches again. |
| Available categories | Category data is requested for the current service line. On initial loading, a nonempty saved selection is intersected with the allowed IDs; an empty selection instead selects all allowed IDs. The selector groups the resulting categories under translated parent headings and is inactive if its list is empty. The default option is All Categories when categories exist. |
| Category filtering | Selecting one category sends that ID in the search model; selecting All uses the IDs in the current category list. Changing Team/My sets the page size to 100 and starts a first-page search. The category-load path also sets page size to 100. Page navigation searches the selected page without resetting it first. |
| Columns | The table includes preview/navigation, photograph, reference, category, status, date, callback reason, name, address, latest note and add-note columns. Attendees is included for All Categories and the two draft-viewing categories; negotiator is included for Team. Individual row controls depend on their row flags and category. |
| Feedback | Results show a count and paginator only when at least one row exists. A busy indicator is bound to the request state; an empty-state label is shown when not busy and the results list is empty. The search clears existing rows before the request and resets busy in `finalize`, including on error. How global error handling and this empty state appear together requires verification. |
| Category editor | In task-list mode the dashboard edit button opens a category-selection dialog. It groups allowed categories and toggles each selected ID. If the returned selection is empty, the dialog marks all allowed categories selected. Cancel closes without submitting; Save sends the chosen IDs, then closes and publishes a task-list-changed event only on success. Its busy flag is reset on completion; the traced dialog template does not bind it to the Save button. |

Two client-state questions need isolated verification:

- If all categories are deselected and saved, the success event supplies an
  empty list to the current view, but a subsequent category load treats an
  empty saved selection as all allowed categories. Server handling of an
  empty list and the actual resulting rows are not established here.
- On the category-saved event, the view replaces the IDs used for search with
  the entire saved selection. If the currently displayed single-category
  selection remains allowed, it is retained but the next search still uses
  the entire saved list. If that selection is removed, it is cleared without
  immediately recalculating the table columns. The visible filter, returned
  rows and columns should be checked together rather than assumed consistent.

Sources: Angular `dashboard/view/dashboard-view.component.html`,
`dashboard/dashboard-task-list-view/`,
`dashboard/dashboard-task-list-categories/`,
`dashboard/components/edit-task-list-model/` and
`dashboard/components/dashboard-history/`. No task list or preference was
changed for this trace.

### Task-list row actions

The following describes the client source for selected row actions. No task,
note, viewing or callback was changed, and save outcomes are not established.

| Action or field | Source-derived behavior |
|---|---|
| Preview | The preview button opens an entity-specific preview for Activity, Requirement, Tenancy, Contact, Referral or Viewing; the handler returns without opening one for other entity types. If text is selected, it returns before opening a preview. |
| Row navigation and edit | A row or its linked fields normally navigate to the corresponding entity view; a non-draft viewing instead opens its preview. The edit button is rendered when the row's `isEditAllowed` flag is true; viewing edit opens an appointment modal instead of an entity edit route. A draft viewing's normal row navigation targets its parent, with an Overview/viewings-section context; its preview button still opens the viewing preview. |
| Edit flag | The row model initializes `isEditAllowed` to true. During result mapping the view sets it false for market-appraisal-feedback or pre-appraisal categories with PreAppraisal status when the row date is on or before the configured auto-lock cutoff. This describes the client button, not the outcome of an update. |
| Date editing | A row in the configured Received Accepted Past Review referral category uses the inline date editor; otherwise callback categories use a separate inline callback-date action. Other dates navigate to the record. Both date configs mark the field required. The inline editor supplies the start of the day captured when the component is created as its `greaterThan` input; exact boundary and long-lived-page behavior need verification. |
| Date submission | The inline form validates before emitting a date; Cancel leaves edit mode. Referral date save sends the row ID, category, date and version, then searches the current page on success. Callback date save sends the negotiator ID and version through the relevant Contact, Tenancy, Activity or Requirement service, with callback reason and other reason set to null in the command, and schedules a first-page refresh on success. Whether those nulls clear stored reasons is unverified. |
| Notes and feedback | Latest-note text is displayed up to 250 characters with an ellipsis when longer, and a flag icon is shown when its flag level is truthy. The add button depends on `isAddNoteAllowed`, which this row model initially sets true. Viewing opens a post-viewing comment panel; a market-appraisal-feedback Activity opens its feedback panel; other rows open a notes panel after any required Activity or Requirement preview is loaded. |

The inline date component emits its save event without itself leaving edit
mode or setting its `isSaving` flag. It leaves edit mode when the selected
date input changes or Cancel is used. Whether a successful or failed request
replaces the row, preserves the editor or gives sufficient feedback must be
checked in isolated component tests.

Sources: Angular `dashboard/dashboard-task-list-view/`,
`dashboard/components/date-edit-inline/` and
`common/models/business/dashboard/task-list-dashboard-view-model.ts`.
The checked-in task-list specs include selected preview and date-dispatch
cases; they were not run for this documentation trace.

### Calendar widget: selected display and interaction trace

This is client-source evidence, not a live calendar test. The widget and
appointment preview are not rendered while the dashboard is in widget edit
mode. In normal mode the calendar uses a localized one-day time grid, previous,
Today and next controls, a current-time indicator and a 600-pixel height.
Weekends are enabled; the all-day slot, drag editing and selection are disabled.

| State or action | Source-derived behavior |
|---|---|
| Date and loading | A displayed-date change schedules a request from the emitted start time to one day later. The widget maps returned appointments and filters out Outlook entries marked Free; its own busy indicator resets in `finalize`, including on error. Dashboard widget reload triggers Today and another date change. Exact time-zone, daylight-saving and error presentation need verification. |
| Appointment size | The display model categorizes durations of 1–14 minutes as Small, 15–29 as Medium, 30–45 as Large and 46 or more as ExtraLarge. Zero or negative duration has no matching size. Small has no detailed content; longer variants progressively show title, type and, for ExtraLarge, attendees or Outlook location according to the template conditions. |
| Event appearance | Tentative and No Data use a striped margin; Working Elsewhere uses a dotted margin; Out of Office uses a separate style without the event border. Other types use the default busy styling. |
| Preview and edit | Clicking an Outlook event does not open the Hub appointment preview. Other event clicks open it through panel history. For Medium, Large and ExtraLarge non-Outlook appointments, the edit button is conditional on `canUpdate`; it loads edit data and opens a modal. A truthy modal result emits a date refresh. Small events do not render that edit button in this template. |
| Private display | Tooltips use the localized Private label when `isPrivate` is true. Medium and Large event templates suppress the title for private entries and show Private for private Outlook entries. In the ExtraLarge non-Outlook branch the template renders the title and attendees without checking `isPrivate`. Whether private non-Outlook entries can reach that branch and the rendered result need safe verification; do not assume the tooltip rule also protects event content. |

Two refresh cases need isolated verification. The day component replaces
calendar events when a changed appointments input is **nonempty**, but that
input-change branch does not clear events when the replacement list is empty.
The date-change callback has a separate clearing path, so the resulting UI
depends on the sequence. Also, the widget starts each date request separately
without an observable cancellation or ordering guard in the traced code;
overlapping responses and busy-state timing need testing.

The day-calendar template is suppressed when `navigator.webdriver` is true;
automated-browser evidence must account for that condition. Sources: Angular
`dashboard/widgets/calendar/` and `dashboard/components/day-calendar/`.
The checked-in widget spec checks a one-day request range; it was not run for
this trace.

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
separate drill-down `updateAll` endpoint is covered below.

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
| Apply and close | Normal Apply runs the form-summary validation and submits the enquiry ID, version, status, reason, note, assignment, contact and checkbox flags. Success reloads widgets/leads and closes the panel; errors use the shared handler. When `hasChangesPending` is set, the close confirmation invokes `apply()` if confirmed, then closes without waiting for that request's result. | The update handler checks the existing assigned department: a normal user must match it; Client Services also permits an unassigned department. The server uses a configured Client Services name, whereas the client compares the literal `Client Services`. Error handling and save-before-close outcomes need runtime verification. Source trace of `canCloseFn`: when changes are pending, a confirmation modal asks whether to save; if confirmed, `apply()` is started without being awaited and `closePanel()` runs immediately (clearing the block and publishing a close event). If the save then fails, the shared error handler shows the error but the panel is already closed and the edits are not retained; on success the widget/lead reload and a second close event are published. If the user declines, the panel closes and the edits are discarded. A replacement should either await the save before closing or keep the panel open on failure. |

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

## Web Enquiry drill-down and bulk assignment

This source trace is distinct from the preview's single-enquiry update. No
bulk assignment, endpoint permission test or live data change was performed.

| Area | Source-derived behavior |
|---|---|
| Categories and scope | Counters cover New, In Progress, Fading and Actioned; the server adds Referred to Client Services for users whose department name matches the configured Client Services name. In Progress filters the Assigned status. My filters by assigned user; Team normally filters by current department. Client Services Team includes that department or unassigned departments, restricted to Vendor, Landlord or Referred to Client Services. |
| Results and counts | The common query first excludes blank emails and non-primary enquiries (`ParentId` is non-null), applies scope and status, then takes the newest record per email. Counters and drill-down use this filter; a count therefore represents grouped results for that category, not necessarily every enquiry. The selected category starts from the widget, zero-count category buttons are disabled, and switching category resets the page and sorting. |
| Tree and navigation | The paged result is enriched with related primary leads drawn from records matching emails in the page; the enrichment query is separate from the category/scope filter. Secondary-lead type icons come from records whose parent reference matches. The table supports paging and sorting; a row opens the preview. When the side panel is blocked, the row click requests a close confirmation instead. Related results and visibility should not be assumed to have the same filtering as the top-level rows. |
| Selection | A row with a negotiator shows the name; otherwise it shows a checkbox. At least one checked parent or related row reveals the assignment controls. The bulk checkbox defaults to false. With bulk enabled, changing a row's selection sets the parent and its related rows to the same selection; toggling bulk alone does not run that selection handler. Changing away from New clears current selection and bulk state, but the template does not itself limit checkboxes to New. |
| Assignee and submission | Apply is disabled without an assignee. The client recursively collects checked IDs from the currently loaded tree, sends the assignee ID and department ID, `version: 0` and the bulk flag to `PUT webEnquiry/updateAll`. A reload replaces the loaded tree, so cross-page selection retention is not established. Manual Cancel clears the assignee; the post-request reset clears selections and bulk state but does not clear the assignee. |
| Update outcome | On success the client starts a drill-down reload. On both success and error it resets assignment selections and refreshes counters in `finalize`; errors are displayed by the shared handler. The API returns an OK response after the mediator call, not the handler's returned collection of affected IDs. Partial failure, refresh ordering and actual persistence remain unverified. |
| Department check | For non-Client Services users, the handler rejects when any retrieved requested enquiry has a different assigned department. For Client Services its predicate uses `assignedDepartment != currentDepartment OR assignedDepartment != null`; because the current department is a non-nullable GUID, every retrieved enquiry satisfies one side. Thus the checked-in handler rejects a nonempty retrieved set for Client Services, unlike the preview's single-update condition. Global filters and deployed behavior have not been tested. |
| Related expansion | With bulk enabled, the handler appends same-email or parent-reference matches from the current user's department, excluding IDs already in the request. It does this per requested ID without a distinct operation across appended results. Overlapping matches can therefore put the same ID into the list more than once; the later `ToDictionary` may fail before repository save. Assignment events are invoked in the loop before that dictionary is built, so event/transaction effects also need verification. |
| Side effects and audit | For every item in the resulting list the handler sets assignee and department and increments call attempts, last-call time and last-called-by **regardless of the bulk flag**; it publishes an assignment event when the assignee differs. Old audit states are collected before related records are appended, and the audit loop iterates those old states, so appended-only records are not included in that explicit audit loop. |
| Original assignment metadata | The handler compares `message.AssignedDepartmentId` with itself before recording an original department, so that branch cannot be true. If the assigned user resolves, it adds original-negotiator metadata using that resolved user's name. Verify intended semantics and downstream behavior; do not treat these observations as a live outcome. |

```gherkin
Scenario: Client Services submits a nonempty retrieved bulk-assignment set
  Given the checked-in bulk handler identifies the user as Client Services
  And at least one requested enquiry is retrieved
  When the handler applies its department predicate
  Then it rejects the update before processing the enquiries
```

Sources: Angular `dashboard/drill-downs/web-enquiry/` and
`common/models/business/web-enquiry/web-enquiry-drill-down-view-model.ts`;
server `WebEnquiry/Queries/WebEnquiryFilterConfiguration.cs`,
`WebEnquiry/QueryHandlers/WebEnquiryDrillDownFilterQueryBuilder.cs`,
`WebEnquiry/QueryHandlers/WebEnquiryDrillDownQueryHandler.cs`,
`WebEnquiry/QueryHandlers/WebEnquiryWidgetQueryHandler.cs`,
`WebEnquiry/CommandHandlers/UpdateAllWebEnquiryCommandHandler.cs` and
`WebEnquiryController.cs`. Existing handler unit tests cover selected
department rejection and audit behavior; they were not run for this trace.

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
