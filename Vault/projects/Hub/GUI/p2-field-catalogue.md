# P2 field catalogue

This is the source-derived field catalogue for the replacement. Angular
schema objects are treated as field metadata, not as implementation details.
Where a value is supplied by runtime configuration or the API, the catalogue
records that dependency rather than inventing a static value.

## Field metadata contract

Each field is represented by:

```text
id
form
field
control
translation
value type
lookup/enum source
default
visible when
enabled when
required when
client validation
server validation
role/context dependency
```

## Source schema field families

### Activity

The shared activity schema contains the following field families:

- source, disposal type, status, status panel, selling reason;
- source description, key number, extranet, pitching threats, access
  arrangements, comments, letting comments, transaction explanation;
- valuation, agreed price, quoted price, capital value, rates, rent,
  service-charge, ground-rent, parking, purchase-cost, discount, yield, and
  fee fields;
- heads-of-terms, surrender, anticipated exchange/completion, instructed,
  marketed, income, last refurbishment, lease commencement/expiry,
  regear, advice, break, and completion dates;
- agency, grade, lease, build, furnishing, condition, service-line, sale
  type, occupational profile, purpose, asset type, and activity type;
- agents, sub-agents, vendors, tenants, purchasers, purchaser agents,
  landlords, developer, development manager, referrals, introducers,
  departments, and responsible users;
- property type, area, land area, floor/area breakdown, search areas,
  shared facilities, key holder, alarms, HMO, serviced property, and
  property details;
- visibility, confidentiality, NDA/expiry, matching, resale, pipeline,
  auto-match, publication, marketing, and portal controls;
- commercial space, unit mix, gearing, WAULT, lease terms, disregards,
  rent-free periods, equivalent yields, and head-lease fields.

Canonical source: `src/app/activity/activity-add-edit-common/`
`activity-add-edit-common.schema.ts`, plus service-line schemas and activity
view/marketing schemas.

### Requirement

The requirement schema explicitly includes:

- requirement type, referral, description, responsible for deal, selling
  property;
- rent, price, budget, yield, timing, lease length, tenure, furnishing,
  property type, characteristics, sector, nationality, and tenant type;
- source, source description, buying reason, current situation, move reason,
  move description, best property seen, current position/location, and project;
- hotness, potential client, selling/buying position/status, selling agent,
  financial-services status, new build, deal structures, single-let,
  Sharia, mortgage, and matching flags;
- agent, sub-agent, applicants, representatives, relocation agent,
  postcodes, cities, countries, map shapes, search areas, and addresses;
- currency, visibility, confidentiality, NDA/expiry, fee, fee comment,
  introducers, responsible administration, CDD team/status/action;
- requirement status and status-validation panel.

Canonical source: `src/app/requirement/requirement-add-edit/`
`requirement-add-edit.schema.ts`, the component, helpers, and status modal.

### Tenancy

The tenancy schema explicitly includes:

- agency, currency, deposit, holding deposit, confidentiality, inactive,
  fallen-through, lease-advisory, NDA, represented, visibility;
- sign-off manager, progressor, financial negotiator, safety consultant,
  property manager, and EOT coordinator;
- agents, sub-agents, tenants, landlords, introducers, and head lease;
- repairing obligation, alienation provision, inside-act, agreement type,
  management type, churn risk, information quality, and renewal options;
- comments, fall-through, key-holder, inventory/check-in, safety,
  agreement, progression, special-rent, special-terms, source, and
  important-information notes;
- search areas, agreed rent, rent period/frequency, lease dates, duration,
  completion, area breakdown, property-size range, parking, keys, and
  authorisation;
- fee splits, management/renewal fees, landlord/tenant fees, credit
  reference, TDS administration, right-to-rent, inventory, ad-hoc and bank
  charges;
- furnishing, pets, referencing, right-to-rent, payments, check-in
  inventory, future-plan fields, and CDD document visibility.

Canonical source: `src/app/tenancy/tenancy-edit/tenancy-edit.schema.ts` and
the tenancy progression, renewal, termination, review, and paperwork schemas.

### Contact, company, property, offer, instruction, pitch, referral,
marketing-list, administration, configuration

