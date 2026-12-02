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
