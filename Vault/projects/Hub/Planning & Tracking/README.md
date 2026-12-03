# Hub project planning and tracking

**Status:** Stage 1 in progress; stages 2 and 3 proposed, not started
**Last updated:** 2026-12-02

This directory contains the project plan and current documentation status.
Historical checkpoint summaries are retained for traceability but are not the
source of current counts or task status.

## Project stages

| Stage | Objective | Current position | Exit / decision gate |
|---|---|---|---|
| **1. Document what we have** | Establish and review the current architecture, business rules, workflows, GUI, integrations and operating model. | Source-derived documentation is substantially complete; production validation, SME review and operations handoff remain open. | Review and approve the baseline, record unresolved assumptions and obtain owners' agreement that it is sufficient to support change. |
| **2. Short-term strategic updates** | Deliver selected, high-impact technology and architecture improvements in bounded increments. | Options identified; scope, owners and delivery have not been approved. | Review pilot evidence, business value, operational readiness and rollback; agree which changes are ready for production and which support stage 3. |
| **3. Major architectural changes** | Evolve Hub toward a UX and logic layer with client, property/asset and transaction capabilities separated where justified. | Target direction proposed; domain ownership, topology and migration scope are undecided. | Approve target design and business case; migrate by capability with verified data ownership, compatibility and operational handover. |

