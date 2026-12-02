# Activity pages

Visual evidence: [activity search](Screenshots/Screenshot_Activities_Search.jpeg),
[activity view](Screenshots/Screenshot_Activities_View.jpeg), and
[activity reports](Screenshots/Screenshot_Activities_Reports.jpeg).

## Routes and entry points

- `/activity/search` — activity search.
- `/activity/savedSearches` — saved activity searches.
- Activity add/edit — context-sensitive create/update.
- Activity view — full record.
- Activity preview panels — lightweight related-record view.

Activities can be created from properties, buildings, developments, estates,
phases, portfolios, requirements, contacts, and companies.

## Search page

### Regions

- Search criteria and filters.
- Paged results table/grid.
- Refinement modal.
- Saved-search and report actions.
- Result preview and detail navigation.

### Behaviors

- Search by activity/domain criteria.
- Refine filters without leaving the result context.
- Open related activity, property, contact, company, requirement, offer, and
  viewing information.
- Use marketing/publication actions where permitted.

## Add/edit page

Activity add/edit is a family of forms selected by service line, activity type,
agency, property context, and market. The shared field families are:

- agency, activity type, service line, status, currency, and visibility;
- parties, contacts, companies, properties, and requirements;
- terms, price, rent, area, lease, and fee split;
- negotiators, departments, referrals, and CDD;
- publication, portals, images, brochures, and marketing;
- matches, offers, viewings, appointments, and notes.

### Selected add/edit field and runtime reconciliation

The shared form requests Activity metadata with page mode, property type,
activity type and the current command. If either type is missing it does not
request configuration, except that a preselected-service-line flow may use
the first allowed types for the request. This fallback does not itself prove
those values were applied to the model. During a configuration reload the
service-line control is temporarily inactive. Reload also clears subtype,
purpose and area-availability values when their corresponding configuration
is absent, and may transfer vendors to landlords or vice versa.

Create and update handlers invoke the attribute validator with Create and
Update metadata respectively. That validator skips fields resolved as
UI-hidden, API-hidden or read-only. Separate handler and mapper validations
still apply; metadata alone is not proof of complete enforcement. These are
selected source observations, not live API or product approval.

| Field or group | Client and resolved metadata | Selected server checks |
|---|---|---|
| Property type and Activity type | Both are required in common create/update metadata. The Activity type control uses a context-derived allowed list. On residential lettings update, metadata makes Activity type read-only except for Development or Phase assets and activities originally of Development Pipeline type. | Both handlers check the Activity type and validate a configured Activity type/property type/country definition. For Property, Building, Estate and Phase, the definition check uses the asset country; for other asset types this path uses null. The create base handler also checks that the service line is allowed for the property/activity type pair. Do not assume the same service-line check occurs on update without tracing its other paths. |
| Agency type | Create metadata defaults to Sole for residential sale, residential letting, commercial, portfolio and lease-advisory mappings. Residential sale allows Sole, Joint, Multiple, ThirdParty and SubAgency; residential letting, commercial and portfolio allow the first four; lease advisory allows Sole and ThirdParty. Development and Phase overview metadata lists Sole, Joint and Multiple but is read-only. On residential-sale update, an existing SubAgency is read-only. The shared form additionally removes SubAgency from residential-sale choices for a MENA user. | The common field uses enum validation and the mapped allowed values when selected for attribute validation. Read-only fields are skipped by that validator, so their metadata choices do not establish server enforcement. Other agency-specific validation remains to be traced. |
| Agency changes | In the shared form, changing to Sole temporarily saves and clears agents and sub-agents; changing away restores them. It reloads configuration. A value no longer in configured allowed codes is reset only when a configured default exists. | For commercial mappings, the Agents command field is API-hidden for Sole or an empty agency ID. Lease Regear instead hides it unless the agency is ThirdParty. Hidden-field handling and the separate agent mapper must not be conflated. |
| Status | Common metadata requires a status. Allowed choices depend on activity type, agency, country, managing-department context and roles; Communal Expense Account is removed unless the user has Property Manager, Regional Property Manager or Application Administrator and the activity is UK residential letting. If a current status is no longer allowed, the client clears it. For an empty status, it prefers PreAppraisal, then MarketAppraisal, when allowed. | Both handlers check the status enum. Update also invokes Activity state validation and rejects a result with missing elements; additional transition checks and status-dependent requirements remain in the state workflow. |
| Completion and exchanged dates | Their controls are driven by status/configuration and the status panel. Common metadata requires completion date for Completed or Let unless agency is ThirdParty; exchanged date for Exchanged or LetSubjectToContract unless agency is ThirdParty or SubAgency. | These are conditional attribute rules, not unconditional checks: completion is API-hidden for Development and Phase, and exchanged date is API-hidden for Development, Phase and lease-advisory types, in addition to status-based conditions. State validation and other checks remain separate. |
| Currency | Common metadata marks it required but UI-hides it for Development Pipeline. Changing currency on a lease-advisory add also updates the in-form tenancy currency. | Currency uses an enum validator when the field is selected; the attribute validator skips UI-hidden fields. Other command and tenancy validation remains to be checked. |
| Confidentiality and NDA | Visibility metadata is required and has Standard as its default value. When NDA is selected the client sets confidentiality to Negotiators; clearing NDA clears its expiry date. The date control is rendered only when NDA is selected and still receives metadata. | Common metadata validates the confidentiality enum and defines NDA and expiry fields without a required flag. This trace does not establish server enforcement of the client's NDA/confidentiality coupling or expiry clearing. |
| CDD status and next action | On update, common metadata marks both read-only unless the current user has System Administrator, CDD Team Member or CDD Flagged Contact Manager. | Attribute validation skips read-only fields; separate authorization and mutation paths require review before describing this as a complete server permission guarantee. |
| Lead and secondary negotiators | The shared form passes lead, secondary and client-services selections through the negotiator control. Metadata requires a lead for non-ThirdParty agency when secondary negotiators exist or the status-dependent rule says it is mandatory for a non-uploaded activity. | The Activity negotiator mapper separately derives lead requiredness from metadata and defaults to required if the lead configuration is absent. Its base mapper checks unique user IDs and existing users; newly supplied or changed call dates cannot be in the past, while an unchanged existing past date is allowed. The nested metadata validator requires user IDs, but is instantiated without requiring a call date. |
| Departments | Common metadata marks the collection required and checks each supplied department and type ID is non-empty. | The Activity departments mapper separately requires exactly one Managing department, unique department IDs, valid supplied department-type IDs and existing department IDs. Both create and update invoke the mapper. |

