# Non-Angular portability proof

## Result

The versioned contract is consumed by a standalone
[vanilla HTML/CSS/JavaScript proof](./prototype/index.html), with no Angular,
Bootstrap, Angular Material, generated client, authentication, or backend
dependency. It demonstrates Dashboard plus the Contact Search, Duplicate Check,
and Create Contact routes, along with Company Search, duplicate check, and
create. The Properties menu also provides Search, pre-create duplicate check,
and Create flows. Contact, Company, and Property response/lookup scenarios are
synthetic fixtures; the proof is not a replacement GUI and does not persist
data.

The proof reads the versioned JSON instance at runtime. It demonstrates the
documented shell, responsive columns, source design tokens, dashboard
role/service-line variants, widget-editor draft/cancel behavior, and contact
search criteria/filter structure with synthetic data/empty/error outcomes. The
Contact flow demonstrates required-field validation, duplicate-search
match/empty/error states, candidate prepopulation, repeatable contact fields,
context-specific validation, duplicate resolution, and simulated create
success/error. The Company flow demonstrates search filters and hierarchy
markers, name-based duplicate-check match/empty/error outcomes, create-form
required fields and role/fund variants, registration-number strong-match
resolution, and simulated create success/error. Property Search supports
synthetic outcomes, filters, list/map preview, paging, and query prepopulation;
the address check and property form cover duplicates, conditional development
fields, and simulated create outcomes. All operations are disconnected;
Dashboard save remains disabled.

## Validation

- The inline prototype script and both contract JSON files parse; route
  catalog, page, and menu references resolve. The sanitized OpenAPI snapshot
  parses with 856 paths and 953 operations; all 14 referenced operation IDs
  resolve. MkDocs copies the prototype and its JSON contract as static files;
  the header launcher targets the generated prototype page, and the prototype
  header links back to the GUI documentation page.
- Browser checks exercised all Dashboard contexts, the task-list toggle, widget
  add/remove/cancel, Contact Search data/empty/error results, duplicate-search
  validation and match/empty/error results, candidate prepopulation, Middle
  East phone/email requirement, normalized phone and email-domain duplicate
  detection, strong-match resolution, and simulated create success/error with
  preserved values and retry. Cancel returned to the prior duplicate-search
  results. Company checks exercised search data/empty/error, duplicate
  validation and match/empty/error, name prepopulation, required category,
  role- and fund-dependent fields, registration strong-match confirmation,
  simulated create success/error, and cancel. Property checks exercised
  SearchProperties data/empty/error, area/type filters, list/map views, paging,
  widen search, address prepopulation, duplicate-check match/empty/error,
  required-field validation, development-dependent fields, duplicate
  resolution, and simulated create failure/retry/success. No `/api` request or
  JavaScript page error was observed. At a 390px viewport, Contact, Company,
  and Property forms fit without horizontal overflow.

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
- Contact search and creation outcomes are fixture-driven, not live API
  responses. Contact addresses and business-history entries are simplified
  text editors because their nested production schemas are not yet fully
  described in the contract.
- Company search, duplicate results, lookup choices, role context, and
  create/strong-match outcomes are explicit synthetic fixtures. Company and
  fund behavior is shown as a test-only mode selector; the product selects
  fund mode through the owning-company route context.
- Property search, address-match results, divisions, property types, country
  options, and create outcomes are explicit synthetic fixtures. The compact
  form demonstrates representative conditional behavior, not every property
  type's complete runtime-defined schema.
- Telephone duplicate detection uses the contract's synthetic `+44` dialing
  code fixture; the complete country-code set is runtime data. Email duplicate
  detection uses a synthetic domain-synonym fixture. Exact phone/email syntax
  rules and production error messages remain control/runtime dependencies.
- Dashboard save, widget data, and realtime notifications are not simulated as
  successful operations.

## Gaps surfaced

- Product must approve the role/service-line outcomes, browser matrix,
  accessibility target, and required empty/error copy.
- The API snapshot is local-development evidence and must be compared with the
  approved target API before implementation.
- Other route-specific field schemas remain in the linked page contracts; this
  proof implements Dashboard, Contact, Company, and representative Property
  Search and Create flows. Property lookups, map/geocoding, full conditional
  property schemas, and API responses remain runtime dependencies and are
  represented only by clearly labeled synthetic fixtures.
- SignalR notification delivery was not validated; intermittent local
  connection failures were observed. See
  [runtime dependencies](./runtime-dependencies.md).

## P4 boundary

This proof validates that the contract can be consumed without Angular. It is
not an approved replacement prototype and has no live business data, so it
does not qualify for P4 rendered comparison. P4 remains blocked until a
replacement prototype and representative role/data/viewport fixtures are
approved.
