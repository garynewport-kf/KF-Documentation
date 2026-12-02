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

## Estate

### Routes

- estate edit;
- estate view.

### Regions

- estate identity and address;
- parent/child property relationships;
- related activity and ownership information.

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
