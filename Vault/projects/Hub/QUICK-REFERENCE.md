# Hub Documentation - Quick Reference Guide

**Last Updated:** 2026-11-17  
**Status:** ✅ Checkpoint 4 Complete — Core Business Domain Fully Documented

---

## 📚 Documentation Index

### 🏢 Business Domain (START HERE)

| Document | Purpose | Key Content | For Whom |
|----------|---------|------------|----------|
| **[CORE-DOMAIN.md](./Core Business Domain/CORE-DOMAIN.md)** | Understand Hub's business entities and how they relate | 5 core entities, relationships, 5 business processes, user journeys, state machines | Business analysts, architects, all teams |
| **[API-WORKFLOWS.md](./Core Business Domain/API-WORKFLOWS.md)** | See real-world workflows through the Hub API | 6 end-to-end workflows (Lettings, Sales, Auto-match, Renewals, Multi-let, Compliance) with complete API sequences | Developers, QA, architects |
| **[STATE-MACHINES-VALIDATORS.md](./Core Business Domain/STATE-MACHINES-VALIDATORS.md)** | Reference for state behavior and validation rules | Handler-derived Activity and Requirement status rules, other entity state material, and 23 remaining state-machine scenarios | Developers, QA, architects |

### 🏗️ Architecture & Infrastructure (SUPPORTING DOCS)

| Document | Purpose | Key Content | For Whom |
|----------|---------|------------|----------|
| **[architecture-blueprint.md](./Architecture & Infrastructure/architecture-blueprint.md)** | System architecture overview | C4 diagrams, ArchiMate layers, component roles | Architects, senior developers |
| **[source-inventory.md](./Architecture & Infrastructure/source-inventory.md)** | Runtime projects and their purposes | All .NET projects, their roles, dependencies | Developers, architects |
| **[message-transport-inventory.md](./Architecture & Infrastructure/message-transport-inventory.md)** | WebJob handlers and async processing | 60+ handler catalog, message types, feature areas | Developers, operations |
| **[process-flows.md](./Architecture & Infrastructure/process-flows.md)** | Key process flows with Mermaid diagrams | 14 diagrams, including contact address/property-association changes and user reassignment | All teams, operations |
| **[business-rules.md](./Architecture & Infrastructure/business-rules.md)** | Integration-specific business rules | 22+ Gherkin scenarios (Thirdfort, CDD, notifications) | Developers, QA |

### 📋 Guides & Summaries

| Document | Purpose | Key Content |
|----------|---------|-----------|
| **[README.md](./Planning & Tracking/README.md)** | Project overview and task status | Contents, completed work, outstanding tasks |
| **[NEXT-STEPS.md](./Planning & Tracking/NEXT-STEPS.md)** | Future work priorities | Blocking tasks, recommendations |
| **[TASK-COMPLETION-SUMMARY.md](./Planning & Tracking/TASK-COMPLETION-SUMMARY.md)** | Prior checkpoint summary | Tasks 2-5 completion status |

---

## 🎯 Find What You Need

### "I want to understand what Hub does"
👉 **[CORE-DOMAIN.md](./Core Business Domain/CORE-DOMAIN.md)** → Sections: Core Entities, Business Processes, User Journeys

### "I need to implement a feature / fix a bug"
👉 **[API-WORKFLOWS.md](./Core Business Domain/API-WORKFLOWS.md)** → Find your workflow  
👉 **[STATE-MACHINES-VALIDATORS.md](./Core Business Domain/STATE-MACHINES-VALIDATORS.md)** → Check entity status & validation rules
👉 **[CORE-DOMAIN.md](./Core Business Domain/CORE-DOMAIN.md)** → Understand related entities

### "I'm writing tests"
👉 **[STATE-MACHINES-VALIDATORS.md](./Core Business Domain/STATE-MACHINES-VALIDATORS.md)** → 23 remaining state-machine scenarios
👉 **[API-WORKFLOWS.md](./Core Business Domain/API-WORKFLOWS.md)** → Expected API sequences

### "I need to integrate an external service"
👉 **[message-transport-inventory.md](./Architecture & Infrastructure/message-transport-inventory.md)** → WebJob handlers  
👉 **[process-flows.md](./Architecture & Infrastructure/process-flows.md)** → Event flow diagrams  
👉 **[business-rules.md](./Architecture & Infrastructure/business-rules.md)** → Integration-specific rules

