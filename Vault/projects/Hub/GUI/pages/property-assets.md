# Development, building, estate, phase, and portfolio pages

These pages are the property-asset hierarchy screens. They are entered from
property search/view and from related-record links; they are not independent
work surfaces in the main menu.

## Development

### Routes

- development add/edit;
- development view;
- related buildings and activities.

### Regions

- development identity and address;
- hierarchy/property relationships;
- activity list;
- building list;
- attachments and notes where available.

### Development form variants

The shared Property form selects a Development-specific client configuration.
These are source observations, not complete Development API parity:

| Field or group | Client configuration | Selected server checks |
|---|---|---|
| Agency | Required; Sole, Joint and Multiple allowed; Sole is the client configuration default. Changing agency rebuilds configuration. | Create, update and property-to-development conversion handlers validate against the same three agency codes. |
| Manager | Required in the client. | Each of those handlers checks that the submitted manager user exists. |
| Offices | Required in the client; selection opens in an edit panel. | The Development department mapper delegates to the shared mapper with managing-department-count validation disabled, so an empty office list is accepted by that mapper. Non-empty lists are checked for unique department IDs, department existence and valid supplied department-type IDs. Further rules outside that mapper are not ruled out. |
| Agents | Required in client configuration for Joint or Multiple; nested under the manager section. Before create/update, the client clears agents for other agency types. | The handlers call an agents mapper; its complete requiredness and party rules are not reconciled here. |
| Developer and estimated completion date | Configured without a client required flag. | Handlers pass developer to a party mapper; complete developer and date validation remain open. |
| Address and characteristics | Characteristics are configured; external address lookup is configured only when the model has no property ID. | Create/update/conversion validate the main and supplied alternate address and call the characteristics mapper. Update also checks existing verified-address permissions; conversion is a separate path. |

The client manager and office flags do not prove equivalent server
requiredness. In particular, the office mapper allows an empty list even
though the client marks offices required.

Source: Angular `property-add-edit.config.ts`, template and component;
`Development/CommandHandlers/CreateDevelopmentCommandHandler.cs`,
`UpdateDevelopmentCommandHandler.cs`, `ConvertPropertyCommandHandler.cs` and
`Relations/DevelopmentDepartmentsMapper.cs`;
`Common/CommandHandlers/Relations/BaseDepartmentsMapper.cs`.

## Building

### Routes

- building add/edit;
- building view;
- related activities.

### Regions

- building identity and address;
- parent development/estate;
- floors or areas;
- activities, attachments, and notes.

### Building form and floor reconciliation

The shared Property form selects Building configuration for residential and
commercial Building types. Its breakdown is shown on update, not create.
The observations below cover selected paths, not all rules or live behavior.

| Field or group | Client behavior | Selected server behavior |
|---|---|---|
| Property type and division | Property type is required. On update the type selector is disabled for a Building; on create, a Building already linked to a Development disables both type and division changes. | Create/update check the division enum. Their command validators require an address but do not themselves contain the Property command's type-definition rule; the attribute mapper separately checks whether submitted attributes are allowed for the type and country. Do not infer the full accepted type set from these checks. |
| Address | Main and alternative address use the shared controls. External address lookup is configured only when the model has no property ID. | Create/update validate the main and any alternate address. Update rejects a main or alternate address change by a non-Data Administrator when the existing address has a verification timestamp. |
| Development | Optional Development card. When its link changes, pre-save offers to copy characteristics. | When a Development ID is supplied, both handlers check it exists and is visible to the user. Create copies characteristics when requested; update does so when requested and the Development ID is present. The characteristics mapper validates the result. |
| Attributes and characteristics | Both groups are configured. Attribute definitions depend on country and type; hidden characteristics are cleared before save. | Both command validators apply the shared Property attribute-value validator to supplied values when the collection is non-empty. The attribute mapper checks allowed attributes and fills applicable ranges; the characteristics mapper checks referenced IDs and their configured country/type group. This is not a guarantee that every configured field is required. |
| Property management | Shared company, contacts and details controls are used. | Both handlers call the shared mapper's validation: supplied company and contacts must exist, and a non-empty contact list must be unique. This does not by itself require a company or contact. |
| Current owner | Create command carries the selected current owner; update uses a different command. | Create checks supplied contact, company and address references. If contact or company is present, it creates an Investment/Freeholder ownership using the address country's currency. |