These domains use the same shared schema families and page-specific
configuration:

- text/textarea;
- date/date range;
- number/percentage;
- price/fee/period/range;
- enum/radio/combo;
- typeahead/resource selector;
- address/area/map;
- users/departments/negotiators;
- contact/company/property/requirement/activity relationships;
- status/state-change;
- attachment/document/portal visibility;
- notes, communications, appointments, and attendees.

The page contracts identify the fields and sections, while the shared control
schemas define their type, lookup, validation, and event contract.

## Conditional rules

The source-derived conditions include:

- NDA expiry only when NDA is selected;
- CDD fields only in applicable update/role/configuration contexts;
- commercial/residential requirement fields change by requirement type;
- tenancy labels and relationship behavior change by commercial,
  agreement-type, lease-advisory, managed, and activity context;
- activity controls change by service line, activity type, agency, asset type,
  and status;
- property controls change by agency type, division, property type, and
  configured feature sections;
- relationship add buttons can be hidden when an existing activity or
  workflow state makes the relationship immutable;
- status panels and required fields are determined by server state validation.

### Traced form conditions

These are source-derived rendering gates, not product approval. A parent
section gate and the shared control's runtime configuration can further
restrict a control. Visibility alone does not establish requiredness.

| Page and field/section | Source-derived condition |
|---|---|
| Contact create: fair-processing notice | Rendered outside the Middle East user context; the contact-consent control is separately gated by contact-consent mode. |
| Company create/edit: holding company | The holding-company section is rendered for non-funds; the edit form places the verified-KF-entity control in that section. Company CDD validity sections in edit are gated by CDD team membership. |
| Property add/edit: agency type, external address, estate properties, developer, manager, and estimated completion date | Each is gated by its corresponding `config` entry. Agents are nested inside the configured manager section. |
| Property add/edit: area and building breakdown | Area breakdown requires commercial context and `config.areaBreakdown`; building breakdown requires update mode and `config.buildingBreakdown`. |
| Property add/edit: division switch | In create mode it is disabled for a building linked to a development; in update mode it is disabled for a development. Other create/update cases enable it. |
| Activity add/edit: main form, NDA expiry | Main form requires an activity property type and configuration. Within the configured header, NDA expiry is rendered when `activity.isNda` is true; its control also receives configuration. |
| Activity add/edit: match and pipeline flags | Development pipeline, include-in-matches, exclude-from-auto-matches, resale and relet controls are each gated by their configuration entry. |
| Requirement add/edit: tenure | Requires configuration and either (a) budget price per annum, minimum lease remaining, net initial yield or WAULT configured and a commercial-investment or non-commercial type, or (b) commercial-agency type with budget rent, budget rent per annum or budget price per annum configured. |
| Requirement add/edit: NDA and matching flags | NDA expiry is rendered when `requirement.isNda` is true and also receives its runtime configuration. Do-not-match, auto-match, confidentiality and CDD-document visibility controls are separately configuration-gated. |
| Requirement add/edit: applicants and fees | Applicants use different placement for residential purchase versus other requirement types, gated by `requirement_Applicants`. The fee value/comment section is placed separately for residential purchase versus other types, and requires at least one of the corresponding configuration entries. |
| Tenancy edit: landlord future plans | Inside the non-commercial basic-information section, future plan, confirmation date and note are shown in edit mode when their respective schemas exist; each control also receives its configuration. |
| Tenancy edit: relationship fee splits | Agent, department and sub-agent split sections require both the corresponding non-empty relationship list and the relevant configuration entry. |
| Offer add/edit: amount | Inside the visible offer-details section, configured minimum without maximum uses a single amount control; configured minimum and maximum use a range control. |
| Instruction edit: framework and CDD reason | Framework type appears when the public-sector-client answer is Yes; framework name appears when the framework type is Yes. CDD-not-required reason appears for Not Required or Sanctions Only due-diligence levels. Each control also receives configuration. |
| Pitch edit: create-instruction action | The action is available when the selected pitch result equals the Successful result; otherwise the ordinary Save button is rendered. |
| Referral edit: registration instruction | With the history section present, the mode selector requires an active registration-system configuration and a system other than Working Life/SAP or Other. Instruction selection appears for Working Life/SAP or entity mode outside Other; the reference input appears for non-SAP text mode or Other. System availability also gates the system selector. |
| Referral edit: fee split agreed | Requires the referral fee-split helper to permit it and either a selected linked instruction or a populated visible reference. |
| Marketing List edit: subscription label | The publication-event subscription label is rendered when the list has a publication-event name. |
| Reports: viewer | The report iframe is rendered only when a report path URL exists and the iframe has not been disposed. |
| Preferences: Activity sort and Tenancy notifications | Activity search sort preference is rendered for residential users; the Tenancy progression notification section is rendered when its configuration is not hidden. Controls still use their schemas and configuration. |

