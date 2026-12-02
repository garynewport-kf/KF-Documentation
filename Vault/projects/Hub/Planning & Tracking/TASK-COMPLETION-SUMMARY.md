# Hub documentation completed-deliverable register

This file records what has been delivered. It is not the active backlog; see [README.md](./README.md) and [NEXT-STEPS.md](./NEXT-STEPS.md).

## Completed deliverables

| Area | Delivered | Location |
|---|---|---|
| Architecture | System context, runtime inventory, hosting evidence, stores, transports, and integration boundaries | [architecture-blueprint.md](../Architecture%20%26%20Infrastructure/architecture-blueprint.md), [source-inventory.md](../Architecture%20%26%20Infrastructure/source-inventory.md) |
| Handler inventory | 27 WebJob modules and 60+ handler classes with triggers, message types, and responsibilities | [message-transport-inventory.md](../Architecture%20%26%20Infrastructure/message-transport-inventory.md) |
| Process flows | 16 Mermaid diagrams covering asynchronous processing, Thirdfort, notifications, CDD, consent, documents, tenancy, brochures, integration results, email, contact address/property-association changes, user reassignment, representative search projection, and selected handler failure paths | [process-flows.md](../Architecture%20%26%20Infrastructure/process-flows.md) |
| Integration rules | 41 Gherkin scenarios covering integrations, consent, notifications, CDD, tenancy, brochures, and result handlers | [business-rules.md](../Architecture%20%26%20Infrastructure/business-rules.md) |
| Core domain | Contact, Property, Activity, Requirement, Tenancy, Offer, relationships, and business processes | [CORE-DOMAIN.md](../Core%20Business%20Domain/CORE-DOMAIN.md) |
| API workflows | Six end-to-end workflows with API sequences, preconditions, and state changes | [API-WORKFLOWS.md](../Core%20Business%20Domain/API-WORKFLOWS.md) |
| State and validation | Handler-derived Activity and Requirement status rules, other documented entity state material, and 23 remaining state-machine/validation scenarios | [STATE-MACHINES-VALIDATORS.md](../Core%20Business%20Domain/STATE-MACHINES-VALIDATORS.md) |
| Angular GUI baseline | Application structure, routes, entities, processes, validations, screen layouts, generated services, API call patterns, and embedded business-rule classification | [angular-gui-analysis.md](../Architecture%20%26%20Infrastructure/angular-gui-analysis.md) |
| GUI parity P0-P3 | Route inventory, page contracts, source-derived field/validation catalogue, visual/layout contract, responsive rules, feedback states, and supplied screenshot evidence | [GUI parity specification](../GUI/PARITY-SPECIFICATION.md), [P2 field catalogue](../GUI/p2-field-catalogue.md), [P3 visual contract](../GUI/p3-visual-contract.md) |
| Framework-neutral GUI contract draft | Versioned schema and instance, route index, Dashboard/contact/company/property representatives, sanitized OpenAPI snapshot, runtime dependencies, concrete design tokens/assets, and vanilla portability proof with browser-local SQLite mock data | [GUI v1 contract](../GUI/specification/ui-contract.v1.json), [runtime dependencies](../GUI/runtime-dependencies.md), [portability proof](../GUI/non-angular-portability-proof.md) |
| Configuration baseline | Checked-in local/development queue, topic, and subscription values | [message-transport-inventory.md](../Architecture%20%26%20Infrastructure/message-transport-inventory.md) |

## Current totals

- 27 WebJob modules
- 60+ handler classes
- 16 Mermaid process-flow diagrams
- 41 integration-rule Gherkin scenarios
- 23 remaining state-machine/validation Gherkin scenarios
- 64 Gherkin scenarios overall

## Not included in the completed count

The following remain open and must not be presented as complete:

- Production configuration overrides and transport policies
- SME approval
- Page-level product approval of the source-derived GUI contract; detailed browser coverage and accessibility conformance
- Monitoring, security, SLA, deployment, and operations handoff
- Additional handler-level error, retry, reconciliation, and idempotency coverage
- Actual Qube queue-message timestamp round-trip and production recovery verification
- Other entity indexing paths and production search consistency, reconciliation, and recovery guarantees
- Product/SME review of the newly documented Activity and Requirement status rules
- Replacement GUI implementation and P4 rendered comparison (the vanilla portability specimen is not a replacement prototype)

## Verification register

Use this register for items that require confirmation after documentation has
been written. An item is only complete when the status is `Verified` and the
evidence or source of confirmation is recorded.

| Verification item | Status | Evidence / source | Verified by | Date |
|---|---|---|---|---|
| Dev/local queue names match checked-in configuration | Verified | `Web.config` and `App.config` inventory | Documentation review | 2026-11-17 |
| Dev/local Service Bus topics and subscriptions match checked-in configuration | Verified | `Web.config` and `App.config` inventory | Documentation review | 2026-11-17 |
| Production changes only the `local`/`dev` environment token to `prd` | Pending | Deployment parameters or environment settings required | — | — |
| Production transport retry, timeout, dead-letter, poison-message, and idempotency policies | Pending | Operations configuration or runbook required | — | — |
| Core domain, API workflows, state machines, and business rules reviewed by SME | Pending | SME review notes or approval | — | — |
| Angular GUI screens, layouts, validations, and API call map reviewed by front-end SME | Pending | HTML/SCSS review, API specification comparison, or approval notes | — | — |
| Embedded Angular business rules classified against server/API behaviour | Verified | Source scan recorded in `angular-gui-analysis.md`; server-backed transition validation identified | Documentation review | 2026-11-17 |
| GUI parity P0-P3 source-derived documentation baseline | Verified | Route, page-contract, field-family catalogue, P3 visual-contract and screenshot-evidence documents exist. This historical check did not establish complete field-by-field P2 conditions; that remains pending below | Documentation review | 2026-11-18 |
| Activity and Requirement status behavior documented from handlers | Verified | Activity/Requirement configuration, validation, update, offer-state, and completion handlers and associated unit tests; unsupported generic transition matrices removed | Documentation review | 2026-12-01 |
| Contact address/property-association and user reassignment flows documented | Verified | Contact address update/removal handlers and tests; user reassignment API, queue message, WebJob worker, and integration event source | Documentation review | 2026-12-01 |
| Representative search projection flow documented from source | Verified | Contact handlers, queue aggregation and publishing, Elasticsearch WebJob and Contact feed, SQL view, search descriptors, tenancy refresh and aggregation tests reviewed; no live or production verification implied | Source documentation review | 2026-12-02 |
| Selected Email, Qube Contact and Thirdfort failure and recovery paths documented | Verified | Handler, queue wrapper, host, service and relevant unit-test source reviewed; getter-only timestamp tested with an equivalent local Newtonsoft.Json 13.0.3 probe, not the actual message or queue | Source documentation review and local probe | 2026-12-02 |
| Qube original request timestamp preserved through actual queue round trip | Pending | Test the real serialized message and deployed queue/worker; probe suggests a risk | — | — |
| Production search consistency, reconciliation and recovery | Pending | Operations configuration, monitoring and recovery procedures, and production validation required | — | — |
| Versioned GUI contract and schema structure, original baseline | Verified | At the time of this check, JSON parse and required-field checks passed; 26 route references resolved; the OpenAPI snapshot had 856 paths and 953 operations; 16 unique operation IDs and page-operation method/path references matched. This is historical evidence, not a count of the current contract | Local contract validation | 2026-12-01 |
| Current GUI contract navigation and operation references | Verified | Current JSON parses with 55 catalog routes and 35 page contracts; all 26 navigation page references and page routes resolve, and all 41 page-operation references match the local OpenAPI snapshot by method, path and operation ID. This check did not revalidate the JSON Schema | Local contract reference validation | 2026-12-02 |
| Contact Search/Create client validation and error handling | Verified | Shared text control omits an unset pattern; all three focused text-control regression tests pass; Angular development build and targeted lint pass. The selected Contact Search/Create specs remain blocked by the test runner reporting `ts-auto-mock is not configured correctly` (28 of 31 tests failed) | Angular build, focused test, lint, and local browser | 2026-12-01 |
| Contact Search/Create live UI flow | Verified | Rebuilt only the Angular container; synthetic duplicate-check query displayed the no-match/Create path, `/contact/add` loaded, and the first-name control had no `pattern` attribute. Save was not submitted | Local browser observation | 2026-12-01 |
| Contact Search/Create API response and persistence | Pending | Local synthetic Contact Search, duplicate search and strong-match requests returned HTTP 200. Create returned HTTP 500, but one synthetic contact (`7336f6f6-6cee-f111-af63-ac3dcbe7aedb`) persisted in local SQL and was retrievable via the API with HTTP 200. Do not retry the create blindly. The local queue is configured for development storage, but no queue emulator was listening on port 10001; post-save queue publishing is a plausible failure point, not yet confirmed by an exception trace. Successful create response and downstream indexing remain unverified | Local browser, SQL and source inspection | 2026-12-02 |
| Local OpenAPI snapshot captured and environment host removed | Verified | Swagger v2.0 snapshot; 856 paths, 953 operations; SHA-256 `90c5a6fbddf3fb04c1bce613157929c1e537a5e98bb49ac7a13120d394b3779a` | Local API extraction | 2026-12-01 |
| Local snapshot compared with user-selected Swagger | Verified | All 856 paths, 953 method/path operations and 1,586 definitions structurally match the selected local Swagger definition; only snapshot provenance metadata differs after excluding host and schemes. See [comparison](../GUI/api-interaction-contract.md#comparison-with-the-selected-target). Production or future target equivalence is not established | Local contract comparison | 2026-12-02 |
| Complete conditional GUI field contract | Pending | Selected form conditions and client/server checks are traced in the [P2 catalogue](../GUI/p2-field-catalogue.md#selected-clientserver-validation-reconciliation), including partial Reports, Administration and Configuration alongside earlier page traces. Remaining pages, child controls, runtime variants and server validation are not comprehensively reconciled | — | — |
| Tenancy lease, break and review source trace | Verified | [Selected reconciliation](../GUI/pages/tenancy.md#selected-lease-rent-break-and-review-reconciliation) compares Angular controls and generation with metadata, validators and relationship mappers. It does not establish live persistence, all authorization paths, or comprehensive Tenancy coverage | Source documentation review | 2026-12-02 |
| Instruction form and referral action source traces | Verified | [Instruction](../GUI/pages/instruction-pitch-referral.md#selected-instruction-form-and-server-reconciliation) and [referral actions](../GUI/pages/instruction-pitch-referral.md#selected-referral-action-reconciliation) compare selected client conditions with server metadata, validators and handlers. Live saves and remaining fields are not verified | Source documentation review | 2026-12-02 |
| Referral action and section permissions matrix source trace | Verified | [Matrix](../GUI/pages/instruction-pitch-referral.md#referral-source-permissions-matrix) records configured status/type/condition actions and status/condition section grants, condition union and the auto-accept exception. Automated comparison checked all 57 action and 41 section source entries against the tables. Other endpoints and live authorization are not established | Source documentation review and local comparison | 2026-12-02 |
| Live referral role and authorization behavior | Pending | Authorized test identities, representative disposable referrals and permission to exercise state-changing actions are needed. Check overlapping conditions, section visibility, action availability and server rejection separately; no live role or transition test was performed | — | — |
| Reports and selected administration source trace | Verified | [Reports](../GUI/pages/marketing-reports-administration.md#report-selection-and-visibility-reconciliation), [administration controls](../GUI/pages/marketing-reports-administration.md#administration-tabs-and-selected-nested-controls) and [translation](../GUI/pages/marketing-reports-administration.md#translation-importexport-reconciliation) document selected client/server rules. No live report, configuration save or import was performed | Source documentation review | 2026-12-02 |
| Translation Excel export format | Pending | The client sends `xlsx`, while the server enum is `Xslx`; verify actual HTTP binding and file delivery without assuming failure | — | — |
| LIA assignment failure and batching | Pending | Verify dialog behavior on failed save, persistence and contact processing across multiple batches; do not modify real subscription mappings for this check | — | — |
| Building floor reorder persistence | Pending | [Source trace](../GUI/pages/property-assets.md#building-form-and-floor-reconciliation) finds drag reorders a cloned display array, while the update command maps the original floors and order values. Verify drag, save and reload; no live test was performed | — | — |
| Marketing List merge and contact-dialog source trace | Verified | [Page reconciliation](../GUI/pages/marketing-reports-administration.md#contact-dialog-selected-nested-controls) records selected Angular, individual-contact handlers, queue worker and SQL rules. No live merge or feature test was run; duplicate precedence is not guaranteed by the SQL ordering | Source documentation review | 2026-12-02 |
| Marketing List production merge and recovery | Pending | Verify deployed permissions, transaction boundaries, queue publication and worker failures, retries, idempotency, duplicate precedence, completion notifications and recovery; synthetic prototype behavior is not production evidence | — | — |
| Non-Angular prototype: original local flows | Verified | Browser checks covered Dashboard contexts and layout settings, Contact/Company/Property search and duplicate checks, Activity search and representative create/update, reload persistence, reset and 390px layout. No API requests or JavaScript page errors were observed; strict MkDocs build and JavaScript syntax checks passed | Local browser and build validation | 2026-12-01 |
| Non-Angular prototype: expanded feature flows | Verified | Requirement screens include search, saved searches and create/edit; browser persistence and migration were checked. [Portability proof](../GUI/non-angular-portability-proof.md#validation) records Tenancy, ConneXion, Pitch and Instruction local flow, persistence and responsive checks. These are representative synthetic workflows, not production behavior | Local browser and build validation | 2026-12-02 |
| Non-Angular prototype: Marketing Lists and Reports | Verified | [Portability proof](../GUI/non-angular-portability-proof.md#validation) records local list search/edit, contact membership, merge validation and non-destructive deduplicated merge, plus report previews and generated CSV content. These do not verify production authorization, consent or reporting | Local browser and database validation | 2026-12-02 |
| Non-Angular prototype: database migrations and local data | Verified | `node --test Vault\projects\Hub\GUI\tests\prototype-database.test.cjs` passed 10 tests, including v3-v7 snapshot migrations, saved data, local merge, create/edit, reload and reset | Local database test | 2026-12-02 |
| Prototype Dashboard local widgets | Verified | [Portability proof](../GUI/non-angular-portability-proof.md#validation) records widget selection, save/reload and cancel, all six local-count search links, clearing prior filters, a count changing after creating an Instruction, and a 390px viewport. Other widgets remain fixtures or unimplemented; production metrics and authorization are not verified | Local browser validation | 2026-12-02 |
| Prototype Reports CSV file delivery | Pending | CSV content was checked, but the test browser did not expose a download event; actual file delivery has not been verified | Local browser observation | 2026-12-02 |
| Local Dashboard save endpoint | Verified | Saved the unchanged layout through the local UI; `PUT /api/dashboards` returned HTTP 200; editor closed and Dashboard remained available after reload; no widget changes were made | Local browser observation | 2026-12-01 |
| GUI desktop browser and accessibility targets selected | Verified | User confirmed authority to approve and selected current desktop Microsoft Edge and Google Chrome, plus WCAG 2.2 AA; see [product review decisions](../GUI/PARITY-SPECIFICATION.md#product-review-decisions) | Product reviewer (user) | 2026-12-02 |
| Dashboard high-level product decisions | Verified | User approved documented conditional regions and role/service-line/department eligibility, user-configurable widget layout, and approved production metrics and drill-downs; see [Dashboard decisions](../GUI/pages/dashboard.md#product-review-decisions) | Product reviewer (user) | 2026-12-02 |
| Contact high-level product decisions | Verified | User approved documented search and duplicate-check flows, context-configured fields subject to field-level review, and related panels subject to permissions; see [Contact decisions](../GUI/pages/contact.md#product-review-decisions) | Product reviewer (user) | 2026-12-02 |
| Company high-level product decisions | Verified | User approved documented search and duplicate checks, specified create-field role restrictions subject to detailed review, and related views subject to permissions; see [Company decisions](../GUI/pages/company.md#product-review-decisions) | Product reviewer (user) | 2026-12-02 |
| Property high-level product decisions | Verified | User approved documented search, context-configured pre-create/form behavior and related views subject to permissions; see [Property decisions](../GUI/pages/property.md#product-review-decisions) | Product reviewer (user) | 2026-12-02 |
| Activity high-level product decisions | Verified | User approved the documented high-level search, forms, server-validated status changes and related records; see [Activity decisions](../GUI/pages/activity.md#product-review-decisions) | Product reviewer (user) | 2026-12-02 |
| Requirement high-level product decisions | Verified | User approved the documented high-level search, configurable forms, matching and progression with server validation; see [Requirement decisions](../GUI/pages/requirement.md#product-review-decisions) | Product reviewer (user) | 2026-12-02 |
| Tenancy high-level product decisions | Verified | User approved the documented high-level search, lease and financial forms, and progression, renewal and termination views; see [Tenancy decisions](../GUI/pages/tenancy.md#product-review-decisions) | Product reviewer (user) | 2026-12-02 |
| Instruction high-level product decisions | Verified | User approved the documented high-level search, add/edit/view, related records, registration and validated transitions; see [Instruction decisions](../GUI/pages/instruction-pitch-referral.md#instruction-product-review-decisions) | Product reviewer (user) | 2026-12-02 |
| Pitch high-level product decisions | Verified | User approved the documented high-level search, add/edit/view, instruction relationship and Save and Create Instruction action; see [Pitch decisions](../GUI/pages/instruction-pitch-referral.md#pitch-product-review-decisions) | Product reviewer (user) | 2026-12-02 |
| ConneXions/referral high-level product decisions | Verified | User approved the documented high-level search, related records and action cards; see [Referral decisions](../GUI/pages/instruction-pitch-referral.md#referral-product-review-decisions) | Product reviewer (user) | 2026-12-02 |
| Marketing List high-level product decisions | Verified | User approved documented high-level list search and management, with merge available to Marketeers; deployed merge behavior remains unverified; see [Marketing List decisions](../GUI/pages/marketing-reports-administration.md#marketing-list-product-review-decisions) | Product reviewer (user) | 2026-12-02 |
| Reports high-level product decisions | Verified | User approved report selection, criteria, generation, preview and download; see [Reports decisions](../GUI/pages/marketing-reports-administration.md#reports-product-review-decisions) | Product reviewer (user) | 2026-12-02 |
| GUI page-level product approval | Pending | Review detailed fields, permissions and workflows across reviewed pages, Dashboard widget metrics and drill-down mappings, and remaining pages including Administration and Configuration individually | — | — |
| Browser coverage and WCAG 2.2 AA conformance | Pending | Define version, OS, device and assistive-technology coverage; investigate reported Chrome issue and record test evidence | — | — |
| P4 comparison against an approved replacement prototype | Blocked | No approved replacement prototype; the portability specimen is not a P4 target | — | — |
| Local realtime notification delivery | Pending | SignalR server-sent events and long-polling connections failed with `ERR_INCOMPLETE_CHUNKED_ENCODING`; a separate `/api/signalr/abort` request returned HTTP 500. The transport and abort failure causes, and notification delivery, remain unverified | Local browser observation | 2026-12-02 |
| Monitoring, security, SLA, ownership, deployment, and rollback documentation reviewed | Pending | Operations / Security / DevOps review | — | — |

### Verification status values

- `Verified` — evidence has been recorded and the named verifier confirmed it.
- `Pending` — not yet checked or evidence is still required.
- `Blocked` — verification cannot proceed until a named dependency or owner responds.
- `Rejected` — the documented assumption or implementation is incorrect and needs correction.
