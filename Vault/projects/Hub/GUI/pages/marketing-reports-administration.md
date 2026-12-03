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

### Report selection and visibility reconciliation

The following describes the checked-in source, not a live report-server or
authorization test. The Angular report page itself contains a group selector,
report search and an iframe; report-specific criteria, rendering and export
inside the external viewer require separate verification.

| Control or behavior | Source-derived rule |
|---|---|
| Group and report | The route resolver retrieves report metadata. The group options include All and the returned groups; `groupCode` selects a group when matched. With no group, reports from all returned groups are combined; otherwise the selected group's reports are used. The list is sorted by translated label. |
| Report search | Search filters the current list by a case-insensitive label substring; an empty search returns the list. Selecting a report sets the group, navigates with `reportId` and `groupCode`, and adds it to latest views. If a URL report ID cannot be found in the current list, the search control navigates to Dashboard and shows a success-message code; confirm the actual user experience before treating this as intended. |
| Viewer | A selected report creates a URL only when the configured report folder and report filename are present. It uses the configured report root and folder, application URL, current user ID and embedded-viewer parameters. The iframe is rendered only with a URL and while not disposed. The client marking a URL trusted is not evidence that the viewer permits the request. |
| Metadata visibility | The server filters each group's reports using the current user's primary department, service line and country. If **any department include** exists for a report, the result is solely whether the user's department is included: the helper returns immediately, without testing department exclusions, service line or country. Without department includes, a matching department exclusion rejects it; service-line includes then require a match and proceed to country checks, otherwise a matching service-line exclusion rejects it. Country includes require a match; absent includes, a matching country exclusion rejects it. |
| Group hierarchy | The metadata query selects groups whose `ParentId` is null before constructing subgroups from that same result. Consequently the traced query does not load non-root groups into that lookup. Whether deployed data or another path supplies nested groups remains unverified. |
| Download | `GET reports/download/{reportId}` is a separate flexible-report download path: it retrieves a flexible-report record and streams its blob with content type, size and disposition. It is not evidence that the embedded report viewer's download uses the same path or has the same access checks. |

Empty groups, report-server criteria, actual contents, delivery, and direct
viewer/download authorization remain open. No report was generated or
downloaded during this trace.

Sources: Angular `report/report-view/`, `common/components/report/` and
`common/models/business/reports/`; server `ReportsController.cs`,
`Report/QueryHandlers/ReportsQueryHandler.cs`, `Report/Helpers/ReportVisibilityHelper.cs`
and `Attachment/QueryHandlers/ReportDownloadQueryHandler.cs`.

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

### Administration tabs and selected nested controls

These are source-derived conditions. The tab gates are client presentation
rules, not proof that all corresponding APIs enforce the same roles.

| Area | Client behavior and selected server checks |
|---|---|
| Tabs | Users, Departments, Dotmailer and Configurations render for System Administrator; Showovers renders for Department Administrator; Topics, Subscriptions and LIA Rules render for Central Marketing. Roles are tested independently, so one role is not automatically substituted for another. Templates and portal document visibility are separate administration routes. |
| Property-list export configuration | The configuration editor restricts service-line options to Capital Markets, Commercial Agency, Residential Lettings and Residential Sales. The default comes from the user's service line, with Other mapped to Residential Sales and an unsupported value falling back to the first allowed line. Available columns are filtered by service line and exclude visible columns; controls move and reorder columns. |
| Export configuration save | The client requires a visible selection when the visible-column list is empty and submits all dictionary entries with column code, width and order. The server handler checks System Administrator, and its command validators require at least one definition and non-empty columns in each, unique codes and orders, and non-negative order and width. The mapper checks column codes against available Activity Search or Export Property List columns. This does not establish a per-service-line column restriction on the server. |
| LIA filters | Business area, customer journey, entity type and topic filter the locally loaded mapping list. Entity type choices are Activity, Requirement and Tenancy; changing business area filters allowed journeys, and choosing a journey may set a default entity type. Topics are loaded from publication events of Topic type. |
| LIA assignment dialog | Assign is enabled when business area, entity type and journey are present; the server lookup must find that definition. The dialog offers Publication-type subscriptions with a parent, excluding existing selections; users move items between available and current lists and save the complete current ID list. Neither list config marks a selection required. |
| LIA assignment effects | The update handler saves mapping additions/removals, then processes contacts in the journey, adding absent subscriptions and soft-deleting eligible removed subscriptions with audit entries. The update loop partitions contact IDs but its inner query and loops use the full `contactIds` list rather than the batch variable; batching efficiency and repeated effects need runtime verification. The separate unassign handler filters each batch and excludes overridden or already-deleted subscriptions. No mapping was changed here. |
| LIA save feedback | The assignment dialog displays errors through the shared error handler, but closes with `true` in the subscription teardown, including on an error; the parent treats a truthy close as a reason to reload. This is a source-observed behavior, not proof the save succeeded. Verify failure UX and persistence before changing configuration. |

Sources: Angular `administration/administration.component.*`,
`administration/configurations-administration/`,
`administration/subscriptions-lia-rules-administration/`,
`common/modals/assign-subscriptions-to-customer-journey-definition-modal/` and
`common/helpers/multiple-column-selector.helper.ts`; server
`Grid/Commands/`, `Grid/CommandHandlers/UpdateExportGridDefinitionsCommandHandler.cs`,
`Grid/CommandHandlers/Relations/GridColumnDefinitionMapper.cs` and
`CustomerJourneyDefinition/CommandHandlers/`.

## Configuration

Configuration is System Administrator only. Translation administration supports
export and import:

- export language/translation data;
- select an import file;
- validate file presence and extension;
- display import errors;
- browse/select the file;
- run the import.

### Translation import/export reconciliation

| Control or path | Source-derived behavior |
|---|---|
| Export locale | Required; the form offers French (`fr`) and Spanish (`es`), initially unselected. The component refuses to export without a locale. |
| Export format and mode | Format defaults to `xlsx`, with `csv` also offered. Mode defaults to Full; Missing only selects `exportmissing` instead of `export`. The server's `TranslationFormat` enum names are `Xslx` and `Csv`, while the client sends `xlsx` for the Excel export option. The export actions bind `TranslationsExportQuery` from the query string (`[FromUri(Name = "")]`), whose `Format` property defaults to `Xslx`. Web API enum binding matches names, so `xlsx` is not a valid `TranslationFormat` value; the Excel export therefore appears to work only because the value fails to bind and the default applies, whereas `csv` binds normally. This is source-inferred and not runtime-verified; a replacement should send `Xslx` (or the server should accept `xlsx`) rather than rely on the fallback. |
| Import file | The picker requests an extension and advertises `.csv,.xlsx`; displayed validity depends on the selected file's error and error messages. The submit method itself checks file presence. A filename ending in lowercase `csv` selects `csv`; otherwise the client sends `xslx`, matching the server enum spelling. Case and invalid-file submission behavior need verification. |
| Processing | The server reads request bytes and opens the first worksheet; CSV uses a semicolon separator, while the other format uses XLSX. It reads six named columns, skips rows with blank Translation, applies importers and refreshes the translation cache after import. Atomicity, row-level errors, permissions and actual file round trips are not established. |

No import or export was run. Sources: Angular
`config/translation-administration/`; server `TranslationsController.cs`,
`Translation/Queries/TranslationFormat.cs`,
`Translation/CommandHandlers/ImportTranslationsCommandHandler.cs` and
`Translation/Import/TranslationsImporter.cs`.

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