Sources: `contact/contact-add/contact-add.component.html`;
`company/company-add/company-add.component.html` and
`company/company-edit/company-edit.component.html`;
`property/property-add-edit/property-add-edit.component.html` and
`.component.ts`; `activity/activity-add-edit-common/activity-add-edit-common.component.html`;
`requirement/requirement-add-edit/requirement-add-edit.component.html` and
`.component.ts`; `tenancy/tenancy-edit/tenancy-edit.component.html`;
`offer/offer-add-edit/offer-add-edit.component.html`;
`instruction/instruction-edit/instruction-edit.component.html`;
`pitch/pitch-edit/pitch-edit.component.html` and `.component.ts`; and
`referral/referral-edit/referral-edit.component.html` and `.component.ts`;
`marketing-list/marketing-list-edit/marketing-list-edit.component.html`;
`report/report-view/report-view.component.html`; and
`preferences/preferences.component.html`,
all under `src/app/` in the Angular source.

### Traced field configuration and transitions

The following describes the cited client configuration, not the complete
server-validation contract. `buildFieldConfig()` starts with `active=true`,
`hidden=false`, `required=false` and no default value; an override, parent
template, child control or subsequent config merge can change the effective
behavior. `buildEmptyFieldConfig()` instead removes the initial properties
for merging and must not be interpreted as providing those defaults.

#### Contact and contact management

| Field | Configuration or transition |
|---|---|
| Title, first name, last name | Title and last name are required; first name is not required by this config. Create capitalizes first and last names; edit passes capitalization off. |
| Salutations | Formal, semiformal and envelope are required by the shared config; informal, personal and default salutation are not. Create initializes default salutation to Semiformal; edit sets it to Semiformal only when missing. Parent rendering still applies. |
| Alternate name | Alternate title and last name are required in the alternate-name config; alternate first name is not. These rules apply when that editor is used, not as evidence that an alternate name must always be supplied. |
| Fair-processing notice | Required by shared config with runtime allowed codes. The create template renders it only outside the Middle East user context; edit passes an empty allowed-code list, so its effective options require separate control/runtime verification. |
| CDD and FCTP warning flags | Shared config hides both unless passed System Administrator or CDD Team Member. Create passes `false` for both role arguments, so hides them even for those roles; edit passes the current role checks. Parent gates can further restrict display. |
| Lock to negotiators | The config hides the checkbox unless the current user's department has `isLockingContactsToNegotiator`. Create refresh sets the model value to that department flag. This is a department setting, not a general role permission. |
| Phone or email | Create and edit form-level validation requires at least one non-empty phone or email for a Middle East user; the same validator returns true outside that context. Other per-control and server validation still applies. |
| Management relationship type | Required in its config, hidden when the parent requests it and inactive when key relationship is selected or the editor is disabled. Selecting key or target sets the type to Active Management. |
| Management review/call date | Required unless the relationship type is Inactive or the contact has current activities or requirements. The editor can also be disabled by its parent. |
| Key and target relationship statements | Each statement is visible and required when its corresponding checkbox is selected; both controls are inactive when the editor is disabled. |
| Faded and will-fade dates | Faded date is hidden when the relationship is not in edit mode, determined by presence of a contact ID. Will-fade visibility is passed by the parent; quick-create explicitly hides it. |

Quick-create has its own config and must not be inferred from the full
create/edit form:

