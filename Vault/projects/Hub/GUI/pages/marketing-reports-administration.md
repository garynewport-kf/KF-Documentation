# Marketing lists, reports, and administration

Visual evidence: [marketing-list search](Screenshots/Screenshot_Marketing_Lists_Search.jpeg)
and [marketing-list create](Screenshots/Screenshot_Marketing_Lists_Create.jpeg).

## Marketing lists

### Routes

- `/marketingList/search`
- `/marketingList/add`
- `/marketingList/edit/:marketingListId`
- `/marketingList/view/:marketingListId`
- `/marketingList/merge`

### Search

Search filters include negotiator and department. Results show created date,
owner, department, and list name. The page supports clear-all, count, saved
search behavior, and result navigation.

### Add/edit

The form captures the list header and marketing subscription/topic context.
Save and Cancel are sticky actions.

#### Header field and server reconciliation

The following describes the checked-in Angular and server source, not a live
verification or approval of every field and permission.

| Field | Client behavior and defaults | Server checks and limits |
|---|---|---|
| Name | Required on add and edit. Copy initializes the name to the original name plus ` - Copy`. | Required, maximum 256 characters. |
| Type | Required. Without a prepopulated list, add selects the publication-event type if present, otherwise the route's list type if present. | Required and must be a PublicationEventType enum item. |
| Send type | Required. | Required and must be a PublicationEventSendType enum item. |
| Salutation | Required. Add defaults to Semiformal when there is no prepopulated list. | Required and must be a Salutation enum item. |
| Owner | Required. Add initializes to the current user, including in the copy flow. Changing owner also sets department to that user's department. | Required and must reference a user. |
| Department | Required. Add initializes to the current user's department, including in the copy flow; it can also change when the owner changes. | Required and must reference a department. |
| Editors | Not marked required. | Create and update check supplied editor IDs. |
| Lock | Hidden on add. On edit it is visible if the permission helper allows locking or the list was initially locked. When saving a previously unlocked list, the client retains a lock only if the current user can lock. | Update's locked-list and new-lock checks use different owner/editor states; see [lock reconciliation](../p2-field-catalogue.md#selected-clientserver-validation-reconciliation). Do not generalize this rule to every list operation. |
| Publication event / topic | Add can be prepopulated from context; edit displays the subscription label when a publication-event name exists. | Create checks a supplied publication event exists. Other topic and subscription rules require further tracing. |

### View

The view supports:

- lock and unlock;
- delete;
- find/add contacts;
- upload contact lists;
- export to Dotmailer;
- export to XLS;
- contact filters;
- contact table with title, address, residential/business, exclusions,
  send method/type, export status, salutation, email, and requested-by data;
- editor list.

Upload results distinguish success, failure, success-with-errors, and row
details.

#### Contact dialog: selected nested controls

The same dialog is used for individual contact add and edit. Its save closes
the dialog only when the Angular form is valid; the parent sends the result.
For contacts without a subscription, new-contact defaults use the list's
publication-event restrictions or list send type. When both send methods are
allowed, Super Rich and Billionaire contacts default to Personally with the
current user as signatory; other contacts default to Centrally. Existing
contacts without a subscription fall back to the list send type and a
calculated address type when those values are absent.

| Control | Client behavior | Selected server checks |
|---|---|---|
| Send method | Options are restricted by the list's allowed send method. Selecting Personally sets the current user as signatory; selecting another method clears it. | The create/update handlers check the method enum and the publication event's allowed method. Personally requires a signatory; other methods reject one. |
| Signatory | Visible and required only for Personally; changing it updates the selected user ID. | Supplied user must exist, in addition to the method rule. |
| Send type | Required in the dialog config; options follow the list's allowed send type. Changing to Email clears address type; otherwise the address helper selects one. | A supplied type must be a valid enum and compatible with the publication event. The helper accepts a null type; this does not establish a general server requirement to supply one. |
| Postal address type | Hidden for Email; otherwise marked required. The helper prefers Residential for a residential department, Business otherwise, switching to the other when only that address exists; it can still select a type when neither address exists. | A supplied address type must be a valid enum. Post and PostAndEmail require a type; Email rejects one. These checks do not establish that the corresponding postal address exists. |
| Email | Hidden for Post; otherwise the label is marked required. Unmasked contacts use available emails or, when an update needs confirmation, current/suggested choices; masked contacts see a disabled masked control. The ordinary selector displays the selected email or primary email fallback. | If supplied, the email must belong to the contact. On update, the handler assigns the email only if the contact is visible to the current user. The traced handler does not itself require an email for Email or PostAndEmail. The label alone does not establish that the selector enforces requiredness. |
| Requested by | User selector is active, not marked required. | A supplied user must exist. |
| Export status | Not an editable field in this dialog. | Individual add initializes it to None; the update command validator requires a valid ContactExportStatus. |

