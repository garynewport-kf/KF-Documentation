# Hub GUI documentation

## Start here

This directory documents the existing Hub user interface as a product and
interaction specification. It intentionally describes screens, navigation,
user actions, validation, feedback, and API-facing behavior without making
Angular a requirement for a replacement implementation.

The documentation is based on the source at:

```text
C:\Source\Devops\KnightFrank.hub\src\KnightFrank.Antares.Angular
```

It records implemented behavior, not necessarily approved future business
behavior. Product and subject-matter review items in
[traceability and open questions](./traceability-and-open-questions.md) remain
important.

## Browse the page specifications

[Page specifications](./pages/README.md) is the domain-organized index of
routes, screen contracts, and coverage status.

## Run the prototype

Use **Run prototype** in the MkDocs header to open the standalone GUI. MkDocs
publishes the prototype HTML and its versioned JSON contract as static files;
the prototype needs no Angular runtime, backend, or authenticated API. It
starts with synthetic contact, company, property, activity, requirement, tenancy, ConneXion, pitch, instruction, marketing-list, task, and widget
data. Local SQLite runs in the browser, and writes persist in browser storage
across reloads; use **Reset demo data** in the prototype header to restore the
seed records. The prototype header also links back to this GUI documentation
page.

The Activity, Requirement, Tenancy, ConneXion, Pitch, Instruction, and Marketing List search and create/edit forms are contract-driven:
form data schemas and UI layout/actions are defined separately in the JSON
contract. Other screens and result/workflow rendering remain
page-specific; see the [portability proof](./non-angular-portability-proof.md)
for the supported schema subset and limitations.
The Reports menu offers synthetic local summaries, not production reporting.
Marketing list membership and merge are local simulations without consent,
subscriptions, production export, authentication, or role enforcement.

On the dashboard, use **Edit dashboard** to choose widgets. Activities,
Requirements, Tenancies, ConneXions, Pitches, and Instructions show local
record counts and open their unfiltered searches. Other widgets remain
fixtures or are not implemented; these counts do not replicate production
dashboard metrics.

## Document set

### Product and interaction contracts

| Document | Contents |
|---|---|
| [Parity specification](./PARITY-SPECIFICATION.md) | Rules for producing a faithful replacement from the vault |
| [Navigation and access](./navigation-and-access.md) | Application shell, navigation, recent-item drawers, routes, and role visibility |
| [Screen catalogue](./screen-catalogue.md) | Screen families and responsibilities of each domain area |
| [User interactions and workflows](./user-interactions-and-workflows.md) | Search, edit, state changes, documents, matching, communications, and dashboard behavior |
| [Shared UI and feedback](./shared-ui-and-feedback.md) | Reusable controls, layout conventions, loading, errors, notifications, and responsive behavior |
| [API interaction contract](./api-interaction-contract.md) | UI-to-service patterns and data needed by replacement screens |
| [Validation schema inventory](./validation-schema-inventory.md) | Source-derived control schemas, validation families, and P2 completion rules |

### Visual and page-level specifications

| Document | Contents |
|---|---|
| [Page specifications](./pages/README.md) | Domain-organized page inventory and specification status |
| [Layout and sizing](./layout-and-sizing.md) | Measured shell dimensions and layout conventions |
| [P3 visual contract](./p3-visual-contract.md) | Framework-neutral visual, layout, responsive, and feedback contract |
| [P1 page-contract coverage](./p1-page-contract-coverage.md) | Coverage matrix for routed page responsibilities and interaction surfaces |
| [P2 field catalogue](./p2-field-catalogue.md) | Source-derived field families, conditions, and validation rules |

### Evidence and review

| Document | Contents |
|---|---|
| [Screenshot evidence](./screenshot-evidence.md) | Supplied pre-production captures and visual parity observations |
| [Traceability and open questions](./traceability-and-open-questions.md) | Source evidence, confidence levels, and items requiring product or UX confirmation |
| [Browser, responsive and accessibility test plan](./browser-and-accessibility-test-plan.md) | Draft Edge/Chrome, breakpoint and WCAG 2.2 AA checks, runtime verification items and exit criteria |
| [Test run 1: local build](./test-run-1-local-build.md) | Partial automated results against the local production-code build, with axe findings and follow-up |
| [SME and product review questions](./sme-review-questions.md) | Draft questions for SMEs, product, accessibility and operations, including source-observed defects to keep or fix |
| [Non-Angular portability proof](./non-angular-portability-proof.md) | Standalone prototype scope, assumptions, and validation |

## Replacement implementation principle

A replacement should preserve:

- the user-visible route and screen responsibilities;
- the search, preview, detail, edit, and relationship-panel flows;
- role-based visibility and authorization outcomes;
- client-side validation and calculated values;
- server-backed validation before important state transitions;
- confirmation, error, loading, and refresh behavior;
- the relationships between contacts, companies, properties, activities,
  requirements, offers, tenancies, documents, and communications.

The replacement does not need to preserve Angular modules, generated client
classes, RxJS services, Angular Material, or the current folder structure.