| Field | Quick-create configuration or transition |
|---|---|
| Identity and salutations | Title, last name, formal, semiformal and envelope salutations, and contact types are required; first name is optional. First and last names are capitalized. |
| Profession | Profession is shown and required for Professional contact type. Profession text is shown when that type and Other profession are selected; its required flag follows Other selection. |
| Phone types | Home phone is configured visible for Individual, Personal and Referral Instruction types; business phone for Professional, Supplier/Contractor and Referral Instruction types; mobile phone has no contact-type hide rule in this config. |
| Email and phones | For a new non-Middle-East contact, email is required when the selected fair-processing notice is Email to Contact. For a Middle East user with no business phone, mobile phone or email, the config marks those three controls required; form-level validation checks that at least one of those values is present. Unlike the full form, this check does not count home phones. This does not establish how the nested controls resolve those flags. |
| Lock to negotiators | Visibility and the refreshed model value follow the same department flag described above. Most other quick-create config entries receive the `isActive` argument; the lock entry does not. |

Sources, relative to `src/app/`: `common/attributes/field-config.ts`;
`contact/common/contact-add-edit.config.ts`;
`contact/contact-add/contact-add.component.ts`, `.component.html` and
`contact-add-base.component.ts`; `contact/edit/contact-edit.component.ts` and
`.component.html`;
`contact/contact-management-relationship/contact-management-relationship-edit/`
`contact-management-relationship-edit.config.ts` and `.component.ts`;
`contact/quick-create-contact/quick-create-contact.config.ts`, `.component.ts`
and `.component.html`.

#### Company

| Field | Create and edit configuration |
|---|---|
| Name | Required in both. On edit it is active only for System Administrator or Company Data Administrator. |
| Category | Required in both. |
| Type | Hidden from non-System Administrators in both; edit additionally sets active from `company.isCompanyTypeEditable`. |
| Client-care status | Active only for System Administrator or BDU Team Member in both. |
| Validity | Edit config makes it active only if the company is not valid and the user is System Administrator or Company Data Administrator; the edit template's CDD section has its own gate. |
| CDD and FCTP warning flags | Edit config hides them unless System Administrator or CDD Team Member. |
| Verified KF entity | Edit config shows it only for a KF child entity and a Company Data Administrator or System Administrator; it is also inside the non-fund holding-company section. |
| Subject to annual review | Edit config makes it active only for a CDD Team Member. |

Sources: `company/company-add/company-add.config.ts`;
`company/company-edit/company-edit.config.ts` and `.component.html`.

#### Property and development

The property config is rebuilt when property type or agency type changes.
The branch is selected from the property-type code; the fallback is the
ordinary property branch, including when no type is selected.

| Branch | Fields and config rules |
|---|---|
| All branches | Property type is required. External-address config exists only without a property ID. Characteristics is configured; actual controls remain subject to parent and child gates. |
| Development | Agency type is required, allows Sole, Joint and Multiple, and has Sole as the config `defaultValue`. Manager and offices are required; agents config exists and is required for Joint or Multiple only. Developer and estimated completion date use base config. |
| Building, residential or commercial | Configures attributes, development relationship and building breakdown. The breakdown template also requires update mode. |
| Estate, residential or commercial | Configures attributes and an estate-property list restricted to Property asset type. |
| Ordinary-property fallback | Configures attributes, area breakdown and development, building and estate relationship cards. The area-breakdown template also requires commercial context. |

The agency `defaultValue` is config metadata; its application to a model and
the behavior of all nested controls have not been independently established.
Sources: `property/property-add-edit/property-add-edit.config.ts`,
`.component.ts` and `.component.html`.

#### Activity and Tenancy rent

| Flow | Source-derived requiredness transition |
|---|---|
| Activity common add/edit | When both quoting rent configs exist, the component captures the original required flags. If either original pair has both min and max required, each per-annum min/max is required when either non-per-annum value is null, and each non-per-annum min/max is required when either per-annum value is null. The same algorithm is used for agreed rent. It runs on configuration setup and relevant value changes; it is not a universal rule for other activity implementations, e.g. Capital Markets has an empty `setRentValidationConfig`. |
| Tenancy edit | On `onAgreedRentChanged`, if the per-area config exists, both per-area min/max are required for non-third-party agency when either value is present or annual agreed rent is null. If annual rent config exists, annual rent is required for non-third-party agency when either per-area value is null. For third-party agency these flags are set false by this handler. Annual-rent changes reload configuration separately, so this handler alone is not a complete initialization or server invariant. |

