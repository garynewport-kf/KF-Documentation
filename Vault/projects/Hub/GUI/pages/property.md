# Property and asset pages

Visual evidence: [property search](Screenshots/Screenshot_Properties_Search.jpeg).

## Routes and entry points

- `/property/check` — pre-create checks.
- `/property/search` — property search.
- Property add/edit — create or update.
- Property view — profile and related records.
- Related hierarchy pages cover development, building, estate, phase, and
  portfolio records.

## Search page

The property search provides criteria, paged results, result navigation,
optional map/location behavior, and property preview/detail entry. The menu
also exposes recent properties.

## Add/edit page

The complete first-pass form contract is in
[core form specifications](./core-form-specifications.md#property-addedit).

### Header

- Page title changes between Add Property and Edit Property.
- Reference code is displayed.
- Agency type and property type are inline controls.
- Property type changes may require confirmation.
- Division-switch buttons appear when enabled.
- Address-readonly alert appears when the context prevents address editing.

### Main regions

- Location/address and alternative-address controls.
- Address verification and map.
- Property management.
- Commercial area/floor breakdown.
- Building breakdown on update.
- Development, building, and estate relationship cards.
- Dynamic property attributes.
- Material information accordion.
- Commercial accreditation and ESG accordion.
- Estate property list.
- Developer and manager selectors.
- Agent/company-contact selectors.
- Sticky Cancel and Save footer.

### Conditional behavior

- Configuration controls which sections exist.
- Commercial mode enables area, accreditation, and ESG behavior.
- Property type controls which attributes and child relationships are valid.
- Address country changes trigger validation and map behavior.
- Required sections are marked from runtime configuration.

### Selected field and nested-control reconciliation

This table is a partial source trace. The shared form dispatches to different
commands for Property, Development, Building and Estate; Property handler rules
below must not be assumed to apply to the other commands. Dynamic field
definitions depend on country and property type. See the
[shared address contract](../control-catalogue.md#address) for the nested
address fields and their configuration.

| Field or group | Client and server behaviour |
|---|---|
| Property type and division | Every local form configuration marks property type required. Property create/update command validation requires a non-empty property type and division, and a type definition for the submitted type, division and address country. The Property handlers additionally check that the type exists and reject a top-level type with children and the serviced-office type. These are Property command rules, not a complete list for other asset commands. |
| Country and address | Country is required in the shared client control. With no country, it initializes from the current user's default country when present. Country change clears address fields and location identifiers, reloads the configured address form, and the Property form clears the alternate address. When a type is selected, the Property form checks whether that type is available in the new country/division and asks for confirmation if not. Property create/update handlers validate both the main and any alternate address. |
| Address verification | On loading an existing property, the client makes the address read-only when it has a verification timestamp and the user is not a Data Administrator. The verification checkbox is disabled without that role. Property and Development update handlers reject changes to the main or alternate address under the same existing-verification and role condition. This does not establish authorization rules for every asset or endpoint. |
| Property management | The Property create/update handlers validate the submitted management company and contact IDs; a non-empty contact list must be unique. The Property command validator limits caretaker and secondary contact details to 4,000 characters. These checks do not by themselves establish that a company or contact is required. |
| Attribute form and values | The form loads attribute definitions for the selected property type and country, including label, type, precision, enum and material-information metadata. The component matches existing values by attribute name, removes values not present in the returned definition list, and filters excluded enum options for UK residential. The Property command sends attributes with values; multi-valued enum and property-type selections produce separate entries. Empty attribute collection does not trigger the Property command's per-value validator. |
| Attribute value types | For each submitted Property attribute, `attributeId` and `valueTypeId` are non-empty. Boolean, date, enum and string types require their corresponding value; string is at most 256 characters. Number is required and normally non-negative, except EPC Rating Number permits down to -50; configured precision is checked. Percent is 0–100 inclusive. Kilonewtons and Megawatt require a value greater than zero and checked precision. |
| Attribute ranges and units | Number ranges require at least one endpoint; supplied endpoints are non-negative, ordered when both exist, and precision-checked. Land/living area unit ranges likewise require at least one endpoint, require non-negative values and non-empty unit IDs, and when both exist require matching units and ordered values; precision is checked. A single number-with-area-unit value requires its object and unit ID and a non-negative value. Other mapper checks still apply. |
| Characteristics | The UI passes type and country to the characteristic selector and clears hidden selections before save. For Property commands, submitted IDs must be non-empty and unique; each optional text is at most 200 characters. The domain validators require characteristics to exist, be enabled, and belong to the configured group for type and country, and reject non-whitespace text when the characteristic does not allow display text. Parent characteristics may be copied before domain validation. |
| Floors and areas | The floor editor appears in commercial context when area breakdown is configured. Property command validation applies only when floors are supplied: each floor requires a name of at most 128 characters and a non-empty area list. Each area name is at most 128 characters; size is required, positive and has a non-empty unit ID. If minimum size is supplied, it must be positive, have a non-empty unit ID, and be strictly less than size. The client also checks area sizes before save; this does not establish identical unit or rounding rules. |

The shared form's Development-specific manager, office, agency and agent
configuration is reconciled separately in
[property asset pages](./property-assets.md#development-form-variants).
[Building and Estate reconciliation](./property-assets.md#building-form-and-floor-reconciliation)
covers selected commands and relationship controls. All dynamic attribute
definitions, remaining mapping checks, other nested controls and live API
behaviour remain unverified.

Source: `property-add-edit` component, template, config and schema;
`common/models/commands/property/create-or-update-property-command.ts`;
`Property/Commands/PropertyCommandBaseValidator.cs`,
`PropertyAttributeValuesValidator.cs`, `CreateOrUpdateFloorValidator.cs`,
`CreateOrUpdateAreaValidator.cs`, characteristic validators and
`Property/CommandHandlers/CreatePropertyCommandHandler.cs` and
`UpdatePropertyCommandHandler.cs`; `PropertyAttributesQueryHandler.cs`;
`Common/BusinessValidators/AddressValidator.cs` and attribute validators.

## View page

The property view combines summary, address/map, hierarchy, ownership,
activities, attachments, marketing/publication, units, tenancies, and related
records. Child pages preserve the selected property context.

## Validation and navigation

- Property add/edit is protected by dirty-navigation handling.
- Shared form validation runs before `preSave`.
- Address, property-type, country, hierarchy, and attribute validation can
  prevent save.
- Property view resets when its route parameter changes.

## Product review decisions

On 2026-12-02, the user confirmed these high-level decisions for the
replacement Property pages:

- Retain search, paged results, preview/detail and context-dependent
  map/location behavior.
- Retain pre-create checks and context-configured form sections and
  validation.
- Retain the documented hierarchy, ownership, activity, attachment and
  tenancy views, subject to permissions.

These decisions do not approve every field, permission or exception path, or
approve related asset pages separately. Runtime configuration, map services,
validation details and production behavior still need review and verification;
the synthetic prototype does not enforce production access rules.

## Source evidence

`src/app/property/`, `src/app/development/`, `src/app/building/`,
`src/app/estate/`, `src/app/phase/`, `src/app/portfolio/`, and shared asset
controls.
