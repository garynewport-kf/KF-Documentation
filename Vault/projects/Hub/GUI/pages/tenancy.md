# Tenancy pages

Visual evidence: [tenancy search](Screenshots/Screenshot_Tenancies_Search.jpeg)
and [tenancy reports](Screenshots/Screenshot_Tenancies_Reports.jpeg).

## Routes and entry points

- `/tenancy/search` — tenancy search.
- `/tenancy/savedSearches` — saved searches.
- Tenancy add/edit — create or update.
- Tenancy view — detail and progression.

The tenancy menu exposes Search, Saved Searches, and Reports.

The [static portability prototype](../non-angular-portability-proof.md) mirrors
these menu entries using synthetic local data. It additionally offers a
prototype-only create action from Search, plus simplified view/edit and saved
search screens. Its phase summary is not the production Reports screen.

## Search page

The tenancy search provides criteria, paging, result navigation, saved
searches, and entry to progression/detail workflows. Recent tenancies are
available from the tenancy navigation drawer.

## Add/edit page

The first-pass form structure is in
[core form specifications](./core-form-specifications.md#tenancy-edit).

### Sections and controls

- Sub-agent and basic information.
- Tenancy progression and fall-through.
- Licensing.
- Terms and lease details.
- Portal/rent warnings.
- Responsible-for-bills.
- Charges and bank charges.
- Financial progression, fee splits, and negotiator.
- Rent, initial rent, and area breakdown.
- Breaks and reviews.
- Parking, alarm, additional clauses, keys, and progression charges.

### Selected lease, rent, break and review reconciliation

This is a source trace of selected create/edit controls, not an exhaustive
Tenancy contract or a live test. Configuration is resolved at runtime. The
create and update handlers call `AttributeValidator` for their page and tenancy
type; it skips fields resolved as UI-hidden, API-hidden or read-only. Thus the
metadata rules below are not unconditional server checks.

| Field or variant | Angular behavior | Server evidence and limits |
|---|---|---|
| Commercial agreement type | The form uses runtime configuration and reloads it when the agreement type changes. | Create/update metadata defaults to SubLease with a head lease, otherwise Lease. A head lease allows SubLease or Assignment; without one, Lease, Managed Lease, Licence Agreement and PreLet are also allowed. Whether the metadata default is applied to the model in every entry path remains unverified. |
| Lease commencement, expiry and period | The shared control receives the head-lease expiry as its maximum. It applies the configured period default only for a non-commercial tenancy when no period is already selected. | Metadata requires commencement for non-commercial tenancies. Expiry is required for non-commercial tenancies except Assured Periodic Tenancy, for which expiry and period type are read-only. Configured expiry validation requires it after commencement and no later than head-lease expiry. The configured period default is Months. |
| Lease term calculations | Changing commencement or expiry recalculates terms. Entering a term calculates expiry from commencement: weeks add seven days per week; months add the number of months and subtract one day. Commercial term input is in years and is converted to months. A falsy term takes an early-return path; its effect on the remaining fields needs runtime verification. | The command carries lease dates and period type, rather than the calculated term as an independent lease-date field. These client calculations are not evidence of an equivalent server calculation. |
| Commercial annual and per-area agreed rent | On per-area changes, the client requires annual rent for a non-third-party agency when either bound is missing; both bounds are required when annual rent is absent or either bound is supplied. Configuration is also reloaded after annual-rent changes. | Update metadata uses the same requiredness predicates. Create metadata exempts tenancies from a lease-advisory activity. Configured values must be positive, bounds ordered and per-area units valid. Third-party agency is exempt from these requiredness predicates, not necessarily every other validation. |
| Residential agreed rent per period | The shared period control binds weekly, monthly and yearly amounts. | Configured fields require all three for a non-third-party agency, require positive values and validate conversion to monthly. These checks remain subject to resolved field state. |
| Break date and type | The add action requires commencement and expiry. The panel marks date and type required; date is active for commercial and inactive for non-commercial. Commercial type choices are Tenant, Landlord, Mutual and Unknown; non-commercial choices replace Unknown with Tenant Business and Tenant Brexit. The non-commercial panel checks type uniqueness across new and existing breaks. | The break mapper separately checks duplicate types for non-commercial tenancies. Configured item validation checks dates inclusively within the lease when both dates exist. Break and review metadata also attaches an `EmptyValidator` when either lease date is absent; the effective behavior in each resolved configuration needs verification. |
| Break notice, penalty and rolling | Non-commercial notice date is marked required but inactive, while commercial notice date is hidden. Notice frequency metadata defaults to Months; frequency and notice-after controls are hidden for commercial. Penalty and rolling controls are configured only for commercial. The helper calculates notice and break dates from commencement and notice periods when its input conditions are met. | The submitted break command carries periods, frequencies, date, type, penalty and rolling flag, but not notice date. The mapper assigns breaks; the traced item validator adds only the lease-date range check. Other server paths and field authorization remain to be checked. |
| Manual review date and type | The add action requires both lease dates. Date and type are marked required, with existing and newly selected dates supplied as forbidden dates. Non-commercial choices are RPI and Fixed; commercial has a broader list. New review objects are initialized with OMV Upward Only even though it is not in the non-commercial manual choice list; effective selection and validation require runtime verification. | Metadata checks unique review dates and applies the inclusive lease-date range validator when both bounds exist, subject to resolved field state. |
| Review rent, term and Zone A | Weekly/monthly/yearly review rent and term are configured for non-commercial only; Zone A is configured for retail property. | The configured commercial item validator requires all three rents to be null. For non-commercial reviews it checks non-negative supplied rents, consistency of weekly/yearly with monthly, and a positive supplied term. The mapper sets Zone A to null for non-retail assets. |
| Review generation | Manual mode is initial. Generator selection is active only for a new panel with no existing reviews and an expiry more than one year after commencement. Generation adds 1, 3 or 5 years to commencement repeatedly, stopping before expiry, and emits the generated reviews to the parent. | This is client-side generation, not proof of persistence; the resulting reviews still pass through the applicable save path and metadata. No generation or save was exercised. |
| Review actions and roles | The read-only review table exposes its context-menu column for non-commercial tenancies to the Renewals Progressor when neither party is marked as not renewing. Editable tables have a separate context menu unless a party is not renewing. | These are client presentation gates, not proof of server authorization. Execute-review, renewal, delete and email permissions and their separate endpoints require further reconciliation. |

Break and review panel Apply updates the parent form's in-memory lists; it is
not itself evidence of a successful save. The create handler invokes both
relationship mappers after attribute validation. The separate
`TenancyDatesValidator` is used by the traced duplicate-tenancy and end-date
handlers; its overlap checks have not been established for ordinary
create/update.

Sources: Angular `tenancy/tenancy-edit/`, `tenancy/breaks-panel/`,
`tenancy/breaks/`, `tenancy/reviews-panel/`, `tenancy/reviews/`,
`common/attributes/tenancy-lease-date/` and `common/helpers/tenancy-breaks-helper.ts`;
server `AttributeConfiguration/EntityConfigurations/TenancyControlsConfiguration.cs`,
`AttributeConfiguration/Common/AttributeValidator.cs`,
`Tenancy/Commands/DateWithinLeasePeriodValidator.cs`,
`UpdateTenancyBreakValidator.cs`, `UpdateTenancyReviewValidator.cs`, create
and update handlers, and `Tenancy/CommandHandlers/Relations/` mappers.

## View and progression

The tenancy view supports related parties, property/activity context,
progression, renewal, termination, compliance, appointments, paperwork,
attachments, emails, and integration operations.

### Renewal lease-term reconciliation

This selected source trace covers renewal dates and terms, not the complete
renewal workflow. No renewal was changed or tested live.

| Field or behavior | Source observation |
|---|---|
| Period default | When configuration and renewal changes are processed with a period-type configuration, a missing renewal period type is set to Weeks. `hasTerms` is set from whether the renewal end date is non-null; it is not a complete validation of both dates. |
| Dates and term | The edit form passes commencement plus one day as the expiry control's `greaterThan` input. Changing either date or the period recalculates the displayed term using shared week/month helpers. Those helpers adjust expiry by one day, return null for missing dates or a negative calculated interval, and otherwise return at least one; exact control boundaries and time-zone behavior remain unverified. |
| Entering a term | The number control allows zero, but `onTermChange` returns without updating the term or expiry for a falsy value or missing commencement. For months, it adds the entered months to commencement and subtracts one day. |
| Weeks discrepancy | For weeks, the source calls `.add(this.term ?? 0 * 7, 'days')`. Multiplication takes precedence over nullish coalescing, so a non-null term of 6 adds **6 days**, not 42. A local JavaScript expression check confirmed the precedence; the Angular control, rendered expiry and persistence were not exercised. This differs from the shared tenancy lease-date control described above. |
| Related controls | Breaks and reviews receive commencement and expiry and are read-only when `shouldHideEdit()` is true or `hasTerms` is false. Options to renew use the same gate in view mode; their edit-mode binding omits `!hasTerms`, although `shouldHideEdit()` is itself true in edit mode. These are client bindings, not server guarantees. |

The edit form invokes renewal-details save only after its form validation
helper succeeds. The save path also carries other renewal fields and was not
called. Its finalizer closes the spinner, publishes a renewal-updated event
and recomputes `hasTerms`, including after an error; a refresh event is not
proof that the save succeeded. The traced details handler maps the command
and saves it; this observation does not establish a general server-side
date-validation contract or persistence outcomes.

Sources: Angular `tenancy/tenancy-renewals/tenancy-renewal-terms/` component
and template, `tenancy-renewals.config.ts`, and
`common/helpers/lease-date-helper.ts`; server
`Renewal/CommandHandler/UpdateTenancyRenewalDetailsCommandHandler.cs` and
`Renewal/Commands/UpdateTenancyRenewalDetailsCommand.cs`.

### Termination panel and save reconciliation

This is a selected source trace, not a live termination or a complete
renewal/authorization contract. The Tenancy view menu renders the termination
action in its UK residential lettings context and disables it when the
tenancy has not been passed to Qube. Other panel-opening paths are not
established by that menu condition alone.

| Field or group | Client and server behaviour |
|---|---|
| Trigger | Required by panel configuration. The initial trigger and notice values determine whether the trigger and notice controls are active; selected changeover, end-of-mandate, early-surrender, tenancy-type-change and not-renewing triggers disable them on panel initialization. The termination command has nullable fields; no corresponding trigger-required validator was located in the traced command/handler. Do not assume the client requirement is a universal server check. |
| Notice controls | Landlord and tenant serving-notice triggers show their respective required can-serve selector; a yes answer reveals the corresponding KF-serving selector. A negative answer opens an information dialog. The tenant yes branch also shows an optional single attachment. The template and config, rather than the trigger alone, determine effective requiredness. |
| Status and reason | Changing trigger resets status to a mapped value: early surrender, tenancy-type change, landlord/tenant changeover and end of mandate have specific defaults; other triggers can have their own mapping or default to Tenancy Ending/Book Check Out. Changeovers and end of mandate also receive mapped reasons; other triggers clear the reason. Status options come from runtime configuration. Reason is not marked required by this panel. For some branches with no visible termination fields, save restores the original status. |
| End date and breaks | The end-date control is required when rendered. Its upper input is the original lease expiry. For landlord or tenant notice, the client chooses the earliest applicable landlord/mutual or tenant/mutual/tenant-Brexit/tenant-business break date as its lower input; otherwise it uses commencement. Assured Periodic Tenancy removes that lower input. Before save, an applicable earliest notice date in the future opens a confirmation dialog. Exact date-control boundary and timezone behaviour remain to be verified. |
| Coordinator | The selector is rendered with the reason fields and in another trigger-specific branch. Its config hides it for managed tenancies and varies requiredness by trigger and runtime inputs. The handler checks that a submitted coordinator ID exists and assigns it; a null ID does not explicitly clear the existing coordinator in this handler. |

Changing the trigger clears both can-serve values and the landlord KF-serving
value, restores the original expiry, and clears the attachment picker. It
does **not** explicitly clear the tenant KF-serving value in this handler.
The effect of switching triggers and saving that retained value is unverified.

#### Save, synchronization and failure questions

- The panel validates the form and notice date before emitting save. If an
  attachment is selected, it uploads first and then sends attachment metadata
  with `POST /tenancies/terminateTenancy`. The upload helper assigns a saved
  file as a fallback when no new upload is returned, but the subsequent
  `buildAttachment` call uses the first upload response rather than that
  fallback. The empty-response outcome and cleanup after a later failed
  termination need verification.
- The server loads the tenancy, creates progression if absent, maps the
  command, optionally attaches a document, validates/maps the Qube status,
  checks any submitted coordinator exists, and saves. It sends termination
  details to Qube only when the original expiry or Qube status differs from
  the command. Qube service exceptions are logged and reported through its
  failure-notification service, returning an unsuccessful response; the
  client reports that response, then closes the panel and reloads. Transaction
  boundaries, actual persistence and external recovery are not established
  by source order alone.
- The handler records whether expiry changed **before** mapping, but its
  separate tenancy-status recalculation compares command expiry to the entity
  **after** `Mapper.Map`. The map is declared without a field override, so
  that later comparison appears unlikely to detect the change; verify the
  effective mapping and resulting status rather than assuming recalculation.
  Search refresh and a Fixflo update event are subsequently invoked under
  their respective source conditions.

Source: `tenancy/terminate-tenancy-panel/`, `tenancy-view` component and
template, `common/models/commands/tenancy/`
`update-terminate-tenancy-details-command.ts`; `TenanciesController.cs`,
`Tenancy/Commands/UpdateTerminateTenancyDetailsCommand.cs`,
`Tenancy/CommandHandlers/UpdateTerminateTenancyDetailsCommandHandler.cs`,
`Tenancy/TenancyMapperProfile.cs`, `QubeLetStatusMapper.cs` and
`Common/Services/Qube/Services/QubeTerminateTenancyService.cs`.

## Validation and navigation

- Tenancy edit is protected by dirty-navigation handling.
- Lease dates and terms use shared lease-date controls.
- Financial and fee-split controls validate amounts and allocations.
- Progression and renewal actions can open focused panels or dialogs.
- Tenancy view resets when the route parameter changes.

## Product review decisions

On 2026-12-02, the user approved retaining the documented high-level Tenancy
flow: search and saved searches, lease and financial forms, and progression,
renewal and termination views.

Detailed fields, permissions, workflow rules and exception paths remain open
for review. The prototype-only create action and phase summary are not
approved as production behavior.

## Source evidence

`src/app/tenancy/`, especially `search/`, `tenancy-edit/`,
`tenancy-view/`, `tenancy-progression/`, `tenancy-renewal-tds/`, and shared
appointment, attachment, paperwork, and lease controls.