Sources: `activity/activity-add-edit-common/activity-add-edit-common.component.ts`;
`activity/activity-add-edit/activity-add-edit-base.component.ts`;
`activity/activity-edit-capital-markets/activity-edit-capital-markets.component.ts`;
`tenancy/tenancy-edit/tenancy-edit.component.ts` and `.component.spec.ts`.

#### Instruction, referral, marketing list and preferences

| Page and field | Configuration or transition |
|---|---|
| Instruction billing | The merge defaults mark client contacts and billing contact required; billing contact is inactive when billing is the same as client. Invoice address is required when company invoice is selected. Billing contact type is required, and allowed options depend on company and initial invoice selection. These are merge overrides, not a complete standalone config. |
| Instruction framework | Public-sector answer has config default No; framework type has config default Don't Know. The existing template gates framework and framework name separately as described above; actual model default application remains to be verified. |
| Referral referrer and service line | Merge defaults hide on-system referrer when off-system referrer is selected, hide off-system fields when an on-system referrer exists, and set service-line requiredness from `helpIdentifyRecipient`. Effective state also depends on the initial config and merge. |
| Marketing List edit | Name, send type, salutation, type, department and owner are required by the edit config; editors are not. Lock is hidden unless the permission helper permits locking or the list was initially locked. On update, a newly locked value is retained only when the user can lock; an initially locked list is handled separately. Exact role evaluation remains in the permission helper. |
| Preferences | For residential users, a missing default activity sort is initialized to Life Cycle Status; non-residential users are not initialized by that method. A missing callback frequency is initialized to Two Weeks From Today. |

Sources: `instruction/instruction-edit/instruction-edit.config.ts`;
`referral/referral-edit/referral-edit.config.ts`;
`marketing-list/marketing-list-edit/marketing-list-edit.config.ts` and
`.component.ts`; `preferences/preferences.component.ts`.

### Selected client/server validation reconciliation

The API registers MediatR handler decorators that invoke registered Fluent
validators before the handler; handlers also invoke business validators and
mappers. The API exception filter maps Fluent and business validation
exceptions to HTTP 400, and entity-not-found exceptions to HTTP 404. These
are source observations, not live API verification; a save can fail elsewhere
and a client-side restriction is not a substitute for server enforcement.

