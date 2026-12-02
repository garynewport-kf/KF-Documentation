# Offer pages

## Routes and entry points

- Offer add/edit.
- Offer view.
- Offer preview panels.
- Offer creation can be initiated from an activity, including note of
  interest and reservation variants.

## Add/edit page

### Header and parties

- vendor or landlord;
- availability;
- applicant;
- agent;
- responsible-for-sale.

### Detail sections

- offer details;
- progress summary;
- mortgage details;
- additional survey;
- other details;
- area breakdown and terms where applicable.

The add panel can show warning information and offers Cancel and Save actions.

## Offer type behavior

Offer type changes the available status and fields. Reservation offers use the
restricted Reservation/Withdrawn status behavior documented in the shared
offer-status service. Accepted offers can default agreed price from offer
price. Area-based and annual amounts are converted according to the selected
period and currency context.

### Selected field and nested-control reconciliation

This is a partial source trace. Create/update handlers run the attribute
validator for the selected offer type; UI-hidden, read-only and API-hidden
fields are skipped by that validator. The full form reloads configuration from
the current create/update command when relevant inputs change. Parent sections,
other validators and the add panel can impose additional rules. Metadata
defaults are not proof that the model has been initialized with those values.

| Field or group | Configuration and client/server behaviour |
|---|---|
| Applicant | Mapped for Capital Markets, Commercial Agency and Residential Sales, and API-hidden when a requirement is linked. For Residential Sales it is also API-hidden unless introduced by a joint agent; without a requirement, that joint-agent case requires an applicant. A configured applicant uses the generic-description party validator. |
| Price | Mapped for Residential Sales, Capital Markets and Reservation. Required when not a note of interest, not Capital Markets and not external; supplied values must be positive when the field is validated. |
| Amount | Capital Markets and Commercial Agency map the amount control; maximum is API-hidden for non-Commercial Agency. Validated minimum and maximum must be positive and ordered and use unit-value validation. The Angular form and add panel choose a single control when only minimum is configured, or a range when both are configured. Annual amount is mapped for Commercial Agency and must be positive when validated. |
| Residential Lettings periodic price | The period control binds weekly, monthly and yearly prices. All three are required and positive when validated; weekly and yearly values must convert to the monthly value. |
| Offer date | Required for mapped types on create and update. The create definition additionally uses a past-date validator; the update definition does not include that same validator. The full form supplies a creation-time upper bound to its date control; the add panel supplies today. |
| Exchange and completion dates | Mapped for Residential Sales and Reservation. They are required for Accepted Residential Sales, but are API-hidden and read-only for a note of interest. The full form and add panel supply offer date as a lower bound. Other date and workflow validation has not been exhaustively traced. |
| Proposed tenancy start date | Mapped to Residential Lettings. Create applies a future-date validator; the update field definition does not. The full form supplies creation time as a lower bound. |
| Lettings agreement, term and duration | Rent frequency, agreement type and duration are required; rent frequency has a per-week metadata default. For a non-APT agreement, term period type and term period are required and the type defaults in metadata to months; for APT they are read-only. The term input switches between weeks and months based on period type. Duration choices are Long Let, Short Let and Periodic. Agreement choices differ between create and update. |
| Update progress fields | Search, mortgage, mortgage survey, additional survey and enquiries statuses are required for Accepted or Reserved when their fields are validated. The progress group maps to Residential Sales and Reservation update: it is hidden/read-only unless Sales is Accepted or Reservation is Reserved, respectively. Broker, lender, surveyor and other progress fields share this mapping gate. |

Source: `OfferControlsConfiguration.cs`, Offer create/update handlers,
`offer-add-edit` and `offer-add-panel` templates and component. Remaining
status transitions, party controls, roles, dates and handler checks need
separate reconciliation.

## View page

The offer view includes:

- delete action where permitted;
- joint-agent and reservation indicators;
- vendor/landlord;
- availability;
- applicant;
- summary;
- offer details;
- progress summary;
- mortgage details;
- additional survey;
- other details.

## Validation and navigation

- Offer add/edit uses dirty-navigation protection.
- Offer status and type choices are conditional.
- Lease dates reject invalid, inverted, expired, or overlong values where
  relevant.
- Save refreshes the offer and its linked activity state.

## Source evidence

`src/app/offer/offer-add-edit/`, `offer-add-panel/`, `offer-view/`,
`offer-preview-panel/`, and `src/app/common/services/offer-status.service.ts`.