Sources: Angular `activity-add-edit-common/`, `activity-add-edit/` and
`activity-edit-capital-markets/`; server `Activity/CommandHandlers/` create,
update, negotiator and department mappers; `Common/CommandHandlers/Relations/`
base mappers; `Common/Commands/UpdateNegotiatorValidator.cs` and
`UpdateDepartmentValidator.cs`; `AttributeConfiguration/Common/AttributeValidator.cs`
and `AttributeConfiguration/EntityConfigurations/Activity/ActivityControlsConfiguration*.cs`.

### State behavior

1. Select a candidate status.
2. Call server-backed state validation.
3. Display required panels or fields.
4. Complete and confirm the transition.
5. Submit the update.
6. Refresh the activity and related projections.

### Other interactions

- Activity state validation modal.
- Activity-status-changed correspondence modal.
- Image verification and marketing gallery panels.
- External snapshot and publication validation.
- Terms-and-conditions and offer workflows.
- Viewing and viewing-tour creation.

### Party-list child control and server reconciliation

This trace covers the Activity **view party list**, not all parties on the
activity add/edit forms. It describes source configuration rather than
approved access policy or live verification.

| Field or behaviour | Client and server evidence |
|---|---|
| Add party | The shared party list offers contact/company selection; in commercial mode it also offers an undisclosed-party dialog. Activity view requests party metadata using the page type, activity service line and current command. The UI filters role choices using the returned allowed codes. |
| Create role choices | Create metadata starts with editable roles configured for the service line, optionally limits them to roles allowing undisclosed parties, removes already-used single-entity roles and applies activity-specific exclusions. For example, Purchaser and Purchaser Agent are excluded except for the configured sale/vacant-possession cases; a user-defined instruction billing address excludes Billing Contact. Representing Landlord or Tenant excludes the corresponding agent role. |
| Update role | Update metadata marks role read-only and defines an equality validator against the existing role. The shared attribute validator skips read-only fields, so this trace does not establish that the equality validator is executed by the Activity party handlers. Other enforcement remains to be verified. |
| Server create/update validation path | Both Activity party handlers invoke the party validator and request **Update** attribute validation, including on create. Because Update metadata marks role read-only and the attribute validator skips read-only fields, do not assume the Create metadata's calculated role list is enforced by that particular validation call. Check other authorization, mapper and endpoint paths before concluding whether it can be bypassed. |
| Party identity and duplicates | For a non-empty party command, the shared party validator checks the role and supplied contact, company and address entities. It checks uniqueness of contact/company/role against existing identified Activity parties, excluding the current party on update. It also invokes a separate address-and-phone check for Billing Contact. Activity and supplied contact visibility checks run in both handlers. |
| Generic description | Metadata requires a generic description when neither contact nor company is supplied. When selected for attribute validation, it must be empty for non-commercial activities; for Capital Markets or Commercial Agency it has maximum length 255. The commercial undisclosed dialog uses the returned required flag and submits the selected role and additional fields. |
| Undisclosed attributes | For commercial activities, configured head-office location on an undisclosed party is forbidden except for Vendor, Purchaser or Tenant; investor type is forbidden except for Vendor or Purchaser. Tenant type and subtype use the tenant-role rule. These fields are API-hidden for non-commercial activities, and attribute validation skips API-hidden fields; other server checks remain separate. |

Source: `activity-view` component and template;
`common/components/party-list/` component and template;
`ActivityPartyControlsConfiguration.cs`, `PartyControlsConfigurationBase.cs`,
`AttributeValidator.cs`, `GenericDescriptionValidator.cs`,
`UndisclosedPartyAttributesValidators.cs`,
`Activity/Helpers/ActivityPartyCommandValidator.cs`,
`Common/BusinessValidators/BasePartyCommandValidator.cs`, and Activity party
create/update handlers.

## View page

The activity view assembles summary, status, parties, property information,
terms, offers, requirements, matches, viewings, publication, marketing assets,
documents, notes, communications, alarms, and business events.

## Validation and navigation

- Activity add/edit and view routes use dirty-navigation protection.
- Activity search and view routes use query/parameter-sensitive route reuse.
- Client rules calculate defaults and field visibility; API validation remains
  authoritative.
- Completion, exchange, lost-to, ownership, CDD, lease, rent, image, and
  brochure requirements vary by status and service line.

## Product review decisions

On 2026-12-02, the user approved retaining the documented high-level Activity
flow: search and saved searches, context-dependent forms, server-validated
status changes, and related records.

Detailed fields, permissions, workflow rules and exception paths remain open
for review. The synthetic prototype is not production behavior.

## Source evidence

`src/app/activity/`, especially
`activity-add-edit-common/`, `activity-add-edit/`, `activity-view/`,
`search/`, `activity-preview-panel/`, and shared status/marketing/viewing
components.
