# GUI runtime dependencies

The GUI contract must describe data supplied at runtime instead of freezing
user-, environment-, or deployment-specific values into a replacement. The
machine-readable inventory is in
[`specification/ui-contract.v1.json`](./specification/ui-contract.v1.json).
The operation and model definitions are in the sanitized
[OpenAPI v1 snapshot](./specification/openapi.v1.json).
The standalone prototype additionally bundles sql.js 1.17.0 for its local
SQLite database; that mock-data store is browser-only and is not a replacement
for the production API or its authorization model.

| Dependency | Source | Used for | Portability rule |
|---|---|---|---|
| Application settings | `app.json`, loaded by `AppConfigProvider` | API root, environment, feature configuration, upload limits, reporting, maps, search, integrations | Resolve per environment; never copy a local URL or secret into the contract. |
| Current user and authorization context | `GET /users/current` (`GetCurrentUser`) | Roles, department, division, service line, country, defaults, route/menu access | Treat the server as authorization authority; client visibility is not an access boundary. |
| Translations and locale | `/translations/get/{isoCode}`, `/resources/{isoCode}`, `/enums/{isoCode}`, `/current/locale` | Labels, resource names, enum labels, formatting | Keep translation keys and locale resolution separate from domain values. |
| General enum/resource lookups | Enum and page-specific configuration APIs | Select options, filters, field visibility/defaults | Options are API/configuration data unless source marks them as literal choices. |
| Company form context and lookups | Current-user roles, company/category/client-care/investor enums, country and tenant-type lookups | Company search filters, role-dependent add fields, and company/fund mode | Resolve options and role context at runtime; prototype values are synthetic fixtures only. |
| Contact phone duplicate normalization | `CountryService.get()` initializes `FormatTelephoneService` | Canonical phone keys for duplicate detection | Use the runtime country dialling-code set; the prototype's `+44` value is only a fixture. |
| Contact email-domain synonyms | `emailDomainsSynonyms` app setting via `GeneralConfigProvider` | Canonical email-domain keys for duplicate detection | Use configured synonym groups; do not hard-code prototype fixture domains. |
| Markets and sectors | `GET /dashboards/marketsAndSectors` | Commercial dashboard selectors and default selections | Use returned, non-hidden options and user defaults; reset restores those defaults. |
| Task-list categories | `GET /dashboards/taskListCategories/{serviceLineId}` | Task-list filters and categories | Query by current service line; category set is not universal. |
| Dashboard layout | `GET /dashboards`, `PUT /dashboards` | Per-user widget order, layout structure, options | Cancel restores the edit-start snapshot. Save submits the layout but exits edit mode before the response; persistence and failure feedback must be verified. Incompatible contexts use a compatible default. |
| Dashboard content | Widget-specific operations in OpenAPI | Counters, drill-downs, calendar, notifications | Load and report states independently per widget. |
| User preferences | Current-user values and browser local storage | Default dashboard mode, KPI visibility expiry, selected context | Specify storage scope and expiry; do not treat these preferences as authorization. |
| Standalone prototype database | Bundled sql.js 1.17.0 (SQLite WebAssembly) and IndexedDB | Synthetic data, create/update flows, dashboard settings | Keep all data local to the browser; **Reset demo data** restores the seed records. Never store real business data here. |
| Notification events | SignalR notification hub | Unread count and notification-state updates | Realtime delivery is a separate dependency from successful initial page/API loading. |
| Visual assets | Angular `src/assets/images/` | Hub/brand marks and domain navigation icons | Reuse the referenced assets; do not depend on Angular component or asset-loader behavior. |

## Dashboard context variants

The source derives commercial-dashboard status from the conjunction of role
and service line:

- Capital Markets: `CapitalMarketsUser` role **and** `CapitalMarkets` service
  line.
- Commercial Agency: `CommercialAgencyUser` role **and**
  `CommercialAgency` service line.

Commercial users receive the market/sector header; the Commercial Agency
variant also receives a service-line selector. Non-commercial KPI visibility
depends on division; task-list availability depends on service line, and the
default mode comes from the current-user preference. Stored layouts are checked
against the current context before use.

Widget eligibility is a separate rule: required role, allowed service line,
and optional allowed department are evaluated from the current user. The
Fire Safety verification role uses a dedicated widget branch. The client
callback widget is hidden outside Client Services. These are source-derived
rules, not product approval.

## Runtime observation

The live local Dashboard and Contact Search rendered during this review. A
reload and route inspection did not capture failed REST responses. Browser
events did show intermittent SignalR notification-hub connection failures
(`ERR_INCOMPLETE_CHUNKED_ENCODING`, with fallback connection attempts and a
500 response). The dashboard remained rendered; this does not verify realtime
notification delivery. Do not normalize that failure as a successful state.
