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