The update-only **Building breakdown** manages floors and their linked
properties; it is distinct from the Property commercial area-breakdown
editor. In edit mode, adding a floor first selects a Property not already in
the current breakdown and requests one without a Building; it creates a floor
with that property. Additional properties can be added from a residential
floor's menu, with search limited to that floor's division. Removing the last
property also removes its floor. Rename uses a schema with minimum 1 and
maximum 128 characters; floor and property removals require confirmation.
Selection offers to copy Building characteristics to the added property.

The update mapper rejects duplicate property IDs, checks they exist and checks
for associations with a different Building. It rejects a submitted floor with
no properties, repeated existing floor IDs and existing floor IDs outside the
Building; an empty overall floor collection is not rejected by those checks.
It reconciles submitted floors and links against existing ones, and can copy
characteristics to newly linked properties. Client search filters are not a
substitute for these server checks.

**Reorder verification:** the drag handler moves entries in a shallow-cloned
`filteredFloors` array, while the update command maps the original
`buildingFloors` and their existing `order` values. No order update is visible
in that handler. Verify persistence after drag, save and reload before
specifying reorder as a working production behavior.

Sources: Angular `property/property-add-edit/`,
`common/attributes/building/building-breakdown/` and
`common/models/commands/building/`; server `Building/Commands/`,
`Building/CommandHandlers/` and
`Property/CommandHandlers/Relations/BuildingPropertiesMapper.cs`.

## Estate

### Routes

- estate edit;
- estate view.

### Regions

- estate identity and address;
- parent/child property relationships;
- related activity and ownership information.

### Estate form and linked-property reconciliation

The shared form also dispatches Estate create commands, despite the route
summary above focusing on edit and view. Residential and commercial Estate
types select Estate configuration.

| Field or group | Client behavior | Selected server behavior |
|---|---|---|
| Type and division | Property type is required; on update the type selector is disabled. | Both handlers check the division enum. The Estate command validator requires an address and validates supplied attribute values but does not itself implement the Property command's type-definition rule. Other mapper and database constraints remain possible. |
| Address | Shared address controls and conditional external lookup apply. | Create/update validate the main and any alternate address. On update, a verified existing address cannot be changed by a non-Data Administrator, including its alternate address. |
| Attributes, characteristics and property management | These use the shared form and are not marked required by the Estate-specific configuration. | Estate uses the shared attribute-value validator for non-empty submitted collections and an attribute mapper with type/country allowance checks. It checks characteristic IDs and country/type group membership. The management mapper checks supplied company/contact references and contact uniqueness. |
| Properties | The editable list is configured for Property assets. Add blocks an Unknown property type; search excludes current selections and properties linked to an Estate, and can open an external create flow. Remove changes the local list. The command sends the remaining property IDs. | The mapper rejects duplicate or missing IDs and properties linked to a different Estate. Null or empty IDs clear existing links; otherwise omitted existing links are removed and new links are added. It validates existing linked properties' types and publishes property-update events for link changes. This does not establish event delivery or transactional guarantees. |

Both Building and Estate update handlers invoke the related-Activity
attribute/characteristic updater when the submitted sync flag is true. The
shared client calculates that flag on update only for UK residential,
non-Development assets with changed attributes or characteristics. Successful
downstream propagation has not been verified.

Sources: Angular `property/property-add-edit/`,
`common/attributes/property/properties-list/` and
`common/models/commands/estate/`; server `Estate/Commands/`,
`Estate/CommandHandlers/` and `Common/CommandHandlers/Relations/BasePropertyMapper.cs`.

## Phase

### Routes

- phase list and preview are embedded in the Development view;
- `/phase/:phaseId/development/:developmentId/activity/add` opens the
  phase-context overview-activity creation flow.

### Regions

- phase cards with identity, dates, unit count and price;
- add/edit and preview side panels;
- related overview-activity links.

### Phase panel and server reconciliation

The Development view supplies the parent ID to the phase list. These are
checked-in source observations, not live persistence or access tests.

