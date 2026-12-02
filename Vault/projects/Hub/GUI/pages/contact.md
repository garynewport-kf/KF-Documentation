# Contact pages

Visual evidence: [contacts search](Screenshots/Screenshot_Contacts_Search.jpeg),
[duplicate-check/create](Screenshots/Screenshot_Contacts_Create.jpeg), and
[contacts reports](Screenshots/Screenshot_Contacts_Reports.jpeg).

## Routes and entry points

- `/contact` — search.
- `/contact/check` — duplicate check before creation.
- `/contact/add` — create flow after the check.
- Contact edit — edit an existing contact.
- Contact view — profile and related records.

The contact menu exposes Search, Create, and Contact Reports. Contact results
can also be opened from related records and shared selectors.

## Search page

### Regions

- Search criteria and filter controls.
- Search results table.
- Empty-result guidance and option to widen the search.
- Create-new-contact action.
- Preview/detail navigation.

### Behaviors

- Run a paged contact query.
- Clear all criteria.
- Use contact, company, user, negotiator, department, marketing, and status
  filters where configured.
- Open a result or create a new contact.
- Display a no-items state with a widen-search option.

## Duplicate check

The create path starts at `/contact/check`. Contact name is required (maximum
128 characters); phone, email, company, location, and negotiator criteria are
available as configured. Search uses `POST /contacts/searchselect`
(`SearchSelect`) and shows potential matches or no-match guidance. Choosing
Create new contact navigates to `/contact/add` and can pass the selected
candidate as prepopulation state.

## Contact add

The add form contains identity fields, addresses, negotiators, phone and email
editors, important information, profile, salutations, and social links. Field
visibility, activity, and requiredness are configured from the current user
and contact context; do not infer requiredness from visibility. Consent and
fair-processing behavior are also context-dependent.

Before strong-match search, contact phone and email values are checked for
duplicates. Phone comparison uses telephone normalization and runtime country
dialling codes; email comparison canonicalizes configured domain synonyms.
Middle East users must provide at least one non-empty phone or email. Exact
field syntax rules remain control/runtime-schema dependent.

Save then checks for strong contact matches with
`POST /contacts/strongmatch`. Potential matches are presented for review before
the create path continues. The actual write uses `POST /contacts`
(`CreateContact`). Do not treat duplicate checking as a persistence operation.
Cancel exits without creating the contact.

## Edit page

The complete first-pass field and section contract is in
[core form specifications](./core-form-specifications.md#contact-edit).

The page is a three-column responsive form with:

- identity and warning header;
- contact properties and negotiators;
- phones/emails;
- important information, profile, relationships, salutations, and social
  media;
- sticky Cancel and Save footer.

## View page

The contact view assembles profile data and related panels for properties,
activities, requirements, referrals, companies, notes, communications,
consent, and negotiators. Related records open in preview panels or external
navigation according to the panel configuration.

## Validation and navigation

- Configured form validation and phone/email validation run before save.
- Strong-match duplicate checking runs before the create operation.
- CDD, portal, consent, relationship, and property operations can add
  warnings or validation.
- Contact add/edit routes use dirty-navigation protection.
- Search and view routes use route-reuse reset behavior when query or route
  parameters change.

## Product review decisions

On 2026-12-02, the user confirmed these high-level decisions for the
replacement Contact pages:

- Retain documented search, configurable filters, paging and result
  navigation.
- Retain the pre-create potential-match search and strong-match check, with
  match review before creation.
- Retain context-configured field visibility and requiredness, subject to
  field-level review.
- Retain the documented profile and related-record panels, subject to
  permissions.

These decisions do not approve every field, permission or exception path.
Runtime configuration, detailed requirements and production behavior still
need review and verification; the synthetic prototype does not enforce
production access rules.

## Source evidence

`src/app/contact/search/`, `src/app/contact/contact-add/`,
`src/app/contact/edit/`, `src/app/contact/contact-view/`, and shared contact
components under `src/app/common/`.
