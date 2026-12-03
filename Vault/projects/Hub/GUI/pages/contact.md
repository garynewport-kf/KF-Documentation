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

### Business history and move-address reconciliation

This is a source trace of one nested Contact control, not a complete Contact
field or runtime contract.

| Control or path | Source behaviour |
|---|---|
| History list | Records are ordered by descending end date, descending start date, then company name. The first three are shown initially; Show all/less appears when there are more. A record opens a preview with company, branch, job title and dates. Add, edit and delete controls are hidden in the read-only list used on Contact view. |
| Company and address | Add starts with a company-or-company-address selector and permits external creation. The panel displays the selected company card; changing it is offered only for a new history record outside the move-address flow. Company is marked required on create. The handler and mapper check company existence and check address existence when an address ID is supplied; this does not establish that an address is required. |
| Branch and job title | Both are optional in the panel configuration, with client schema maximums of 128 characters. The database entity configuration also specifies optional fields with maximum length 128. This is not evidence of a separate FluentValidation length rule or of a particular HTTP error for an overlength request. |
| Dates | Both are optional in the panel configuration. The controls receive each other as lower/upper date constraints. The server history mapper and standalone create handler reject `FromDate` later than `ToDate`; equal dates or a missing endpoint do not meet that rejection condition. Client control behaviour: the From date control receives the To date as `lowerThan` and the To date control receives the From date as `greaterThan`; `kf-date-edit-control` binds these to the Material datepicker `[max]`/`[min]`, which are inclusive. So the client accepts equal dates and a missing endpoint, matching the server rejection rule, and blocks a From later than To. Timezone handling of the stored date value was not exercised. |
| Add, edit and delete in the contact form | Edit starts from a deep copy; valid panel save merges it into the list, or appends a new entry. Delete requires confirmation and removes the entry from the client list. The outer Contact create/update command maps the full history list; the server mapper adds entries without IDs, maps matching existing entries and marks existing entries omitted from the submitted list deleted. The change is not persisted merely by saving the nested panel. |

Moving a business address to history follows a separate path. Depending on
context, the address control confirms the move and checks linked activities,
requirements, tenancies and instructions, offering linked-record transfer
where applicable. It opens the history panel prefilled with company, address,
branch and job title. The control requests removal of the address when it
receives the panel's `MoveAddressToHistory` close action. Other eligibility
conditions are outside this trace.

On Contact add/edit, the outer form carries the resulting list and address
changes. On Contact view, a valid history-panel save stores a new history item
for the subsequent business-address update, which sends the addresses, the
history item and any transfer command to `PUT /contacts/{id}/businessaddresses`.
The server service calls the address update first, then creates the history
record if supplied, then sends any transfer command. The source order alone
does not establish atomicity or recovery on failure.

**Unverified failure path:** the history panel's `save` emits its history
only when the form is valid, but calls `closePanel(true)` regardless. In move
mode this publishes the move-address close action even for an invalid form;
the address control responds to that action. Whether an invalid submission
can reach this path in the running UI, and what is persisted or restored
afterwards, requires a safe disposable-data test. The component also sets its
move flag without explicitly resetting it before a later ordinary add/edit;
panel/component lifecycle effects need verification.

Source: `contact-business-history/`, `contact-business-history-edit-panel/`,
`contact-business-history-view-panel/`, `contact-property/`,
`contact-add/`, `edit/` and `contact-view/` Angular components;
`common/models/commands/contact/`; `ContactBusinessHistoryMapper.cs`,
`ContactBusinessHistoryCommandHandler.cs`, Contact create/update handlers,
`ContactsController.cs`, `ContactsService.cs` and
`ContactBusinessHistoryConfiguration.cs`.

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
