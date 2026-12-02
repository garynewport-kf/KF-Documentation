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
