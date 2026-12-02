# Hub project plan and next steps

This is the actionable project backlog, organized into three stages. Completed
documentation is recorded in [TASK-COMPLETION-SUMMARY.md](./TASK-COMPLETION-SUMMARY.md);
current status is maintained in [README.md](./README.md). Record completed
documentation checks in the [verification register](./TASK-COMPLETION-SUMMARY.md#verification-register).

## Project progress

```mermaid
flowchart LR
    S1["Stage 1: Document what we have<br/>IN PROGRESS<br/>Source baseline substantially complete;<br/>validation and reviews open"]
    S2["Stage 2: Short-term strategic updates<br/>PROPOSED<br/>Options identified;<br/>delivery not started"]
    S3["Stage 3: Major architectural changes<br/>PROPOSED<br/>Target direction identified;<br/>delivery not started"]
    S1 -->|"Baseline review"| S2
    S2 -->|"Pilot evidence and decisions"| S3

    classDef inProgress fill:#fff3cd,stroke:#8a6500,color:#332600
    classDef proposed fill:#e8edf2,stroke:#526579,color:#172b3a
    class S1 inProgress
    class S2,S3 proposed
``` 
   
### Stage 1 completeness

| Checkpoint | Status | What remains |
|---|---|---|
| Current-state source documentation | Substantially complete | Selected additional handler and error-path coverage remains optional follow-up. |
| GUI source-derived contract, P0-P3 | Draft and validated portability specimen delivered; page review pending | Desktop Edge and Chrome and WCAG 2.2 AA targets are selected. Page-by-page approval, detailed browser coverage and accessibility conformance remain open. Exact Angular API request/status verification remains pending; P4 comparison follows an approved replacement prototype. |
| Production configuration and transports | Partial | Confirm production hosting, naming and operational transport policies. |
| Business and technical validation | Not started | Obtain SME review and approval of documented behaviour. |
| Operations handoff | Not started | Confirm ownership, monitoring, security, service levels and recovery. |

This visual shows **status, not a calculated completion percentage**. Discovery
for later stages can happen in parallel; the arrows show the intended sequence
and decisions, not a prohibition on preparatory work. See the
[verification register](./TASK-COMPLETION-SUMMARY.md#verification-register)
for evidence and outstanding confirmations.

## Stage 1: Document what we have

**Status:** In progress. Source-derived coverage is substantially complete,
but production validation and review remain open.

### 1. Production transport confirmation — high priority

**Status:** Blocked on DevOps / Operations input

- Verify that deployment parameters or environment settings replace only the `local`/`dev` environment token with `prd`, preserving the remaining CAF name components.
- Map production topics to subscriptions and consumer modules.
- Record retry counts, visibility timeouts, dead-letter handling, and poison-message policy.
- Record idempotency and duplicate-message guarantees.

**Deliverable:** Production section in [message-transport-inventory.md](../Architecture%20%26%20Infrastructure/message-transport-inventory.md).

### 2. Subject-matter expert review — high priority

**Status:** Pending reviewer availability

- Review [CORE-DOMAIN.md](../Core%20Business%20Domain/CORE-DOMAIN.md).
- Review [API-WORKFLOWS.md](../Core%20Business%20Domain/API-WORKFLOWS.md).
- Review [STATE-MACHINES-VALIDATORS.md](../Core%20Business%20Domain/STATE-MACHINES-VALIDATORS.md).
- Review [business-rules.md](../Architecture%20%26%20Infrastructure/business-rules.md) and [process-flows.md](../Architecture%20%26%20Infrastructure/process-flows.md).
- Record corrections, approved behavior, and rules that remain implementation assumptions.

**Deliverable:** Review notes and approval status.

### 3. Operations handoff — high priority

**Status:** Blocked on production configuration and operations input

- Document monitoring, dashboards, alerts, ownership, and escalation paths.
- Document SLAs and acceptable processing latency.
- Document security, authentication, authorization, and secret-management responsibilities.
- Document deployment gates, rollback, incident response, and troubleshooting runbooks.

**Deliverable:** Operations section in the architecture documentation plus linked runbooks.

### 4. Complete source-derived coverage — medium priority

**Status:** Optional follow-up after the high-priority items

- Activity and Requirement status rules are now documented from the relevant
  configuration, validation, update, offer, and completion handlers. Broader
  handler coverage remains optional follow-up.
- **Delivered:** representative Contact indexing and targeted tenancy refresh
  are documented in the [search projection flow](../Architecture%20%26%20Infrastructure/process-flows.md#search-indexing-and-projection-consistency).
  Other feeds, full reconciliation and production guarantees remain open.
- **Delivered:** selected Email, Qube Contact, and Thirdfort error, retry and
  reconciliation paths are traced in [process-flows.md](../Architecture%20%26%20Infrastructure/process-flows.md#selected-handler-errors-retries-and-reconciliation).
  Verify the Qube message timestamp round trip and investigate remaining
  high-risk handlers, production recovery and idempotency separately.
- Add remaining document visibility and notification scheduling rules.

### 5. GUI product and accessibility review — medium priority

**Status:** In progress; browser and accessibility targets selected, page-by-page review pending

- Review mandatory versus configurable fields, columns, panels, tabs and
  role-dependent behavior page by page. [High-level decisions](../GUI/PARITY-SPECIFICATION.md#product-review-decisions)
  are recorded for Dashboard, Contact, Company, Property, Activity,
  Requirement, Tenancy, Instruction, Pitch, ConneXions/referral, Marketing
  Lists and Reports; detailed metrics, fields, permissions, workflows and
  other pages, including Administration and Configuration, remain open.
- Verify current desktop Edge and Chrome, resolve the reported Chrome issue,
  and confirm detailed browser, OS and device coverage.
- Define and test WCAG 2.2 AA conformance, including keyboard navigation,
  focus, announcements, contrast and touch targets.
- Record which source-derived behavior is approved product policy.

**Deliverable:** Product, browser, and accessibility decisions recorded against
the GUI parity specification.

### 6. Framework-agnostic GUI regeneration contract — high priority

**Status:** Source-derived v1 draft and browser-validated non-Angular portability
specimen delivered; page approval and browser/accessibility verification remain pending

- Define a versioned, machine-readable UI specification independent of
  Angular, Bootstrap, and any target rendering framework. Cover routes, page
  regions, controls, fields, conditions, permissions, actions, validation,
  state transitions, API operations, localization, and UI states. **Draft
  delivered:** [`ui-contract.v1.json`](../GUI/specification/ui-contract.v1.json)
  and its [JSON Schema](../GUI/specification/ui-contract.schema.json); the
  contract is explicitly not approved.
- Reconcile the page coverage matrix and complete remaining P2 gaps, including
  the dashboard and documented role, service-line, and runtime-configured
  variants. **Dashboard P2 is expanded** in
  [dashboard.md](../GUI/pages/dashboard.md); unresolved product decisions
  remain marked.
- Specify runtime inputs as data dependencies: lookups, enums, defaults,
  translations, feature configuration, and user preferences. **Documented**
  in [runtime-dependencies.md](../GUI/runtime-dependencies.md), including
  which values are API/configuration supplied.
- Complete framework-neutral API request/response, paging, validation, and
  error contracts, using an OpenAPI contract or an equivalent portable schema.
  **Local-development OpenAPI v1 snapshot recorded** in
  [`openapi.v1.json`](../GUI/specification/openapi.v1.json); it is not a
  production contract. It matches the user-selected local Swagger definition;
  compare again against a production or future target when available.
- Complete field-by-field conditional visibility, requiredness, defaults and
  role variants across all pages and child controls. Selected rules are
  recorded in the [P2 catalogue](../GUI/p2-field-catalogue.md#traced-form-conditions),
  including create/edit, quick-create, rent and role/config distinctions.
  Selected [client/server checks](../GUI/p2-field-catalogue.md#selected-clientserver-validation-reconciliation)
  and a Pitch form field table are now recorded. Extraction and
  server-validation reconciliation are not yet complete; do not treat these
  selected rules as exhaustive.
- Represent contact duplicate-check and add behavior, including the
  `SearchSelect` → `SearchStrongMatch` → `CreateContact` operation sequence.
  **Source-derived route contracts added; the rebuilt local UI now renders
  duplicate-check no-match/create and the contact-add form.** Local search,
  duplicate-search and strong-match requests returned HTTP 200. A synthetic
  create persisted in SQL but returned HTTP 500; investigate the unavailable
  queue emulator and confirm the exception before retrying. Successful create
  response and indexing remain pending; see the
  [verification register](./TASK-COMPLETION-SUMMARY.md#verification-register).
  The separate vanilla proof
  saves only synthetic records to browser-local SQLite; this does not verify
  Angular API persistence.
- Replace framework-specific layout vocabulary with concrete design tokens
  and assets: colors, typography, spacing, control dimensions, breakpoints,
  responsive rules, and visual states. **Source/live-derived token inventory
  recorded** in [p3-visual-contract.md](../GUI/p3-visual-contract.md).
- Record approved browser and accessibility targets and detailed test scope.
  **Current desktop Edge and Chrome and WCAG 2.2 AA selected;** detailed
  coverage and conformance evidence remain pending.
- Validate portability by asking an implementer to build representative
  screens in a non-Angular framework using only the documented contract. Record
  any assumptions or missing inputs and update the contract. **A vanilla
  HTML/CSS/JavaScript proof consumes the v1 contract and now exercises
  Dashboard, Contact, Company, Property, Activity, Requirement, Tenancy, ConneXion, Pitch, Instruction, and Marketing List
  representative search and create/update flows, alongside applicable
  duplicate checks, saved criteria, and dashboard settings using synthetic
  SQLite data persisted in IndexedDB, plus synthetic local report summaries.
  Marketing-list merge and membership are local simulations without production
  authorization, consent, subscriptions or exports. Dashboard widgets for
  Activities, Requirements, Tenancies, ConneXions, Pitches and Instructions
  show local counts and open local searches; production widget metrics and
  authorization remain unimplemented. Production tenancy workflows and reports
  and ConneXion/referral actions, pitch-to-instruction workflows, and production
  instruction transitions, billing, CDD, and registration remain
  unimplemented; browser validation includes reload and reset; see
  [portability proof](../GUI/non-angular-portability-proof.md). Product
  approval and P4 comparison remain open.
- After a replacement prototype exists, complete P4 visual and interaction
  comparisons across representative routes, roles, data states, and viewports.
  Record evidence in the verification register. **Blocked until an approved
  replacement prototype exists**; the portability proof is not that prototype.

**Deliverable:** A versioned source-derived framework-neutral GUI specification
(approval pending), its runtime/API dependencies and design tokens, plus an
independent non-Angular implementation check. Track product approval and P4
comparison evidence separately.

### Stage 1 exit gate

The current-state baseline can be approved for planning and change when:

- Production transports and hosting targets are confirmed.
- Operational policies and ownership are documented.
- An SME has reviewed and approved the business-facing documentation.
- All unresolved assumptions are explicitly recorded.

## Stage 2: Short-term strategic updates

**Status:** Proposed; options identified, implementation and owners not yet
approved. Pilot durations are indicative, not delivery commitments.

1. Agree a representative business journey, baseline its performance and
   behaviour, and establish security, regression and rollback requirements.
2. Select and approve high-impact pilots from
   [hub-high-impact-modernization-options.md](./hub-high-impact-modernization-options.md):
   independent frontend deployment, a Hub experience/logic API and a
   modern .NET vertical slice. Assess containerisation alongside the chosen
   slice.
3. Evaluate Elasticsearch to OpenSearch only against an agreed cost, support
   or operational objective; prove compatibility, search quality and
   migration/rollback before committing to a platform change.
4. Compare pilot outcomes with the baseline, assess business value and
   operational readiness, and agree production rollout or further discovery.

**Stage 2 exit gate:** Relevant owners review pilot evidence and approve
production changes individually, including compatibility, security,
performance, deployment and rollback. Record decisions and lessons for
stage 3; do not treat pilot completion as a full migration.

## Stage 3: Major architectural changes

**Status:** Proposed; target boundaries, ownership and migration scope require
business and technical approval.

1. Agree the target in
   [hub-architecture-modernization-strategy.md](./hub-architecture-modernization-strategy.md):
   Hub as a UX and logic layer, with client, property/asset and transaction
   capabilities separated where justified.
2. Confirm capability owners, authoritative data, contracts, cross-domain
   workflows, integration and deployment boundaries. Assess existing
   enterprise capabilities before building replacements.
3. Agree a business case and migration sequence using the stage 1 baseline and
   stage 2 evidence; migrate by capability with a single authoritative writer,
   reconciliation, compatibility testing and controlled cutover.
4. If a replacement GUI is approved, implement it using the
   [GUI parity specification](../GUI/PARITY-SPECIFICATION.md),
   [P2 field catalogue](../GUI/p2-field-catalogue.md) and
   [P3 visual contract](../GUI/p3-visual-contract.md). Complete P4 rendered
   comparison across representative routes, states, roles and viewports, and
   record review evidence in the verification register.
5. Retire legacy paths only after consumer migration, data validation,
   operational handover and retention requirements are met.

**Stage 3 exit gate:** Business, architecture and operations owners approve
the delivered capabilities, data ownership, end-to-end workflows, security,
recovery and operational handover. Closure is based on the agreed scope, not
on a presumed wholesale replacement.

## Dependencies and governance

- Complete and approve the stage 1 baseline before production changes rely on
  it; stage 2 discovery can proceed while outstanding reviews are arranged.
- Use stage 2 results to inform stage 3 investment and design. Major changes
  require their own approved business case and migration plan.
- Owners, budgets, dates, production topology and the order of capability
  extraction remain to be agreed; no schedule or delivery approval is implied.
