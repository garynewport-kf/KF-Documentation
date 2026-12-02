# API interaction contract

This document records what replacement screens need from the server. The
machine-readable method-level baseline is the local-development
[OpenAPI v1 snapshot](./specification/openapi.v1.json), containing 856 paths
and 953 operations. The snapshot removes its local `host` and `schemes` so
clients use a configured API root; it is not a production-approved API
contract.

## Comparison with the selected target

On 2026-12-02, the user selected the local Swagger UI at
`http://localhost:4200/api/swagger/ui/index#`. Its underlying
`/api/swagger/docs/v1` document was compared with the checked-in snapshot.
Both are Swagger 2.0 with `/api` as the base path. All 856 paths, 953
method/path operations, and 1,586 definitions match structurally, including
their nested contents. After excluding host and schemes, the only other
top-level difference is the snapshot's two added `info` provenance fields.

This compares two descriptions of the local development build; it does not
establish that a production or future target API is approved or equivalent.
Repeat the comparison against that target when its contract is available.

## Request model

The UI constructs requests from:

- route parameters and parent entity identifiers;
- search criteria, filters, sort, paging, selected columns, and map bounds;
- reactive form values and selected lookup records;
- current user and, where applicable, proxy-user context;
- runtime configuration such as the API root and localization settings.

The effective REST shape is generally:

```text
{runtime rootUrl}/api/{resource}/{operation}[/{id}][/{sub-resource}]
```

## Operation families

| Operation | Typical use |
|---|---|
| `GET /{resource}/{id}` | Load a detail or profile |
| `GET /{resource}/{id}/preview` | Load a lightweight preview |
| `GET /{resource}/{id}/editData` | Load edit data and lookup context |
| `POST /{resource}/search` | Execute a paged search |
| `POST /{resource}` | Create a record or command |
| `PUT /{resource}/{id}` | Update a record |
| `DELETE /{resource}/{id}` | Delete or remove a record/association |
| `POST /{resource}/{id}/activities` | Query or create related activities |
| `POST /{resource}/{id}/notes` | Create or query related notes |
| `POST /{resource}/{id}/attachments` | Upload or attach documents |
| `DELETE /{resource}/{id}/attachments/{attachmentId}` | Remove an attachment |
| `POST /{resource}/{id}/stateValidate` | Validate a candidate state transition |
| `PUT /{resource}/{id}/parties` | Update people or party relationships |
| `PUT /{resource}/{id}/addresses` | Update addresses |
| `POST /activities/matches/{id}` | Manage activity/requirement matching |
| `POST /activities/{id}/termsAndConditions` | Manage activity terms |
| `POST /viewings` | Create or update a viewing |
| `PUT /viewingtours` | Update a viewing tour |
| `POST /widgets/{area}` | Load dashboard widget data |
| `POST /widgets/{area}/drilldown` | Load widget drill-down data |
| `GET /attachments` and related operations | List and manage documents |
| `GET /wopi/files/{fileId}` | Online document content interaction |
| `GET /watermarks/{entityId}` | Image/document processing support |

## Service groupings

Replacement screens need equivalent server capabilities for:

- activities, appointments, offers, and requirements;
- contacts, consent, and callback lists;
- companies, businesses, ownership, and property hierarchy;
- properties, buildings, developments, estates, phases, and portfolios;
- tenancies, progression, renewal, termination, paperwork, and Qube;
- attachments, document templates, WOPI, watermarks, and portal visibility;
- emails, text messages, notifications, notes, and external messages;
- dashboards, widgets, saved searches, latest views, and preferences;
- users, departments, configuration, translations, subscriptions, and Dotmailer;
- reports, publication events, Thirdfort, web enquiries, and other
  integrations.

## Response behavior required by the UI

Responses need to communicate more than a record payload:

- typed detail, preview, search-result, and edit-data models;
- paging totals and result rows;
- lookup and enum values;
- validation failures and status-specific required fields;
- authorization failures;
- command success/failure and user-readable messages;
- updated identifiers and refresh requirements;
- attachment upload progress and metadata;
- notification, publication, and integration outcomes where relevant.

## Paging and validation contract

Use the operation-specific request and response schemas from OpenAPI; do not
invent a universal paging or validation envelope. For example,
`POST /contacts/search` (`SearchContacts`) accepts
`ContactsPageableQuery`, including `page`, `size`, sort order, filters, and
selection/search flags. Its `PageableResult<ContactResult>` response contains
`total`, `size`, `page`, and `data`. Other operation-specific response
schemas remain authoritative for their own fields.

Contact creation is a separate flow: `/contact/check` uses
`POST /contacts/searchselect` (`SearchSelect`) for candidate matching;
`/contact/add` uses `POST /contacts/strongmatch` (`SearchStrongMatch`) before
the create command `POST /contacts` (`CreateContact`). The duplicate-check
request is read-only; only the final create operation persists the contact.

Client validation is represented by the page/control schema and is advisory
where the server validates the same rule. State transitions and cross-entity
rules remain server-authoritative. Preserve the operation's validation
response and status code; do not convert validation failures to successful
empty data. The existing GUI's shared HTTP behavior includes 403 no-access,
404 not-found, 408 and 5xx shared errors, 503 reload/offline handling, and
successful responses carrying `X-ErrorMessages` or `X-WarningMessages`.
Legacy 400/401/405 paths have documented migration gaps and are not an
approved replacement policy.

## Authority boundaries

The client owns presentation behavior and immediate form validation. The
server remains authoritative for:

- authorization;
- entity existence and concurrency;
- state-transition validity;
- cross-entity business rules;
- persistence;
- integration outcomes;
- document permissions and visibility.

The replacement must preserve these boundaries even if its client technology
changes.

## Source evidence

The endpoint families are evidenced by the generated services under
`src/app/autogenerated/api/`, with registration in
`src/app/autogenerated/api.module.ts`. The OpenAPI snapshot was retrieved from
the running local API on 2026-12-01; it contains 856 path entries and 953
operations. It excludes environment-specific host/scheme values and includes
request/response definitions for that build.
