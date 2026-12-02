# Non-Angular portability proof

## Result

The versioned contract is consumed by a standalone
[vanilla HTML/CSS/JavaScript proof](./prototype/index.html), with no Angular,
Bootstrap, Angular Material, generated client, authentication, or backend
dependency. It demonstrates Dashboard plus the Contact Search, Duplicate Check,
and Create Contact routes, along with Company Search, duplicate check, and
create. The Properties menu also provides Search, pre-create duplicate check,
and Create flows. The Activities menu provides Search and a representative
Create/Edit form. The Requirements menu offers Search, saved searches,
representative Create/Edit, and a local status summary. The Tenancies menu
offers Search, saved searches, and a local summary, with a prototype-only
create action and simplified view/edit screens. The ConneXions, Pitches, and Instructions menus offer
Search and Create with simplified view/edit. Marketing Lists adds Search,
Create, view/edit, local contact membership, and a non-destructive merge
simulation. Reports offers synthetic count previews and CSV downloads. Response and lookup scenarios
are synthetic fixtures; the proof is not a replacement GUI and does
not persist real business data. Synthetic contacts, companies, properties,
activities, requirements, tenancies, ConneXions, pitches, instructions, marketing lists and memberships, saved search criteria, tasks, and widget summaries are stored in SQLite running in the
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
fixtures. Dashboard KPIs, tasks, preferences, and editable layout use local
data. Activity, Requirement, Tenancy, ConneXion, Pitch, and Instruction widgets
display current local row counts and open unfiltered searches. Marketing lists
are included in local KPI counts. Other widget content is explicitly marked
as fixture-only or not implemented. These summaries are not production
widget counters, and the widget chooser does not enforce production roles.
External services and authenticated APIs remain disconnected.

Requirement Search filters synthetic local records by text, type, and status;
criteria can be named, saved, reopened, and deleted locally. The compact
create/edit form saves local rows. Reports is an illustrative status count,
not the production reporting interface. Reset removes saved searches and
restores the synthetic requirements.

Tenancy Search filters synthetic local rows by text and illustrative demo phase;
criteria can be saved, reopened, and deleted locally. A prototype-only search
action creates a row, and results open a simplified detail and edit screen.
Reports counts rows by demo phase rather than providing production reports.
Demo phases are not production statuses, and the form does not implement
progression, renewal, termination, compliance, or integrations.

ConneXion Search filters synthetic local referral records by text and
illustrative type. Create, view, and edit persist local text fixtures. No
status transitions, referral actions, reward calculations, linked entities,
CDD, authorization, or production referral validation are implemented.

Pitch Search filters synthetic local rows by text and result. The compact form
and view use synthetic company and service-line text, dates, result, and
overview. Result codes are source-derived fixtures rather than runtime IDs;
fee lookups, conditional fields, linked instructions, and Save and Create
Instruction are not implemented.

Instruction Search filters local synthetic rows by text, type, and status.
The compact create/edit and view screens use unlinked text for clients,
billing clients, negotiators, and service lines. Type and status codes are
source-derived fixtures rather than runtime IDs; editing the status does not
implement production transitions, CDD, billing, registration, or integrations.

Marketing List Search filters local lists by synthetic name, owner or
department; the compact form creates and edits local headers. The detail screen
adds or removes existing local synthetic contacts. Merge selects at least two
source lists and saves a new list with deduplicated contacts, leaving sources
unchanged. This is a prototype rule, not a verified production merge rule.
The production menu restricts merge to Marketeers; the prototype has no
authentication or authorization. Consent, subscriptions, locking, uploads and
production exports are not implemented.

The Reports menu offers local counts by entity, requirement status, tenancy
phase, pitch result or instruction status, plus a synthetic CSV download.
Neither the counts nor the CSV reproduce production report metadata, criteria,
rendering or downloads.

### Declarative forms

The Activity, Requirement, Tenancy, ConneXion, Pitch, Instruction, and Marketing List search and create/edit forms are contract-driven.
Their `prototypeForm` definitions contain a JSON Schema for the form data and
a separate layout with fields, option-source names, and named actions. A
shared renderer builds the controls and buttons and validates on submission;
the application supplies explicitly named handlers and local lookup data.
The renderer supports object schemas with string properties and the
`required`, `minLength`, `maxLength`, `pattern`, and `enum` keywords. It is
not a general JSON Schema validator and rejects unsupported schema keywords.
Browser input constraints also apply. The schema describes synthetic form
values, not the production command or its complete business validation.

Their results, confirmation, and workflow logic still have dedicated
code, as do the other pages. Consequently this is a partial implementation,
not yet a fully declarative prototype. The outer
[`ui-contract.schema.json`](./specification/ui-contract.schema.json) describes
the contract structure; it is not loaded by the prototype at runtime.

## Validation