| Form/field | Client versus server evidence |
|---|---|
| Contact title and last name | Client full-create config requires both. Its title lookup has a 128-character query limit, but the typeahead uses it to filter suggestion requests rather than as an input-length validator. Create command requires title, length 1–128, only when `IsProspect` is false; it requires last name, length 1–128. Update requires both, length 1–128. Server handlers additionally reject certain changed joint titles for UK users. |
| Contact salutations | Client config requires formal, semiformal and envelope, and initializes a default selection. Both command validators require `DefaultSalutationId` not null and apply length 1–128 to formal, semiformal and envelope, but do not add `NotEmpty` for those three. Length validation alone is not evidence that null is rejected. Create handler checks that a supplied default ID is a Salutation enum item; trace remaining edit and control behavior separately. |
| Contact alternate names | Client alternate-name editor config requires title and last name. Both server commands require them when any alternate first name, last name or title is non-empty; each alternative field has a maximum length of 128. |
| Contact phone/email | Full form requires at least one populated phone or email for a Middle East user; quick-create's check counts business/mobile phones and email, not home phones. Both command validators require non-null phone and email collections and validate each supplied item; create additionally requires empty item IDs. The handler's duplicate validator does not itself require either collection to be non-empty. Other validators may impose additional requirements. |
| Contact fair-processing notice | Create handler checks the ID against four allowed notice values. For Email to Contact it requires a non-empty **primary** email, irrespective of the Middle East client context; the client quick-create condition alone is therefore not the complete server rule. Update flow must be traced separately. |
| Contact management review date | The UI requires it except for Inactive or current activities/requirements. On create/update the server's date validator skips the review-date check if both date and type are unchanged; otherwise an Inactive relationship must have no review date, a missing date is rejected unless there are current activities/requirements, and a supplied date must not be in the past. Create handler additionally requires a management relationship. |
| Contact domicile | Both handlers call the server domicile validator. A UK domicile requires a region; a region is rejected for a country that is neither UK nor in the configured Middle East country list. Country/entity and region/enum existence are separately checked when applicable. Client visibility and allowed choices remain to be reconciled. |
| Contact warning flags | Create handler sets CDD and FCTP warning flags false; on update the handler rejects a change unless the user is System Administrator or CDD Team Member, matching the role checks in edit config. |
| Contact business history | [Nested-control reconciliation](./pages/contact.md#business-history-and-move-address-reconciliation) covers list, panel, Contact form mapping and the distinct move-address save path. Invalid-form and failure outcomes remain unverified. |
| Company name and category | Client requires both. Both command validators require name, length 1–128, and a non-empty valid category; handlers also reject a duplicate name. The effective database comparison depends on its collation. |
| Company type and client-care status | On create, a non-administrator cannot supply a company type, and only System Administrator or BDU Team Member may supply a non-null client-care status. On update, changes to those fields require the same respective roles, consistent with the client config. Supplied enum IDs are also checked. |
| Company name, validity and flags on edit | Handler enforces System Administrator or Company Data Administrator for name and validity changes, System Administrator or CDD Team Member for warning-flag changes, and separately rejects changing a valid company to invalid. The UI also applies field/section gates; permissions here do not imply a control is rendered. |
| Company address and lookups | Create command validates a supplied company-address command's address ID. Supplied type, client-care status, tenant type, investor type, category, relationship manager and head-office country are checked against the relevant enum or entity; not all are mandatory. Other mapper and holding-company rules still apply. |
| Company edit and nested controls | [Selected reconciliation](./pages/company.md#selected-company-edit-and-nested-control-reconciliation) covers update fields, hierarchy, tenant type/subtype, CDD validity and save effects. Subtype enforcement and runtime outcomes remain open. |
| Property type and address | Client property type config is required. Create/update property command base validators require a property type and address, validate the address form and country identifiers, and check a property-type definition for the chosen type, division and address country. Attribute, characteristic and floor validation is conditional on submitted values; further handler and nested-field rules remain open. |
| Property and asset nested controls | Selected [Property field reconciliation](./pages/property.md#selected-field-and-nested-control-reconciliation) covers address, attributes, characteristics and floors. [Development form variants](./pages/property-assets.md#development-form-variants) records the office requiredness difference; [Building](./pages/property-assets.md#building-form-and-floor-reconciliation) and [Estate](./pages/property-assets.md#estate-form-and-linked-property-reconciliation) cover selected command, relationship and runtime conditions. Complete mapper and live behavior remain open. |
| Ownership | [Panel and server reconciliation](./pages/property.md#ownership-panel-and-server-reconciliation) covers selected fields, overlap choices, contact addresses and save paths. Other entry points, transaction outcomes and live behavior remain open. |
| Phase | [Phase reconciliation](./pages/property-assets.md#phase-panel-and-server-reconciliation) covers embedded list, edit and preview, field defaults, validation, images and deletion. Upload, error and persistence behavior remain unverified live. |
| Portfolio | [Form and lifecycle reconciliation](./pages/property-assets.md#portfolio-form-and-lifecycle-reconciliation) covers owner and property selection, valuation, characteristics, masking and deletion. Live behavior and complete permissions remain open. |
| Activity view parties | [Party-list reconciliation](./pages/activity.md#party-list-child-control-and-server-reconciliation) records service-line role metadata, undisclosed fields and the handlers' Update-page attribute validation, including an enforcement question for read-only role metadata. |
| Activity add/edit | [Selected form reconciliation](./pages/activity.md#selected-addedit-field-and-runtime-reconciliation) compares runtime metadata, agency/status variants, confidentiality, negotiators and departments with the applicable handler and mapper checks. Other fields, service-line variants and enforcement paths remain open. |
| Instruction add/edit | [Selected Instruction reconciliation](./pages/instruction-pitch-referral.md#selected-instruction-form-and-server-reconciliation) compares linked-create contexts, party, registration and CDD metadata with common handler checks; remaining fields and authorization paths are open. |
| Referral actions | [Selected action reconciliation](./pages/instruction-pitch-referral.md#selected-referral-action-reconciliation) compares action-card controls and variants with server eligibility and selected transition validators. The [source permissions matrix](./pages/instruction-pitch-referral.md#referral-source-permissions-matrix) records action and section entries; live outcomes and other endpoints remain open. |
| Pitch | Field-by-field create/edit client configuration, result-dependent clearing and selected server checks are recorded in [Pitch form field and server reconciliation](./pages/instruction-pitch-referral.md#pitch-form-field-and-server-reconciliation). |
| Requirement | Selected type-, country-, agency- and status-dependent fields, nested rent, budget and timing controls, and differences between client checks and server configuration are recorded in [Requirement reconciliation](./pages/requirement.md#selected-field-and-nested-control-reconciliation). |
| Offer | Selected applicant, amount, periodic price, date, tenancy and progress controls are compared with server configuration in [Offer reconciliation](./pages/offer.md#selected-field-and-nested-control-reconciliation). |
| Tenancy commercial agreed rent | The edit handler's client flags match the server update configuration predicates for non-third-party annual and per-area rent. For commercial create, the server configuration adds an exception when created from a lease-advisory activity. Configured annual and per-area values are also constrained to greater than zero; per-area minimum must not exceed maximum and both use unit validation. These rules apply when the relevant server control fields are selected for validation, not unconditionally to every tenancy. |
| Tenancy commercial agreement type | Server create/update config supplies SubLease as the metadata default when a head lease ID is present, otherwise Lease. A head lease restricts allowed values to SubLease and Assignment; without one, the configured list also includes Lease, Managed Lease, Licence Agreement and PreLet. Model application of the metadata default remains to be verified. |
| Tenancy lease, breaks and reviews | [Selected lease and nested-control reconciliation](./pages/tenancy.md#selected-lease-rent-break-and-review-reconciliation) compares lease dates, client calculations, break and review variants, generation and selected server validators and mappers. Other renewal paths, execution, authorization and live behavior remain open. |
| Tenancy renewal lease terms | [Selected renewal reconciliation](./pages/tenancy.md#renewal-lease-term-reconciliation) records date and period behavior, a weeks calculation discrepancy and selected nested-control gates. Other renewal paths and runtime outcomes remain open. |
| Tenancy termination | [Panel and save reconciliation](./pages/tenancy.md#termination-panel-and-save-reconciliation) covers trigger-dependent controls, dates, attachments and the Qube save path. Runtime outcomes and remaining tenancy workflows remain open. |
| Dashboard task list | [Filters and category editor](./pages/dashboard.md#task-list-filters-and-category-editor) and [selected row actions](./pages/dashboard.md#task-list-row-actions) record filters, columns, navigation, date editing and notes. Other task-type actions and runtime behavior remain open. |
| Dashboard widget editor | [Selected layout trace](./pages/dashboard.md#widget-layout-editor) covers snapshots, placement, options, reset and save timing. Persistence and failure behavior remain unverified. |
| Dashboard calendar | [Selected calendar trace](./pages/dashboard.md#calendar-widget-selected-display-and-interaction-trace) records day controls, appointment display variants, preview/edit behavior and refresh questions. Rendered behavior remains unverified. |
| Marketing List header | Client config marks name, send type, salutation, type, department and owner required. Both server command validators require these; name has maximum 256, enum IDs must exist and owner/department IDs must reference existing entities. The update handler also checks editor IDs and lock permissions. |
| Marketing List lock | Client uses its permission helper and initial lock state. On update the server allows editing a locked list only for the existing owner, existing editor or System Administrator; newly locking an unlocked list requires the submitted owner, submitted editor or System Administrator. Create and other list operations have different paths. |
| Marketing List contacts and merge | [Selected contact-dialog and merge reconciliation](./pages/marketing-reports-administration.md#contact-dialog-selected-nested-controls) compares method, signatory, type, address and email controls with individual-contact server checks. The [merge trace](./pages/marketing-reports-administration.md#merge) covers asynchronous processing and the SQL duplicate-precedence limitation; runtime recovery remains unverified. |
| Reports and administration | [Report selection and visibility](./pages/marketing-reports-administration.md#report-selection-and-visibility-reconciliation), [selected administration controls](./pages/marketing-reports-administration.md#administration-tabs-and-selected-nested-controls) and [translation import/export](./pages/marketing-reports-administration.md#translation-importexport-reconciliation) record source behavior and unresolved runtime checks. Other administrative pages and authorization paths remain open. |
| Web Enquiry | [Preview reconciliation](./pages/dashboard.md#web-enquiry-preview-selected-reconciliation) covers status, reason, assignment, contact, calls, bulk updates, display variants and the single-enquiry handler. [Drill-down and bulk assignment](./pages/dashboard.md#web-enquiry-drill-down-and-bulk-assignment) traces grouped results, selection and the separate update path. Live behavior remains open. |

Tenancy create/update handlers call the server `AttributeValidator` with the
page and tenancy type. That validator skips inner fields marked UI-hidden,
read-only or API-hidden; its configured rules are therefore conditional on the
resolved field state. Angular reloads tenancy configuration from metadata after
annual-rent changes, so event-handler flags alone are not the complete
runtime contract.

Sources: `KnightFrank.Antares.Api/App_Start/AutofacConfiguration.cs` and
`Core/ValidationExceptionFilterAttribute.cs`;
`KnightFrank.Antares.Domain/Common/Validator/ValidatorHandlerDecorator*.cs`;
`Contact/Commands/CreateContactCommandValidator.cs`,
`UpdateContactCommandValidator.cs`, phone/email command validators,
`Contact/CommandHandlers/CreateContactCommandHandler.cs` and
`UpdateContactCommandHandler.cs`, and the corresponding `Contact/Helpers/`
validators; `Company/Commands/CreateCompanyCommandValidator.cs`,
`UpdateCompanyCommandValidator.cs`, `CompanyAddressCommandValidator.cs`,
`Company/CustomValidators/CompanyCreateValidator.cs` and
`CompanyCommandCustomValidator.cs`, and company create/update handlers;
`Property/Commands/PropertyCommandBaseValidator.cs`;
`Common/Commands/CreateOrUpdateAddressValidator.cs`;
`AttributeConfiguration/EntityConfigurations/TenancyControlsConfiguration.cs`,
`AttributeConfiguration/Common/AttributeValidator.cs` and tenancy create/update
handlers; Angular `tenancy/tenancy-edit/tenancy-edit.component.ts`;
`MarketingLists/CustomValidators/MarketingListCommandValidatorBase.cs`,
`MarketingLists/CommandHandlers/UpdateMarketingListCommandHandler.cs` and
`Validators/MarketingListLockValidator.cs`. Domain paths are relative to
`src/KnightFrank.Antares.Domain/`; API paths are relative to `src/`.

## Validation catalogue

- Text controls enforce schema maximum lengths and preserve character counts.
- Numeric/price controls enforce configured precision, units, and lower/
  upper bounds.
- Date controls enforce parsing and configured range/order rules.
- Relationship lists enforce duplicate and list-empty rules.
- Fee splits use shared validation helpers and calculators.
- Address changes can trigger country and contact/address validation.
- Important state changes call server validation before confirmation/submission.
- Save failures preserve user input and dirty state.

## P2 completion boundary

This catalogue records field families and selected traced conditions, not a
complete field-by-field P2 specification. Additional page and child-control
conditions, defaults, requiredness, role variants and validation still need
extraction. Runtime schema/configuration and API edit-data responses are
dependencies; their values must not be invented or hard-coded.

## Source evidence

Primary sources are the page schema/config files under `src/app/`, shared
control schemas under `src/app/common/attributes/` and
`src/app/common/components/`, validation helpers under
`src/app/common/helpers/`, and generated API services under
`src/app/autogenerated/api/`.
