# Hub GUI parity specification

## Objective

This specification defines the **as-is** Hub GUI that a replacement
application must reproduce. It is not a redesign brief. Angular is only the
source implementation; the target specification is the observable page,
layout, field, validation, interaction, and feedback behavior.

## Fidelity levels

| Level | Meaning |
|---|---|
| P0 | Route/page exists and has the same user responsibility |
| P1 | Tabs, panels, dialogs, commands, and navigation match |
| P2 | Fields, labels, control types, defaults, visibility, and validation match |
| P3 | Layout dimensions, spacing, responsive behavior, styling, and feedback match |
| P4 | Rendered output is verified against the existing GUI at representative viewport/data states |

The route inventory and source-derived page specifications cover the current
GUI baseline. A versioned, framework-neutral contract now indexes those
documents and defines machine-readable dashboard and contact-search
representatives. Source-derived coverage is not product approval; runtime
values and unresolved behavior decisions remain explicit dependencies.

## Product review decisions

On 2026-12-02, the user confirmed they can approve these product decisions:

- The replacement GUI's desktop browser target is current Microsoft Edge and
  Google Chrome. This is a support target, not evidence that either browser
  passes testing; exact version, operating-system and device coverage remains
  to be specified.
- The accessibility target is WCAG 2.2 Level AA. Conformance, test scope and
  evidence for keyboard, screen readers, contrast and other criteria remain
  open.
- Fields, configurable regions and role-dependent behavior will be reviewed
  and approved page by page, starting with Dashboard. Neither the source
  baseline nor the synthetic prototype has been approved wholesale.

Initial decisions are recorded for
[Dashboard](./pages/dashboard.md#product-review-decisions),
[Contact](./pages/contact.md#product-review-decisions),
[Company](./pages/company.md#product-review-decisions),
[Property](./pages/property.md#product-review-decisions),
[Activity](./pages/activity.md#product-review-decisions),
[Requirement](./pages/requirement.md#product-review-decisions),
[Tenancy](./pages/tenancy.md#product-review-decisions),
[Instruction](./pages/instruction-pitch-referral.md#instruction-product-review-decisions),
[Pitch](./pages/instruction-pitch-referral.md#pitch-product-review-decisions),
[ConneXions/referral](./pages/instruction-pitch-referral.md#referral-product-review-decisions),
[Marketing Lists](./pages/marketing-reports-administration.md#marketing-list-product-review-decisions)
and [Reports](./pages/marketing-reports-administration.md#reports-product-review-decisions).
Detailed metrics, fields, permissions, workflows and other pages remain open.

## Canonical page specification

Each page document should describe:

1. route and entry points;
2. page title and environment context;
3. page regions, columns, tabs, accordions, and panels;
4. fields and controls;
5. initial data and lookup requests;
6. defaults and conditional visibility;
7. client-side validation;
8. server-side validation and commands;
9. loading, empty, warning, error, and success states;
10. dirty-form and navigation behavior;
11. refresh and route-reuse behavior;
12. role restrictions;
13. responsive and sizing rules;
14. source evidence.

## Source-of-truth hierarchy

When evidence conflicts, use this order:

1. rendered behavior verified in the existing application;
2. page template and style source;
3. page component and resolver logic;
4. shared control implementation;
5. generated API client and API/domain documentation;
6. existing vault summaries.

The vault should record the result and retain the source path for traceability.

## What can be generated from the parity specification

A replacement framework can be generated once the page documents contain:

- route and page metadata;
- a field/control schema;
- a validation schema;
- a layout schema;
- an interaction/state schema;
- API operation mappings;
- visual tokens and screenshot references where pixel parity is required.

The replacement should not reproduce Angular module boundaries, generated
client class names, or RxJS implementation details unless they are needed for
compatibility.

## Versioned contract

The contract instance is
[`specification/ui-contract.v1.json`](./specification/ui-contract.v1.json),
validated against
[`specification/ui-contract.schema.json`](./specification/ui-contract.schema.json).
It includes a route catalog, representative page contracts, runtime
dependencies, conditions, API operation references, localization keys, UI
states, design tokens, assets, and explicit approval/P4 status. The API
operation and schema baseline is the local-development
[OpenAPI v1 snapshot](./specification/openapi.v1.json); it is not a production
contract.

The schema and instance are framework-neutral. The small
[vanilla HTML portability proof](./prototype/index.html) is a contract consumer,
not a replacement product or a P4 target. Page-level product approval,
browser coverage details, and accessibility conformance remain pending.
