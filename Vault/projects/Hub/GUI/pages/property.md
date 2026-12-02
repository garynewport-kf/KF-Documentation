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

### Ownership panel and server reconciliation

This is a selected source trace of the shared Ownership add/edit panel and
its command handlers, not a complete contract for every entry point. The panel
selects an asset service for Property, Building, Development or Estate;
the nested contact-property component has additional context-specific
behaviour. Neither live saves nor authorization have been tested.

| Field or group | Client and server behaviour |
|---|---|
| Owners | The panel requires at least one contact or company. On create without an owner and outside sales activity, it opens a search-and-select dialog first; cancellation closes the panel. A preselected first owner is read-only in non-sales create. The command validator requires a non-empty owner collection and validates each party; the handler checks submitted contact, company and address IDs exist and rejects prospect-only contacts. |
| Property, division and type | When shown, the property card is editable on create and required unless creating a property. A new-property form contains address, division and property type; division is required on create and type is required. New properties initially use Residential; available property types are fetched by country and division, then filtered for excluded codes and, unless already selected, Unknown. A building linked to a development disables property-type change. Other asset creation and address rules still apply. |
| Ownership type | Required in the panel and command. Residential choices are Investment, Primary Residence and Secondary Residence; commercial choices are Investment and Owner Occupied. For an asset with an address, the handler also checks its division and the ownership type allowed for that division. |
| Valuation | The checkbox is hidden unless the client user has the Valuations Parent role. On normal create, or on update when security validation is not bypassed, the handler checks a valuation-role child when the valuation flag is being changed. Client visibility and this handler check do not establish the entire permission model. |
| Tenure and currency | Required in the details configuration and by the command; the handler checks both enum items exist. Details are hidden without an ownership type unless `forceShowFields` is set. When there is an activity and the ownership is current, the client limits tenure to Share of Freehold, Long Leasehold, Leaseholder and Freeholder; otherwise this configuration does not restrict tenure codes. On create, currency defaults from the country; residential Hong Kong defaults tenure to Leaseholder. |
| Dates and prices | The date controls receive today's date as an upper constraint and the sell date receives purchase date as a lower constraint; sell date is omitted in contact context. Sell price is rendered only with a sell date. The command permits absent dates, but supplied dates must be no later than the current UTC date, and purchase must not be later than sell. Supplied buy and sell prices must be non-negative. Client date-control semantics and timezone effects require runtime verification. |
| Contact address and consent | On create for a primary or secondary residence, the panel looks for contact owners missing the asset address. For each, it offers correspondence confidentiality, primary-address selection when its fetched contact-address result includes that contact, and consent controls when enabled for the user's business. Existing addresses can supply consent defaults. On the server, existing contact addresses at the asset address can be updated; new residential addresses require submitted address details and a primary/secondary residence type. The new address becomes primary when selected or when there is no current contact address. Company owners do not receive these contact-address operations. |

#### Overlap and save paths

- The overlap query ignores submitted valuation or not-current ownerships and
  compares only existing non-valuation, current-flag ownerships of the same
  asset and tenure. Missing endpoints use minimum/maximum dates. It returns
  the earliest overlapping ownership by purchase date, not a full list.
  The range comparison uses strict inequalities, so ranges meeting at an
  endpoint do not overlap. The command handler independently checks all
  relevant existing ranges, excluding the record being updated.
- When an unmasked overlap is shown, the normal asset context offers
  close-existing versus add-owner choices if there is a purchase date, the
  overlap has no sell date, and its purchase date is absent or not later than
  the entered date; otherwise it offers an add-owner checkbox. A masked
  overlap shows a warning without those options. Contact context uses a
  separate radio condition. Choosing add-owner deactivates the date, currency
  and price controls and the panel updates the existing ownership with the
  appended owners rather than creating a new one.
- On the create path, choosing close-existing sends its ID; the server sets
  that ownership's sell date to the new purchase date and its sell price to
  the new buy price before overlap validation. Create validation requires a
  purchase date for an overlap ID unless `IgnoreValidation` is set. The sales
  activity branch stores an overlap to close without showing the normal
  choice. Exact entry-point inputs and outcomes remain to be verified.
- The client uses `ignoreVersion` for create on an existing asset but not for
  update; the server otherwise checks the asset version. A create with a new
  property sends a nested property command. Ownership save can return
  portfolios proposed for removal when active-owner keys disappear; the UI
  asks which portfolios to remove and sends a separate removal request.
- Create closes the panel in observable finalization, including errors or
  completion without a selected portfolio. Update finalization emits an
  ownership-updated event even when no response has populated its model, then
  handles errors. The server saves ownership before subsequent contact-address
  work; transaction boundaries, error notifications, panel state and actual
  persistence after failures or modal cancellation are not established by
  this trace.

Source: `ownership-add-panel` and `ownership-add-details` components,
templates, configs and schemas; `ownership-error` template;
`common/models/commands/ownership/`; `Ownership/Commands/` validators;
`Ownership/CommandHandlers/OwnershipCommandHandlerBase.cs`,
`CreateOwnershipCommandHandlerBase.cs` and
`UpdateOwnershipCommandHandlerBase.cs`;
`Ownership/QueryHandlers/OverlappedOwnershipQueryHandler.cs`;
`Ownership/Providers/PortfolioRemovalProposalProvider.cs`;
`Common/Range.cs`; `PropertiesController.cs`.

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