Both individual-contact handlers check list existence and edit-lock
permission. Individual add also checks the contact exists and returns an
already-exists result if that contact is already in the list. These
individual-contact rules should not be assumed to run for the SQL merge.

### Merge

The Marketeer-only menu entry opens a list-name search with result and selected
counts. Selections persist across result pages. The Merge button is enabled
when at least one list is selected and opens the add screen with selected IDs
in router state. The add resolver reads that state. The ordinary no-query merge
route uses the create-with-contacts endpoint, whose search-layer wrapper passes
an empty initial contact list.

The create handler checks that the selected source lists exist, marks the new
list as a master list, saves it and subsequently enqueues a merge message. The
returned ID and navigation to the new view do **not** mean the merge is
finished. The worker calls `[dbo].[MergeMarketingLists]`, saves
`FinishedImportTime`, then publishes a completion event for the destination
owner and editors. Exceptions are logged and rethrown. An unfinished master
list hides the contact-add menu; its empty-list message differs for the owner
or an editor. The view handles a merge-finished event by enabling that menu
and refreshing contacts.

The procedure inserts one destination row per distinct source contact,
copying selected send, address and email fields and setting export status to
None; the procedure does not delete the source lists. Although its comment
describes precedence by selection order, the GUID table type has only an ID
and the query numbers rows with `ORDER BY (SELECT NULL)`. The winning source
for duplicate-contact details is therefore not guaranteed by this query.
The procedure has no explicit check for contacts already in the destination.
Queue publication and database work are separate calls in the traced code;
transaction boundaries, partial failures, retries, duplicate processing,
notification delivery, recovery and deployed permissions remain unverified.
An existing feature scenario describes deduplication and a notification, but
was not run here. No live merge was performed.

### Marketing List product review decisions

On 2026-12-02, the user approved retaining the documented high-level list
search and management flow, with merge available to Marketeers. Detailed
fields, permissions and production merge behavior remain open for review.
The prototype merge simulation is not approved as production behavior.

## Reports

The report page provides report selection, criteria, generation, preview, and
download. Domain menu entries can open the same page with a report group
already selected.

### Reports product review decisions

On 2026-12-02, the user approved retaining report selection, criteria,
generation, preview and download. Production report contents, permissions,
detailed criteria and delivery behavior remain open for review; the prototype
reports are synthetic.

## Portability prototype

The [standalone prototype](../prototype/index.html) provides local Marketing
Lists search, create, view, edit, synthetic contact membership and a merge
simulation. The simulation requires two lists and creates a new list with
deduplicated local contacts while leaving the sources unchanged; this is a
prototype choice, not a verified production rule. It has no authentication or
role enforcement, and does not implement consent, subscriptions, locking,
uploads or marketing exports.

Reports provides local count summaries and a synthetic CSV download, not the
production report metadata, server-side criteria, viewer or report download.
All prototype data is synthetic and persists only in the browser.

## Administration

### Access

Administration is visible to System Administrator, Department Administrator,
and Central Marketing roles. Individual tabs are further role restricted.

### Areas

- Users: departments, instruction/client-services access, roaming
  instructions, roles, marketer businesses/departments, audit/compliance
  departments, and property-management teams.
- Departments: division, administrators, department details, and departmental
  teams.
- Showovers: role and copied availability.
- Templates: document-template administration.
- Dotmailer: integration configuration.
- Topics and subscriptions: marketing communication configuration.
- Legitimate-interest rules: business area, entity type, customer journey,
  topic, and subscription mapping.
- Portal document visibility: filters and visible-document table with portal
  role, document category/type/state, operation, service line, and DocuSign
  flag.

Administration edit screens use focused dialogs or pages with Cancel and Save,
and selected routes use dirty-navigation protection.

## Configuration

Configuration is System Administrator only. Translation administration supports
export and import:

- export language/translation data;
- select an import file;
- validate file presence and extension;
- display import errors;
- browse/select the file;
- run the import.

## Source evidence

`src/app/marketing-list/`, `src/app/report/`,
`src/app/administration/`, and `src/app/config/`. Marketing List contact
dialog and default logic: `src/app/common/modals/edit-marketing-list-contact-modal/`
and `src/app/common/helpers/marketing-list-contact-modal-common.helper.ts`.
Server evidence under `src/`: `KnightFrank.Antares.Domain/MarketingLists/`
command handlers, custom validators and `Helpers/MarketingListContactValidator.cs`;
`KnightFrank.Antares.Search/MarketingList/CommandHandlers/CreateMarketingListWithContactsCommandHandler.cs`;
`WebJobs/KnightFrank.Antares.WebJobs.MarketingList/MessageHandlers/MergeMarketingListsQueueMessageHandler.cs`;
`KnightFrank.Antares.Database/Procedures/MergeMarketingLists.sql`; and
`KnightFrank.Antares.Database/Types/GuidList.sql`.