| Field or behavior | Client source | Selected server source |
|---|---|---|
| Name | Required; maximum 128 characters. New models start with no name. | The create/update base validator requires a nonempty name of length 1–128. |
| Launch and completion dates | Optional date controls, initialized to null on create. The panel config declares no relationship between the two dates. | Both are nullable command fields; the Phase base validator declares no date-order rule. Other layers and actual input parsing remain unverified. |
| Comment | Optional rich-text editor; schema maximum 25,000 characters, initial value null. | The base validator specifies length 0–25,000 and the Phase mapper sanitizes the HTML. Check actual sanitized output and any other validation separately. |
| Currency and price range | Currency is not marked required; the enum selector hides its empty option. New phases use the current user's currency; edit uses the stored currency or falls back to the current user's currency when absent. Both price endpoints are optional and initially null. The shared range template applies default nonnegative, less-than-10^15 and two-decimal validators; its minimum input binds the maximum input as `max`. | The command carries currency and both prices in asset details. The traced Phase base validator has no currency, price-range or cross-field rules. Do not infer server acceptance from this alone. |
| Hide on web / coming soon | Optional checkbox controls; a new asset-details model does not explicitly initialize either flag. Edit uses stored values. | Both nullable values are included in asset details; the traced Phase base validator does not impose a required value. Verify actual control defaults and downstream publication. |
| Main image and name | At most one uploaded file is allowed; size comes from runtime gallery configuration. The upload control loads allowed extensions using Marketing Photograph configuration even for a Phase, but submits the Phase Main Photograph document type. Image name appears when an image is loaded/uploaded and has a 200-character client maximum. Removing the image clears the name. | On create, a supplied image's Phase document type is checked. Update adds, soft-deletes or replaces an image according to presence and external-document ID. When the external ID is unchanged, the traced update handler has no explicit image-name update branch; verify editing a name without replacing the image. Phase command validators do not themselves specify an image-name length. |
| Parent and concurrency | Add opens a fresh model; edit copies the card values and version. The development ID is supplied by the containing list and the URL. | Create checks that the Development exists and is visible; update checks both entities and fetches the phase under that Development, then maps the version. These checks do not prove all endpoint authorization or live conflict behavior. |
| Save and feedback | Normal Save runs the shared form-summary validation and is disabled while busy. Successful create/edit updates the phase list and emits an audit-refresh event; edit also refreshes latest asset views. The error handler displays and rethrows errors, but the subscription teardown closes the panel on completion **or error**. | Create/update save the database before moving a new image from temporary storage and publishing its resize event. Actual failure recovery and transaction boundaries require verification; a failed response does not by itself prove nothing persisted. |
| Preview and list | The list shows a loading spinner or empty state and orders cards by creation time. The context menu opens preview, edit, removal and phase-context activity creation; related activities load on first menu opening. Preview shows resolved statuses, dates, comment, price, flags and image name. | The list query returns Development phases with details, images and unit counts. The preview query resolves asset statuses and an image thumbnail. These observations do not establish live data freshness. |
| Delete | The user must confirm; the request includes the displayed phase version. On success the client removes the card. | The handler finds the phase under the supplied Development, checks visibility, rejects it when the activity repository finds an Activity whose asset ID is the phase ID, then marks it deleted, maps the version, saves, audits and publishes a deletion event. Repository filters and event delivery are not verified here. |

```gherkin
Scenario: Deleting a phase with an associated activity
  Given the activity repository finds an activity whose asset ID is the phase ID
  When the Phase delete validator runs
  Then it rejects the deletion
```

Sources: Angular `phase/phase.module.ts`, `phase/phase-list-control/`,
`phase/phase-add-edit-panel/`, `phase/preview-panel/`,
`common/components/activity/marketing/main-image-upload/` and
`common/attributes/price-range-control/`; server `PhaseController.cs`,
`Phase/Commands/`, `Phase/CommandHandlers/`, `Phase/PhaseHelpers/`,
`Phase/PhaseMapperProfile.cs` and `Phase/QueryHandlers/`. No create, edit,
image upload or deletion was executed for this trace.

## Portfolio

### Routes

- `/company/:companyId/portfolio/add` and
  `/contact/:contactId/portfolio/add`;
- `/portfolio/edit/:portfolioId` and `/portfolio/:portfolioId`;
- `/portfolio/:portfolioId/activity/add`.

### Regions

- portfolio identity and valuation flag;
- included properties/assets;
- ownership and activity relationships;
- attachments and notes.

### Portfolio form and lifecycle reconciliation

The following is a source trace, not a live save, deletion or authorization
test. The edit form has a Characteristics heading but no characteristic
editor in the traced template.

