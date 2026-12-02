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

- phase overview;
- related activity.

### Regions

- phase identity and status;
- parent development/building relationship;
- related activities and property records.

## Portfolio

### Routes

- portfolio add/edit;
- portfolio view;
- related records.

### Regions

- portfolio identity and manager;
- included properties/assets;
- ownership and activity relationships;
- attachments and notes.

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
