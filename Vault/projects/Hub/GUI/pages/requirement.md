# Requirement pages

Visual evidence: [requirement search](Screenshots/Screenshot_Requirements_Search.jpeg),
[requirement create](Screenshots/Screenshot_Requirements_Create.jpeg), and
[requirement reports](Screenshots/Screenshot_Requirements_Reports.jpeg).

## Routes and entry points

- `/requirement/search` — requirement search.
- `/requirement/savedSearches` — saved searches.
- `/requirement/add` — quick create/add.
- Requirement add/edit — full form.
- Requirement view — detail, matching, applicants, and progression.

The requirement menu exposes Search, Saved Searches, Create, and Reports.

## Search page

The search experience provides criteria, paging, result tables, saved searches,
matching/progression entry points, and detail navigation. It supports
residential and commercial requirement contexts.

## Add/edit page

The first-pass field and section contract is in
[core form specifications](./core-form-specifications.md#requirement-addedit).

### Header controls

- Agency type.
- Requirement type.
- Conditional tenure.
- Requirement status.
- CDD status and next CDD action in update mode.
- Currency and visibility/confidentiality.
- CDD-document visibility, do-not-match, auto-match, represented,
  confidential, and NDA flags.
- Conditional NDA expiry date.

### Main sections

- Applicants.
- Representatives and project.
- Agents and sub-agents.
- Negotiators and departments.
- Client-services referrals.
- Responsible-for-administration and responsible-for-deal.
- CDD team member.
- Financials, fees, comments, fee splits, and introducers.
- Basic/additional information.
- Rent, budget, price, location, and property details.

### Selected field and nested-control reconciliation

The following is a **partial source trace**, not an exhaustive field contract.
Create/update handlers run the configured attribute validator for the selected
requirement type. Its field rules are skipped when the resolved field is
UI-hidden, read-only or API-hidden. The Angular full form and quick create
reload metadata using the current command; configuration, parent sections and
other validators must all be considered. Metadata defaults below are not
proof that a value is applied to the model.

| Field or group | Configuration and client/server behaviour |
|---|---|
| Agency and type | Agency and requirement type are required in create/update field definitions; type is read-only on update. Create metadata defaults agency to Knight Frank and allows Knight Frank, Third Party, Joint and Unrepresented; residential update allows the first three. |
| Description, buying reason | For Residential Purchase, each is required unless at least one selected country belongs to the International country pack. Description has a 25,000-character server text limit. Buying reason's definition and mapping should not be generalized to unmapped types. |
| Countries, property types | Countries are required for both residential types. Property types are required for a non-commercial type if a selected country belongs to the GB pack, or a selected country belongs to the MENA pack and agency is not Third Party. Pack membership uses **any** selected country, not all. |
| Residential Lettings rent | The rent control maps six weekly, monthly and yearly minimum/maximum fields. Each is required and positive, and each minimum must not exceed its matching maximum; weekly minimum and maximum must respectively convert to the monthly values. The shared period control binds these six model fields. |
| Residential Purchase price | Minimum and maximum are required; minimum must be non-negative and no greater than maximum. The price-range control binds both fields. |
| Residential Lettings dates, hotness and let length | Earliest and latest move-in dates are required; hotness is required and create metadata defaults it to Warm. Let length is required when a selected country is in the GB pack: allowed values are Short and Long. Otherwise Any is also allowed and is the metadata default. Furnishing permits Furnished, Unfurnished, Part Furnished and Optional. |
| Commercial occupancy budgets | Letting and Any map rent per area and annual rent; Purchase and Any map annual price. Investment also maps annual price. Per-area minimum and maximum are required for Letting when any country is in the MENA pack and agency is not Third Party; annual price minimum and maximum are required for Purchase or Investment under that same predicate. Configured values must be positive and ordered, and per-area values use unit validation and matching-unit rules. Annual rent has no required predicate in this field definition. |
| Commercial Occupancy Any budget client check | For a non-Third-Party agency with a client Middle East country selected, the shared client validator expects a complete min/max pair in at least one of per-area rent, annual rent or annual price. If either endpoint of a pair is present, the controls receive `otherValueIsRequired`. This client cross-field check is distinct from the server predicates above; other server validators and live parity are not established. |
| Timing type and children | Mapped to commercial occupancy create/update. No type requires all four quarter/year children empty in the separate server timing validator. Year requires minimum year only; Quarter requires minimum quarter and year only; QuarterRange requires both quarters and years and an ordered range. Quarter IDs must be valid; configured years are non-negative and max year is at least min year when selected for attribute validation. The quarter fields have Q1 metadata defaults. The separate timing validator is called by both handlers, independently of attribute field-state skipping. |
| Auto-match | The create/update field is API-hidden unless countries include GB, the requirement is residential, the current user's business name matches the configured Knight Frank LLP name, agency is not Third Party and status is Active. Details use a different predicate: UK, residential and LLP only. This is a business-name check, not a role check. |
| Location controls | Country is mapped for create/update. Postcodes are API-hidden if the managing department does not use postcodes; cities are API-hidden when it does. Shapes are API-hidden when neither postcode use nor a MENA department applies. No departments defaults postcode use to true. The MENA department lookup uses configured country codes, distinct from the country-pack test. |
| Client location check | When the relevant Shapes, Search Areas and postcode-or-city configuration entries exist, the shared validator requires postcode, selected area or drawn area for a UK residential requirement. Otherwise, a non-Third-Party Middle East requirement needs a selected or drawn area. UK residential takes precedence when both conditions hold. The complete server equivalent remains unverified. |

Source: `RequirementControlsConfiguration.CreateUpdate.cs`, `.cs`,
`.ResidentialLettings.cs`, `.ResidentialSales.cs`, `.CommercialAgency.cs`,
`.CapitalMarkets.cs`; `Common/BusinessValidators/TimingValidator.cs`;
`requirement-add-edit` and `quick-create-requirement/create-requirement-base`.
The codebase contains additional validators, nested party and fee controls,
and other variants that are not covered by this table.

## Matching and progression

- Search and select matching activities.
- Use automatic or manual matching.
- Manage applicants and representatives.
- Create and schedule viewing tours.
- Link or create instructions.
- Progress requirement status after server validation.

## Validation and navigation

- Save validates the form, fee splits, location, and budget.
- Required applicant, agent, sub-agent, and other sections are configuration
  driven.
- CDD warnings appear in the page header.
- Requirement status validation can require notes or other status panels.
- Requirement add/edit routes use dirty-navigation protection.
- Requirement search/view routes use route-reuse rules.

## Product review decisions

On 2026-12-02, the user approved retaining the documented high-level Requirement
flow: search and saved searches, configurable forms, and matching and
progression with server validation.

Detailed fields, permissions, workflow rules and exception paths remain open
for review. The synthetic prototype is not production behavior.

## Source evidence

`src/app/requirement/`, shared matching/viewing-tour components, and
`src/app/common/modals/requirement-state-validation-modal/`.
