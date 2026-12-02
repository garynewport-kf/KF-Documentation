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
