# Non-Angular portability proof

## Result

The versioned contract is consumed by a standalone
[vanilla HTML/CSS/JavaScript proof](./prototype/index.html), with no Angular,
Bootstrap, Angular Material, generated client, authentication, or backend
dependency. It demonstrates Dashboard plus the Contact Search, Duplicate Check,
and Create Contact routes, along with Company Search, duplicate check, and
create. The Properties menu also provides Search, pre-create duplicate check,
and Create flows. The Activities menu provides Search and a representative
Create/Edit form. Contact, Company, Property, and Activity response/lookup
scenarios are synthetic fixtures; the proof is not a replacement GUI and does
not persist real business data. Synthetic contacts, companies, properties,
activities, tasks, and widget summaries are stored in SQLite running in the
browser. Create/update operations and dashboard layout changes persist locally
in IndexedDB-backed storage and can be restored with **Reset demo data**.

The proof reads the versioned JSON instance at runtime. It demonstrates the
documented shell, responsive columns, source design tokens, dashboard
role/service-line variants, widget-editor draft/cancel behavior, and contact
search criteria/filter structure with synthetic data/empty/error outcomes. The
Contact flow demonstrates required-field validation, duplicate-search
match/empty/error states, candidate prepopulation, repeatable contact fields,
context-specific validation, duplicate resolution, local SQLite create/update,
and simulated create-error handling. The Company flow demonstrates search
filters and hierarchy markers, name-based duplicate-check match/empty/error outcomes, create-form
required fields and role/fund variants, registration-number strong-match
resolution, local SQLite create/update, and simulated create-error handling.
Property Search supports filters, list/map preview, paging, query
prepopulation, and SQL-backed create/update. Contact and Company forms also
create and update local SQL records. Search and duplicate checks query the
seeded mock records. Activity Search supports text and status filters; the
compact Activity form creates and edits local rows linked to synthetic assets.
Its ActivityType and ActivityStatus options are a source-grounded subset;
service-line choices and status eligibility remain synthetic, context-dependent
fixtures. Dashboard KPIs, tasks, widget summaries, preferences, and editable
layout use local data. External services and authenticated APIs remain
disconnected.

## Validation

- The inline prototype script and both contract JSON files parse; route
  catalog, page, and menu references resolve. The sanitized OpenAPI snapshot
  parses with 856 paths and 953 operations; all 16 referenced operation IDs
  resolve. MkDocs copies the prototype, SQLite WebAssembly runtime, and its
  JSON contract as static files;
  the header launcher targets the generated prototype page, and the prototype
  header links back to the GUI documentation page.
- Browser checks exercised all Dashboard contexts, the task-list toggle, widget
  add/remove/cancel, Contact Search data/empty/error results, duplicate-search
  validation and match/empty/error results, candidate prepopulation, Middle
  East phone/email requirement, normalized phone and email-domain duplicate
  detection, strong-match resolution, local SQLite create/update, and simulated
  create-error handling with preserved values and retry. Cancel returned to
  the prior duplicate-search results. Company checks exercised search
  data/empty/error, duplicate
  validation and match/empty/error, name prepopulation, required category,
  role- and fund-dependent fields, registration strong-match confirmation,
  local SQLite create/update, simulated create-error handling, and cancel.
  Property checks exercised
  SearchProperties data/empty/error, area/type filters, list/map views, paging,
  widen search, address prepopulation, duplicate-check match/empty/error,
  required-field validation, development-dependent fields, duplicate
  resolution, local SQLite create/update, and simulated create failure/retry.
  Activity checks exercised local SearchActivities data/empty/error results,
  text and status filters, create and edit saves, browser persistence, and
  reset to seeded rows.
  No `/api` request or
  JavaScript page error was observed. At a 390px viewport, Contact, Company,
  and Property forms fit without horizontal overflow; the representative
  Activity form was also checked at this viewport.
- Browser checks confirmed that contact, company, property, activity, and dashboard
  changes remain available after reload. Create confirmations showed the
  correct created state, and their edit actions restored the saved form data.
  Reset restored the seeded row counts and default dashboard settings.

## Assumptions recorded

- The user identity, authorization, market/sector options, translations,
  dashboard layout, report URL, and business data must be provided at runtime.
- The role selector in the proof is a test-only scenario control, not a Hub
  product control or an identity source.
- The example widget arrangement is a fixture; the observed Add widget choices
  are session evidence, not a universal list.
- The proof uses the contract's design tokens and static readable labels
  because it does not load runtime translations.
- Contact Search uses a synthetic result row; opening it does not call
  `GetContact`.
- Contact search, duplicate checks, and successful create/update operations
  use local SQLite; simulated errors, strong-match outcomes, and runtime
  lookup options remain fixtures. Contact addresses and business-history entries are simplified
  text editors because their nested production schemas are not yet fully
  described in the contract.
- Company search and duplicate matching use local SQLite; lookup choices,
  role context, strong-match outcomes, and simulated errors are synthetic
  fixtures. Company
  and fund behavior is shown as a test-only mode selector; the product selects
  fund mode through the owning-company route context.
- Property search, address duplicate checks, and successful create/update
  operations use local SQLite. Divisions, property types, country options, and
  simulated errors are fixtures. The compact form demonstrates representative
  conditional behavior, not every property type's complete runtime-defined
  schema.
- Activity Search and create/update use local SQLite and do not call production
  endpoints. Activity type and status options are small source-grounded
  subsets; service-line values, status eligibility, full contextual fields,
  validation, and transition rules remain production/runtime dependencies.
- Telephone duplicate detection uses the contract's synthetic `+44` dialing
  code fixture; the complete country-code set is runtime data. Email duplicate
  detection uses a synthetic domain-synonym fixture. Exact phone/email syntax
  rules and production error messages remain control/runtime dependencies.
- Dashboard settings and widget summaries use local SQLite data; realtime
  notification delivery is not simulated.

## Gaps surfaced

- Product must approve the role/service-line outcomes, browser matrix,
  accessibility target, and required empty/error copy.
- The API snapshot is local-development evidence and must be compared with the
  approved target API before implementation.
- Other route-specific field schemas remain in the linked page contracts; this
  proof implements Dashboard, Contact, Company, Property, and representative
  Activity Search and Create flows. Property lookups, map/geocoding, full
  conditional property/activity schemas, and API responses remain runtime
  dependencies and are represented only by clearly labeled synthetic fixtures.
- SignalR notification delivery was not validated; intermittent local
  connection failures were observed. See
  [runtime dependencies](./runtime-dependencies.md).

## P4 boundary

This proof validates that the contract can be consumed without Angular. It is
not an approved replacement prototype and has no live business data, so it
does not qualify for P4 rendered comparison. P4 remains blocked until a
replacement prototype and representative role/data/viewport fixtures are
approved.
