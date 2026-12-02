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

### Merge

The Marketeer-only menu entry opens a list-name search with result and selected
counts. The Merge button is enabled when at least one list is selected and
opens the add screen with the selected IDs. Saving that screen submits a create
command containing those IDs. Server-side merge rules and effects require
further verification.

### Marketing List product review decisions

On 2026-12-02, the user approved retaining the documented high-level list
search and management flow, with merge available to Marketeers. Detailed
fields, permissions and server-side merge effects remain open for review.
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
`src/app/administration/`, and `src/app/config/`.