### "I'm setting up monitoring/operations"
👉 **[message-transport-inventory.md](./Architecture & Infrastructure/message-transport-inventory.md)** → Message flow, topics, handlers  
👉 **[process-flows.md](./Architecture & Infrastructure/process-flows.md)** → End-to-end flows to monitor  
👉 (Task #7 - Awaiting operations documentation)

### "I'm reviewing/validating the architecture"
👉 **[architecture-blueprint.md](./Architecture & Infrastructure/architecture-blueprint.md)** → System context & components  
👉 **[source-inventory.md](./Architecture & Infrastructure/source-inventory.md)** → Runtime projects  
👉 **[CORE-DOMAIN.md](./Core Business Domain/CORE-DOMAIN.md)** → Business requirements driving design

---

## 📊 Content Checklist

### Core Entities ✅

- [x] Contact (entity, relationships, validation)
- [x] Property (entity, relationships, validation)
- [x] Activity (entity, relationships, handler-derived status behavior, validation)
- [x] Requirement (entity, relationships, handler-derived status behavior, validation)
- [x] Tenancy (entity, relationships, state machine, validation)
- [x] Offer (entity, relationships, state machine)

### Business Processes ✅

- [x] Contact management
- [x] Property/Ownership management
- [x] Activity status behavior (Lettings, Sales, Purchases)
- [x] Requirement matching
- [x] Tenancy/property management
- [x] Compliance (CDD, Right-to-Rent)

### API Documentation ✅

- [x] Workflow 1: Lettings (19 steps)
- [x] Workflow 2: Sales/Chain (10 steps)
- [x] Workflow 3: Auto-matching (7 steps)
- [x] Workflow 4: Tenancy Renewal (9 steps)
- [x] Workflow 5: Multi-let Portfolio (8 steps)
- [x] Workflow 6: Compliance (7 steps)
- [x] API patterns documented
- [x] 50+ endpoints documented

### State and Validation ✅

- [x] Activity status availability, target validation, and offer/completion effects (no universal transition matrix)
- [x] Requirement status availability, CDD gate, and offer/completion effects (matches are separate records)
- [x] Tenancy state machine (8 states)
- [x] Offer state machine (5 states)
- [x] Contact validation rules
- [x] Property validation rules

### Validation Rules ✅

- [x] 23 remaining state-machine/validation scenarios
- [x] 11 key business rules table
- [x] Tenancy state transition matrix
- [x] Implementation guidance

### Infrastructure ✅

- [x] 60+ WebJob handler catalog
- [x] 14 Mermaid process flow diagrams
- [x] 22+ integration business rules
- [x] Architecture blueprint
- [x] Source inventory

---

## 🚀 State Machine Quick Lookup

### Activity Status Behavior

Activity statuses are contextual reference values (for example,
`ToLetOnMarket`, `UnderOfferOnMarket`, `Reserved`, `Exchanged`, `Completed`,
`Let`, and `Withdrawn`). Available target statuses and offer-driven changes
depend on configuration and handler context; Hub does not define one universal
Activity transition graph.

📖 [Handler-derived details](./Core Business Domain/STATE-MACHINES-VALIDATORS.md#1-activity-status-changes)

### Requirement Status Behavior

Requirements expose configured statuses such as `Active`, `UnderOffer`,
`OnHold`, `Satisfied`, and `Withdrawn`, with additional values for some types
and user contexts. A match is a separate record, not a `MATCHED` status; offer
and Activity-completion handlers apply specific status changes.

📖 [Handler-derived details](./Core Business Domain/STATE-MACHINES-VALIDATORS.md#2-requirement-status-changes)

### Tenancy States
```mermaid
flowchart LR
    draft["DRAFT"] --> active["ACTIVE"]
    active <--> renewing["RENEWING"]
    renewing --> expired["EXPIRED"]
    active -.-> surrendered["SURRENDERED"]
    active -.-> terminated["TERMINATED"]
```
📖 [Full details](./Core Business Domain/STATE-MACHINES-VALIDATORS.md#3-tenancy-state-machine)

---

## 🔄 Data Flow: From Business Core to Infrastructure

```mermaid
flowchart TD
    trigger["1. Business event triggers<br/>Contact created, Activity status changed, or Tenancy commenced"]
    transition["2. Context-specific entity status change<br/>Activity target validation and offer/completion handlers"]
    api["3. API endpoint called<br/>PUT /activities/{id}/status or POST /offers"]
    validate["4. Validation rules applied<br/>Negotiator required; CDD required for high-value activities"]
    publish["5. Domain event published<br/>Activity.StatusChanged or Tenancy.Commenced"]
    queue["6. Message queue processing<br/>Events posted to Service Bus topics"]
    handler["7. WebJob message handler<br/>60+ handlers consume queue messages"]
    integration["8. External integration<br/>Fixflo, SAP, Thirdfort, Qube, or Dotmailer"]
    search["9. Elasticsearch projection<br/>Update search index for analytics"]
    callback["10. Callback / webhook<br/>External system sends the result back"]
    update["11. Hub state update<br/>WebJob updates the Hub database"]

    trigger --> transition --> api --> validate --> publish --> queue --> handler --> integration --> search --> callback --> update
```

**Documentation Coverage:**
- Steps 1-5: **[CORE-DOMAIN.md](./Core Business Domain/CORE-DOMAIN.md)**, **[API-WORKFLOWS.md](./Core Business Domain/API-WORKFLOWS.md)**, **[STATE-MACHINES-VALIDATORS.md](./Core Business Domain/STATE-MACHINES-VALIDATORS.md)**
- Steps 6-11: **[message-transport-inventory.md](./Architecture & Infrastructure/message-transport-inventory.md)**, **[process-flows.md](./Architecture & Infrastructure/process-flows.md)**, **[business-rules.md](./Architecture & Infrastructure/business-rules.md)**

---

## 📈 Documentation Statistics

| Category | Count |
|----------|-------|
| **Entities Documented** | 5 core + supporting entities |
| **Activity/Requirement status coverage** | Handler-derived rules; no universal transition matrix |
| **API Workflows** | 6 |
| **API Endpoints** | 50+ |
| **Gherkin Scenarios** | 64 tracked scenarios |
| **Mermaid Diagrams** | 8+ |
| **WebJob Handlers** | 60+ catalogued |
| **Business Rules** | 64 scenarios + 11 rules |
| **Total Documentation Size** | ~100 KB |
| **Files** | 12 markdown files |

---

## ⚠️ Remaining Work

| Task | Status | Blocking | For Whom |
|------|--------|----------|----------|
| Task #7: Operations & Monitoring | ⏳ Pending | Production access | Operations team |
| Task #8: Subject-Matter Expert Review | ⏳ Pending | SME availability | Validation/approval |

👉 See **[NEXT-STEPS.md](./Planning & Tracking/NEXT-STEPS.md)** for detailed roadmap

---

## 👥 Recommended Reading by Role

### 👨‍💼 Product Manager / Business Analyst

1. [CORE-DOMAIN.md](./Core Business Domain/CORE-DOMAIN.md) — 20 min read
2. [API-WORKFLOWS.md](./Core Business Domain/API-WORKFLOWS.md) — Pick your workflow (15-30 min)
3. [README.md](./Planning & Tracking/README.md) — 5 min overview

### 👨‍💻 Backend Developer

1. [API-WORKFLOWS.md](./Core Business Domain/API-WORKFLOWS.md) — 30 min read
2. [STATE-MACHINES-VALIDATORS.md](./Core Business Domain/STATE-MACHINES-VALIDATORS.md) — 45 min reference
3. [CORE-DOMAIN.md](./Core Business Domain/CORE-DOMAIN.md) — Entity relationships (15 min)

### 🏗️ Architect / Technical Lead

1. [architecture-blueprint.md](./Architecture & Infrastructure/architecture-blueprint.md) — 15 min
2. [CORE-DOMAIN.md](./Core Business Domain/CORE-DOMAIN.md) — 20 min
3. [source-inventory.md](./Architecture & Infrastructure/source-inventory.md) — 10 min reference

### 🧪 QA / Test Engineer

1. [API-WORKFLOWS.md](./Core Business Domain/API-WORKFLOWS.md) — 30 min (test case planning)
2. [STATE-MACHINES-VALIDATORS.md](./Core Business Domain/STATE-MACHINES-VALIDATORS.md) — 45 min (Gherkin scenarios)
3. [business-rules.md](./Architecture & Infrastructure/business-rules.md) — 15 min reference

### 🛠️ DevOps / Operations

1. [message-transport-inventory.md](./Architecture & Infrastructure/message-transport-inventory.md) — 20 min
2. [process-flows.md](./Architecture & Infrastructure/process-flows.md) — 15 min
3. (Task #7 - Awaiting operations documentation)

---

## ✅ Sign-Off Checklist

**Use this checklist to verify you have everything you need:**

- [ ] **I understand Hub's core entities** (Contact, Property, Activity, Requirement, Tenancy)
- [ ] **I know how they relate to each other**
- [ ] **I can trace a complete user workflow** (e.g., Lettings from property creation to tenancy)
- [ ] **I understand entity state machines** and what transitions are valid
- [ ] **I know what validation rules apply** to each entity
- [ ] **I can find the WebJob handler** for any business event
- [ ] **I know how external integrations work** (Fixflo, SAP, Thirdfort, etc.)
- [ ] **I have questions addressed** in the outstanding validation questions list

---

## 🤝 Feedback & Next Steps

### For Subject-Matter Experts
📧 Please review:
- **Priority 1:** [STATE-MACHINES-VALIDATORS.md](./Core Business Domain/STATE-MACHINES-VALIDATORS.md) — Validate all state transitions
- **Priority 2:** [API-WORKFLOWS.md](./Core Business Domain/API-WORKFLOWS.md) — Confirm workflows match real Hub usage
- **Priority 3:** [CORE-DOMAIN.md](./Core Business Domain/CORE-DOMAIN.md) — Verify entity relationships

✏️ Provide feedback on:
- State transitions that don't match actual behavior
- Missing workflows or use cases
- Incorrect business rule descriptions
- Ambiguities or unclear documentation

### For Operations Team
📧 Please provide:
- Production configuration templates (monitoring, alerting, SLA)
- Security configuration (identity, authorization, encryption)
- Deployment procedures and rollback plans
- Operational ownership matrix

### For Development Team
📧 Please use documentation for:
- Feature implementation references
- Test case creation
- API contract validation
- State machine implementation

---

**Last Updated:** 2026-11-17  
**Next Review:** Pending SME validation and operations input  
**Version:** 1.0 (Checkpoint 4)