- The inline prototype script and both contract JSON files parse; route
  catalog, page, and menu references resolve. The sanitized OpenAPI snapshot
  parses with 856 paths and 953 operations; referenced operations resolve by
  path, method and ID. MkDocs copies the prototype, SQLite WebAssembly runtime, and its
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
  Tenancy checks exercised menu entries, local text/phase search and empty
  results, date validation, create/view/edit, reload persistence, saved search
  save/open/delete, local report counts, reset, and a 390px viewport. The
  database test covers upgrading a version-3 snapshot with existing edits and
  saved requirements criteria, and tenancy write, filter, and reset behavior:
  `node --test Vault\projects\Hub\GUI\tests\prototype-database.test.cjs`.
  ConneXion browser checks exercised search, type filtering, empty results,
  required fields, create/view/edit, reload persistence, and a 390px viewport.
  The database test also covers upgrading a version-4 snapshot with tenancy
  edits and saved searches, plus ConneXion writes, filtering, and reset.
  Marketing List checks exercised menu entries, local search, merge selection
  validation, creation of a deduplicated local list, contact addition and
  removal, required-field validation, editing, and reload persistence. Database tests cover migration from version 7 with
  existing edits and saved searches, source preservation, membership and reset,
  and local report queries. Report preview and generated CSV content were
  checked in the browser; the browser test environment did not expose a
  download event, so actual file delivery was not verified.
  Pitch browser checks exercised search, result filtering, empty results,
  required fields, invalid and out-of-order dates, create/view/edit, reload
  persistence, and a 390px viewport. Database tests cover upgrading a version-5
  snapshot with existing edits and saved searches, plus pitch writes, filtering,
  and reset.
  Instruction browser checks exercised search, type/status filtering, empty
  results, required fields, create/view/edit, reload persistence, and a 390px
  viewport. Database tests cover upgrading a version-6 snapshot with existing
  edits and saved searches, plus instruction writes, filtering, and reset.
  The declarative Activity forms were also checked for contract-driven labels,
  actions and length constraints, invalid names and enum values, and visible
  rejection of unsupported schema keywords and invalid patterns. The data
  schemas and outer contract were validated as JSON Schema draft 2020-12.
  No `/api` request or
  JavaScript page error was observed. At a 390px viewport, Contact, Company,
  and Property forms fit without horizontal overflow; the representative
  Activity form was also checked at this viewport.
- Browser checks confirmed that contact, company, property, activity, and dashboard
  changes remain available after reload. Create confirmations showed the
  correct created state, and their edit actions restored the saved form data.
  Reset restored the seeded row counts and default dashboard settings.
- Dashboard browser checks exercised widget selection, saving and reloading the
  layout, cancel, all six local-count search links, clearing prior filters, a
  count changing after creating an instruction, and a 390px viewport.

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
- Requirement Search, saved criteria, create/update, and the status summary
  use local SQLite only. Form fields, requiredness, applicants and type/status
  choices are illustrative; production options and validation vary by context,
  including CDD and status transitions. The summary neither calls nor
  reproduces production reports.
- Tenancy Search, saved criteria, view, create/update, and demo phase summary
  use local SQLite only. Parties and properties are text fixtures, not linked
  business entities; requiredness, dates, amounts, and phases are illustrative.
  No production tenancy status, lease, compliance, progression, renewal,
  termination, or reporting behavior is claimed.
- ConneXion Search and create/update use local SQLite only. Contact, referrer,
  recipient, and requirement are unlinked synthetic text; the type identifiers
  and form requiredness are prototype fixtures. Production action, status,
  source, reward, role, and CDD behavior remains unimplemented.
- Pitch Search and create/update use local SQLite. Company, service line, and
  overview are unlinked synthetic text; the form does not implement production
  lookups, confidentiality, fee/result conditions, or instruction creation.
- Instruction Search and create/update use local SQLite only. Client, billing
  client, negotiator, and service line are unlinked text fixtures. Production
  conditional validation, transitions, billing, registration, CDD, links and
  integrations remain unimplemented.
- Marketing List membership and merge are illustrative local operations, not
  production contact, consent, subscription or authorization behavior.
  Synthetic report counts and CSV do not invoke the reporting service.
- Telephone duplicate detection uses the contract's synthetic `+44` dialing
  code fixture; the complete country-code set is runtime data. Email duplicate
  detection uses a synthetic domain-synonym fixture. Exact phone/email syntax
  rules and production error messages remain control/runtime dependencies.
- Dashboard settings and widget summaries use local SQLite data; realtime
  notification delivery is not simulated.

## Gaps surfaced

- Product must review role/service-line outcomes and required empty/error copy
  page by page. Current desktop Edge and Chrome and WCAG 2.2 AA are approved
  targets; detailed coverage and conformance testing remain open.
- The snapshot matches the user-selected local Swagger definition; it remains
  local-development evidence and must be compared with the production or
  future target API when that contract is available. See the
  [API comparison](./api-interaction-contract.md#comparison-with-the-selected-target).
- Other route-specific field schemas remain in the linked page contracts; this
  proof implements Dashboard, Contact, Company, Property, and representative
  Activity, Requirement, Tenancy, ConneXion, Pitch, Instruction and Marketing List flows, plus local report summaries. Property lookups, map/geocoding, full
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