| Field or behavior | Client source | Selected server source |
|---|---|---|
| Entry and initial model | Company- and Contact-context create resolvers load the parent and seed it as the first owner; edit resolves the existing portfolio. A fresh model starts with an empty property list and characteristic map. | Create and update have distinct commands. The client sends name, owners, property IDs, selected characteristics, valuation flag and version; its command uses version zero when the model has none. |
| Name | Required; maximum 128 characters. | The shared create/update validator requires a nonempty name of length 1–128. |
| Owners | At least one owner is required. Search offers Contact or Company for ownership, excludes company contacts and supports external creation. When adding a company, the client clears its address. Removing owners updates the local list. | The command validator requires a nonempty collection and each entry to contain either a contact or a company, but not both. The owner mapper rejects prospect-only contacts and a company-only owner with an address; it checks uniqueness and referenced contacts, companies and addresses, then reconciles the owner collection. Further database and visibility rules may apply. |
| Valuation | The checkbox config exists only when the current user has the `ValuationsParent` role; the fresh model does not explicitly initialize its boolean. | The valuation-role mapper rejects a requested valuation flag without a current valuation role, and rejects changes to an existing valuation-restricted portfolio if the current valuation role is absent or different. Create/update invoke this mapper and may update security attributes; the UI role condition is not proof of endpoint access. |
| Properties | The multiple-select panel queries properties with the current owners and the existing IDs selected. IDs not returned by the query are marked protected; on selection save the editor retains matching existing protected entries and adds the selected properties. Individual removal requires confirmation. No property list required flag is shown. | The shared mapper treats null or empty submitted IDs as clearing the list; otherwise it requires unique IDs and checks their existence before reconciling links. The Portfolio mapper checks the entity's existing properties for Unknown type **before** calling that reconciliation. This trace does not establish an equivalent check on every newly submitted property. |
| Characteristics | The command serializes selected entries from the model's characteristic map, but the edit template's Characteristics section contains no editor. | The characteristics mapper checks referenced IDs and validates them for the Portfolio property type, then maps the collection. Verify preservation on edit with representative data; do not infer editing support from the heading. |
| Save and cancel | Save runs form-summary validation and is disabled while saving. On success it unblocks navigation and opens the Portfolio view; create additionally shows a success message. On failure it shows errors and clears the saving flag. Cancel unblocks navigation and returns to the originating Company/Contact for context-create, Dashboard for other create contexts, or the portfolio for edit. | Update loads the portfolio, checks existence and visibility, maps the submitted version and invokes the relationship mappers. Both handlers save, audit and publish portfolio events; successful event delivery and conflict handling are not established. |
| View and masking | The Details, Activities, Instructions, Notes and Attachments tabs are rendered; History is conditional on the portfolio not being masked. The header's edit/actions and the notes content are also gated by masking. If all owner cards are masked, the component shows available contact negotiators instead of the owner list. | The query checks portfolio visibility, suppresses property results when not visible and applies owner visibility masking. These are selected source rules, not a complete permission matrix or a live test. |
| Delete | The view opens a delete modal and submits ID and version. On success it redirects to the sole owner when there is one, otherwise Dashboard. Related-entity error parameters are translated for the error message. | The delete validator rejects a portfolio with associated Properties, Activities or Instruction assets and returns the relevant entity types. The handler checks visibility, marks the portfolio deleted, maps the version, saves, audits and publishes a deletion event. Repository filters, concurrency responses and delivery remain unverified. |

```gherkin
Scenario: Portfolio owners require a contact or company
  Given a submitted owner has neither a contact ID nor a company ID
  When the Portfolio command validator validates the owner
  Then the owner is rejected
```

Sources: Angular `portfolio/portfolio-add-edit/`, `portfolio/portfolio-view/`,
`common/attributes/property/portfolio-properties-list/` and
`common/attributes/asset/panels/property-list-panel/`; server
`PortfoliosController.cs`, `Portfolio/Commands/`, `Portfolio/CommandHandlers/`,
`Portfolio/PortfolioHelpers/PortfolioDeleteValidator.cs`,
`Portfolio/QueryHandlers/PortfolioQueryHandler.cs` and
`Common/CommandHandlers/Relations/BasePropertyMapper.cs`. No Portfolio data
was changed for this trace.

## Shared behavior

- Asset pages preserve the current parent context when opened from a property
  view.
- Add/edit pages use shared address, relationship, attachment, and notes
  controls.
- Save refreshes the asset and its parent/related lists.
- Invalid or missing parent identifiers show the standard not-found outcome.
- Dirty-navigation protection applies to asset edit flows where the route
  includes the shared navigation-block guard.

## Source evidence

`src/app/development/`, `src/app/building/`, `src/app/estate/`,
`src/app/phase/`, and `src/app/portfolio/`, plus their feature routing and
view/edit components.
