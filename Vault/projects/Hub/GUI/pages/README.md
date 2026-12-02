# Page parity specifications

This directory is the page-by-page specification for reproducing the current
Hub GUI. Contracts are organized by user-facing domain rather than Angular
module.

## Recommended reading order

1. Start with the [route inventory](./route-inventory.md) for routes, page
   families, and source entry points.
2. Check [P1 page-contract coverage](../p1-page-contract-coverage.md) and the
   [P2 field catalogue](../p2-field-catalogue.md) for cross-page coverage.
3. Use the [core form specifications](./core-form-specifications.md) for
   shared form families, then open the domain page below.
4. Consult the [control catalogue](../control-catalogue.md) and
   [interaction and validation matrix](../interaction-validation-matrix.md)
   for reusable controls and cross-domain behavior.

## Page index

### Workspace and business relationships

| Page | Coverage |
|---|---|
| [Dashboard](./dashboard.md) | Dashboard widgets, drill-downs, calendar, tasks, and notifications |
| [Contact](./contact.md) | Contact search, duplicate check, create, edit, view, and relationships |
| [Company](./company.md) | Company search, create/edit, view, and related lists |

### Property and asset records

| Page | Coverage |
|---|---|
| [Property](./property.md) | Property search, add/edit, hierarchy, attributes, and view |
| [Property asset pages](./property-assets.md) | Development, building, estate, phase, and portfolio screens |
| [Tenancy](./tenancy.md) | Tenancy search, form, progression, renewal, and view |

### Work and transaction workflows

| Page | Coverage |
|---|---|
| [Activity](./activity.md) | Activity search, context-sensitive forms, state changes, and view |
| [Requirement](./requirement.md) | Requirement search, form, matching, and progression |
| [Offer](./offer.md) | Offer add/edit, view, preview, and status behavior |
| [Instruction, pitch, and referral](./instruction-pitch-referral.md) | Search, edit/view, and action-card workflows |

### Marketing and administration

| Page | Coverage |
|---|---|
| [Marketing lists, reports, and administration](./marketing-reports-administration.md) | Marketing-list, report, administration, and configuration screens |

### Cross-cutting routes and references

| Document | Coverage |
|---|---|
| [Quick create, preferences, and outcomes](./quick-create-preferences-outcomes.md) | Cross-domain creation, user preferences, and route outcomes |
| [Core form specifications](./core-form-specifications.md) | First source-derived field and section pass for Contact, Property, Activity, Requirement, and Tenancy forms |
| [Control catalogue](../control-catalogue.md) | Framework-neutral reusable control contracts |
| [Interaction and validation matrix](../interaction-validation-matrix.md) | Cross-domain lifecycle, validation, state, and feedback behavior |
| [Route inventory](./route-inventory.md) | Application routes, page families, and source entry points |
| [P1 page-contract coverage](../p1-page-contract-coverage.md) | Coverage matrix for routed page responsibilities and interaction surfaces |
| [P2 field catalogue](../p2-field-catalogue.md) | Source-derived field families, conditions, and validation rules |

## Page specification status

| Area | P0 route | P1 structure | P2 field/validation | P3 sizing/visual | P4 rendered comparison |
|---|---:|---:|---:|---:|---:|
| Dashboard | Yes | Yes | Yes* | Yes* | Pending |
| Contact | Yes | Yes | Yes* | Yes* | Pending |
| Company | Yes | Yes | Yes* | Yes* | Pending |
| Property/assets | Yes | Yes | Yes* | Yes* | Pending |
| Activity | Yes | Yes | Yes* | Yes* | Pending |
| Requirement | Yes | Yes | Yes* | Yes* | Pending |
| Tenancy | Yes | Yes | Yes* | Yes* | Pending |
| Offer | Yes | Yes | Yes* | Yes* | Pending |
| Instruction/pitch/referral | Yes | Yes | Yes* | Yes* | Pending |
| Marketing lists | Yes | Yes | Yes* | Yes* | Pending |
| Reports | Yes | Yes | Yes* | Yes* | Pending |
| Administration/configuration | Yes | Yes | Yes* | Yes* | Pending |
| Development/building/estate/phase/portfolio | Yes | Yes | Yes* | Yes* | Pending |
| Quick create/preferences/outcomes | Yes | Yes | Yes* | Yes* | Pending |

`Pending` means the source has not yet been converted into a stable vault
contract. It does not mean that the source feature is absent.

For P2, `Yes*` means field families and configuration/API dependencies are
catalogued; it does not mean every conditional field, requiredness rule,
default or role variant has been extracted. The
[P2 catalogue](../p2-field-catalogue.md#traced-form-conditions) records
selected traced conditions and the remaining completeness boundary.

Dashboard P2 now includes the source-derived role/service-line rules, layout
editing behavior, runtime option dependencies, and the live authenticated
widget-editor observation in [dashboard.md](./dashboard.md). Product approval,
accessibility/browser coverage and conformance, and P4 comparison remain pending.

For P3, `Yes*` means the shared visual contract and the applicable
page-family layout contract are complete, with supplied screenshot references
where available. Rendered comparison remains P4.

## Required page document format

Every page document should use the following sections:

```text
# Page name
## Route and entry points
## Page regions and navigation
## Tabs, panels, dialogs, and child screens
## Fields and controls
## Defaults and conditional visibility
## Validation and error messages
## Commands and API operations
## Loading, empty, and refresh states
## Dirty navigation behavior
## Layout and responsive rules
## Source evidence
```

## Extraction rule

Field names and labels must be captured from the page template, component,
shared control configuration, translation key, and resolver/configuration
source. A field should not be documented as required merely because it appears
on screen; the requirement must be evidenced by configuration, validation code,
or server validation.