Stages provide the intended sequence, not fixed dates. Discovery for a later
stage can inform earlier work; production changes require an agreed baseline
and appropriate approval. Details and outstanding tasks are in
[NEXT-STEPS.md](./NEXT-STEPS.md), including the
[visual progress overview](./NEXT-STEPS.md#project-progress).

## Stage 1: current documentation snapshot

| Area | Status | Current position |
|---|---|---|
| Runtime and architecture inventory | Complete | Runtime projects, hosting evidence, stores, transports, and integrations are documented. |
| WebJob handler inventory | Substantially complete | 27 WebJob modules and 60+ handler classes are catalogued. |
| Core business domain | Complete for source review | Contact, Property, Activity, Requirement, Tenancy, and Offer coverage is documented. |
| API workflows | Complete for source review | Six end-to-end workflows are documented. |
| Process flows | Substantially complete | 16 Mermaid process-flow diagrams include representative search projection and selected Email, Qube Contact and Thirdfort failure paths. |
| Business rules | Substantially complete | 41 integration-rule scenarios plus 23 remaining state-machine scenarios are documented. |
| Angular GUI analysis | Source-derived v1 contract draft; portability proof validated | Routes, page contracts, Dashboard P2 variants, runtime/API dependencies, design tokens, and a browser-validated non-Angular proof with browser-local SQLite data and CRUD are recorded; product/accessibility approval and P4 comparison remain open. |
| Queue/topic configuration | Partial | Dev/local names are in repository configuration; production naming and transport policies remain unverified. |
| SME review | Not started | Business and technical validation is still required. |
| Operations handoff | Not started | Production monitoring, retry, security, SLA, and runbook information is still required. |

Verification status is tracked in the [verification register](./TASK-COMPLETION-SUMMARY.md#verification-register). Items are not complete until evidence, verifier, and date are recorded.

## Completed

- Documented the system context, runtime projects, data stores, integrations, and asynchronous processing pattern.
- Catalogued 27 WebJob modules and 60+ handler classes in [message-transport-inventory.md](../Architecture%20%26%20Infrastructure/message-transport-inventory.md).
- Added 16 Mermaid diagrams to [process-flows.md](../Architecture%20%26%20Infrastructure/process-flows.md), including search projection and selected handler error, retry and reconciliation paths.
- Added 41 integration-rule Gherkin scenarios to [business-rules.md](../Architecture%20%26%20Infrastructure/business-rules.md).
- Documented core entities and relationships in [CORE-DOMAIN.md](../Core%20Business%20Domain/CORE-DOMAIN.md).
- Documented six API journeys in [API-WORKFLOWS.md](../Core%20Business%20Domain/API-WORKFLOWS.md).
- Replaced unsupported generic Activity and Requirement lifecycle matrices with handler-derived status availability, validation, and automatic side effects in [STATE-MACHINES-VALIDATORS.md](../Core%20Business%20Domain/STATE-MACHINES-VALIDATORS.md).
- Added [angular-gui-analysis.md](../Architecture%20%26%20Infrastructure/angular-gui-analysis.md) covering Angular structure, entities, processes, validations, screen layouts, and API call layout.
- Classified embedded GUI rules as client-enforced, server-backed, or implementation-inferred.
- Completed the framework-neutral GUI parity specification through P3: route coverage,
  page contracts, validation schemas, visual/layout contract, responsive rules,
  feedback states, and screenshot evidence.
- Added the draft v1 machine-readable UI contract and schema, sanitized local
  OpenAPI snapshot, runtime dependency inventory, concrete token/asset
  catalogue, expanded Dashboard variants, and a vanilla portability proof with
  persistent browser-local SQLite data, search, duplicate checks, create/update,
  dashboard settings, and reset.
- Recorded local/development queue, topic, and subscription values from checked-in configuration.
- Enabled MkDocs strikeout rendering with `pymdownx.tilde`.

## Stage 1: open work

| Priority | Work item | Owner/input needed | Output |
|---|---|---|---|
| High | Verify deployment replaces only the `local`/`dev` environment token with `prd` | DevOps / Operations | Production transport verification |
| High | Confirm retry, visibility timeout, dead-letter, poison-message, and idempotency policies | DevOps / Operations | Operational transport rules |
| High | Review core entities, workflows, state transitions, and business rules | Hub SME / Product | Corrections and approval |
| High | Document monitoring, alerting, security, ownership, SLAs, deployment, rollback, and incident response | Operations / Security / DevOps | Operations handoff |
| Medium | Review GUI fields and roles page by page; verify desktop Edge/Chrome and WCAG 2.2 AA | Front-end SME / Product / Accessibility | Page decisions, detailed coverage and conformance evidence |
| Medium | Run the [browser, responsive and accessibility test plan](../GUI/browser-and-accessibility-test-plan.md) (journeys J1-J14, checks B1-B9, runtime confirmations R1-R5, WCAG 2.2 AA) | Front-end SME / Accessibility / Testers | Recorded results, defects and P4 status |
| Medium | Issue the [SME and product review questions](../GUI/sme-review-questions.md) (sections A-G, including source-observed defects B1-B7) and record answers | Product / Hub SME / Operations | Keep/change decisions and updated page specifications |
| Medium | Investigate other entity indexing, full reconciliation and search recovery | Engineering / Operations | Further source and operational evidence |
| Medium | Verify the Qube message timestamp round trip; trace further high-risk handlers and recovery paths | Engineering / Operations | Further error, retry, reconciliation and idempotency evidence |
| Medium | Document remaining document visibility, scheduling, retry, and idempotency rules | Engineering / Product | Additional Gherkin scenarios |

The vanilla portability proof is not a replacement GUI. Replacement GUI
implementation and P4 verification remain gated under stage 3 in
[NEXT-STEPS.md](./NEXT-STEPS.md), if a replacement is approved.

## Open validation questions

1. What production resources host each API and WebJob project?
2. Which SQL Server database and schemas are authoritative for Hub?
3. Which transports are Azure Storage queues versus Service Bus entities?
4. Do deployment parameters replace only the `local`/`dev` environment token with `prd`, and what are the retry policies and dead-letter procedures?
5. What are the production data-ownership and consistency guarantees for Elasticsearch beyond the inspected SQL-derived Contact projection?
6. What identity, authorization, and secret-management model protects the API and jobs?
7. Which integrations are synchronous, asynchronous, scheduled, or webhook-driven?
8. What are the production deployment gates, rollback procedures, and monitoring responsibilities?
9. Which documented workflows and rules are approved business behavior rather than implementation inference?

## How to use this directory

- Start here for the current status and backlog.
- Use [hub-architecture-modernization-strategy.md](./hub-architecture-modernization-strategy.md) for the proposed target architecture and strategic step changes.
- Use [hub-high-impact-modernization-options.md](./hub-high-impact-modernization-options.md) for short-term modernization pilots and their trade-offs.
- Use [hub-modernization-and-performance-assessment.md](./hub-modernization-and-performance-assessment.md) for prioritized application improvement opportunities and a proposed sequence.
- Use [NEXT-STEPS.md](./NEXT-STEPS.md) for the ordered action list.
- Use [TASK-COMPLETION-SUMMARY.md](./TASK-COMPLETION-SUMMARY.md) for the completed-deliverable register.
- Use the [verification register](./TASK-COMPLETION-SUMMARY.md#verification-register) to record confirmed items.

