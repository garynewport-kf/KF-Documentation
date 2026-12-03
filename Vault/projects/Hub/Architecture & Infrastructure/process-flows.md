# Hub process flows

## Status

These are source-derived first-pass flows. They document confirmed behaviour for the Thirdfort asynchronous journey and several high-value business processes, including contact address/property-association changes and user reassignment. Other property, contact, churn-risk, and integration journeys remain open.

## Generic asynchronous processing

```mermaid
flowchart TD
    trigger["API request, webhook, timer, or domain event"] --> publish["Publish queue or Service Bus message"]
    publish --> receive["WebJobs host receives message"]
    receive --> resolve["Resolve feature handler through dependency injection"]
    resolve --> validate["Validate message and business preconditions"]
    validate -->|invalid| logError["Log error and apply host retry behaviour"]
    validate -->|valid| process["Execute business operation"]
    process --> persist["Persist SQL, blob, search, or integration result"]
    persist --> success["Complete message"]
    process -->|failure| logError
```

## Thirdfort request

```mermaid
flowchart TD
    request["Thirdfort request message"] --> validateRequired["Validate required-check data"]
    validateRequired -->|errors| response["Queue Thirdfort response with errors"]
    validateRequired -->|valid| validateId["Validate identity-check data"]
    validateId -->|errors| response
    validateId -->|valid| build["Build Thirdfort transaction"]
    build --> send["Send request to Thirdfort"]
    send -->|external errors| response
    send -->|accepted| save["Save contact-to-transaction external ID"]
```

Source: `src/WebJobs/KnightFrank.Antares.WebJobs.Thirdfort/MessageHandlers/ThirdfortRequestQueueMessageHandler.cs`.

## Thirdfort response and report

```mermaid
flowchart TD
    response["Thirdfort response message"] --> contact["Load contact and latest CDD validity"]
    contact --> exists{"Contact exists?"}
    exists -->|no| fail["Log and rethrow processing failure"]
    exists -->|yes| errors{"Response contains errors?"}
    errors -->|yes| markError["Set Thirdfort error status and description"]
    errors -->|no| download["Download Thirdfort transaction report"]
    download --> blob["Create CDD PDF in Blob Storage"]
    blob --> attachment["Add current contact attachment"]
    attachment --> cleanup["Delete transaction record"]
    cleanup --> acknowledge["Acknowledge Thirdfort inbox message"]
    markError --> audit["Record changed business state"]
    acknowledge --> audit
    audit --> publish["Publish CDD validity updated event"]
```

Source: `src/WebJobs/KnightFrank.Antares.WebJobs.Thirdfort/MessageHandlers/ThirdfortResponseQueueMessageHandler.cs`.

## Notification preparation and delivery

```mermaid
flowchart TD
    trigger["Timer, webhook, or domain event"] --> message["Publish PrepareNotificationsQueueMessage"]
    message --> handler["Notification handler receives message"]
    handler --> validateEntity["Validate entity exists and type is supported"]
    validateEntity -->|invalid| error["Log error; halt processing"]
    validateEntity -->|valid| recipients["Determine recipients based on entity type"]
    recipients --> filter["Filter recipients by notification-type enablement"]
    filter --> security["Apply security access checks for secure notification types"]
    security --> recipients_final["Final recipient list"]
    recipients_final --> persist["Create NotificationRecipient records for each recipient"]
    persist --> queue_broadcast["Queue BroadcastNotificationsQueueMessage"]
    queue_broadcast --> queue_mobile["Queue BroadcastMobileNotificationsQueueMessage"]
    queue_mobile --> title["Generate notification title based on type"]
    title --> complete["Message processing complete"]
```

Source: `src/WebJobs/KnightFrank.Antares.WebJobs.Notifications/MessageHandlers/PrepareNotificationsQueueMessageHandler.cs`.

## Activity notification flow (example: outstanding KYC)

```mermaid
flowchart TD
    timer["Daily timer trigger"] --> retrieve["Query activities with outstanding KYC"]
    retrieve --> load_activities["Load activity, parties, and CDD validity records"]
    load_activities --> for_each["For each activity with outstanding KYC"]
    for_each --> get_contacts["Get related contact/party records"]
    get_contacts --> lookup_recipients["Look up recipients assigned to activity"]
    lookup_recipients --> prepare_msg["Build PrepareNotificationsQueueMessage"]
    prepare_msg --> queue["Queue notification message"]
    queue --> next["Process next activity or complete"]
    next --> sends["Recipients receive notifications via BroadcastNotifications and BroadcastMobileNotifications handlers"]
```

Source: `src/WebJobs/KnightFrank.Antares.WebJobs/CommandHandlers/ActivityOutstandingKycTobCommandHandler.cs`.

## CDD validity retriggering cascade

```mermaid
flowchart TD
    event["CDD validity changed for Contact or Company"] --> retrigger_msg["Publish CddValidityRetriggerStatesQueueMessage"]
    retrigger_msg --> handler["CddValidityRetriggerStatesQueueMessageHandler receives"]
    handler --> load_entity["Load contact or company"]
    load_entity --> valid_type{"Entity type valid?"}
    valid_type -->|no| error["Reject message; log error"]
    valid_type -->|yes| exists{"Entity exists?"}
    exists -->|no| fail["Entity-not-found error"]
    exists -->|yes| find_requirements["Find related requirements<br/>active, Applicant role, CDD present"]
    find_requirements --> find_instructions["Find related instructions<br/>active, Client role, CDD not null"]
    find_instructions --> find_activities["Find related activities<br/>active, non-representing, Vendor/Landlord, CDD submitted"]
    find_activities --> publish_requirements["Publish retrigger event for each requirement"]
    publish_requirements --> publish_instructions["Publish retrigger event for each instruction"]
    publish_instructions --> publish_activities["Publish retrigger event for each activity"]
    publish_activities --> complete["Cascade complete; downstream handlers recalculate"]
```

Source: `src/WebJobs/KnightFrank.Antares.WebJobs.CddValidity/MessageHandlers/CddValidityRetriggerStatesQueueMessageHandler.cs`.

## Soft opt-in consent refresh cycle

```mermaid
flowchart TD
    timer["Configured frequency timer"] --> load_contact["Load contact and consent records"]
    load_contact --> get_orgs["Get current active organisation units for contact"]
    get_orgs --> for_each["For each organisation unit"]
    for_each --> has_business{"Contact has business\nwith this org unit?"}
    has_business -->|no| clear["Clear existing consent expiry if present"]
    has_business -->|yes| consent_exists{"Valid consent\nexists?"}
    consent_exists -->|no| create["Create soft opt-in consent"]
    consent_exists -->|yes| still_active{"Contact still\nactive?"}
    still_active -->|yes| clear_expiry["Clear expiry/removal dates"]
    still_active -->|no| set_expiry["Set new expiry based on config"]
    create --> set_date["Assign expiry date from configuration"]
    set_date --> next_org["Move to next org unit"]
    clear --> next_org
    clear_expiry --> next_org
    set_expiry --> next_org
    next_org --> audit["Audit all state transitions"]
    audit --> save["Save contact consents"]
    save --> reindex["Reindex search"]
    reindex --> notify["Send SoftOptInYes or SoftOptInContinuation email"]
    notify --> complete["Consent refresh complete"]
```

Source: `src/WebJobs/KnightFrank.Antares.WebJobs.SoftOptIn/CommandHandlers/SoftOptInCommandHandler.cs`.

## Document-to-PDF conversion and storage

```mermaid
flowchart TD
    request["Document conversion request queued"] --> handler["WordToPdfConversionQueueMessageHandler receives"]
    handler --> validate["Validate conversion parameters"]
    validate -->|error| error["Log error; apply retry policy"]
    validate -->|valid| load_doc["Load source document"]
    load_doc --> convert["Convert to PDF via backend service"]
    convert --> blob["Store PDF in Azure Blob Storage"]
    blob --> notify["Notify completion or trigger dependent process"]
    notify --> attachment["Create document attachment record if needed"]
    attachment --> complete["Conversion complete; mark as sent to external systems"]
```

Source: `src/WebJobs/KnightFrank.Antares.WebJobs/MessageHandlers/WordToPdfConversionQueueMessageHandler.cs`.

## Tenancy lifecycle integrations

```mermaid
flowchart TD
    tenancy["Tenancy lifecycle trigger"] --> slm["Queue SlmTenancyQueueMessage"]
    slm --> slmHandler["Load tenant and landlord parties without Qube person IDs"]
    slmHandler --> slmLookup["Look up people in SLM using TenancySlmRef"]
    slmLookup -->|API failure| slmError["Record TenancyQubeException"]
    slmLookup -->|People returned| slmMatch["Match people by name and company"]
    slmMatch -->|Matched| saveQube["Save QubePersonId"]
    slmMatch -->|Not matched| matchError["Record QubePersonRecordNotMatched exception"]
    saveQube --> slmComplete["Save tenancy parties"]
    matchError --> slmComplete

    startTimer["Daily Fixflo start command"] --> startFilter["Select managed UK residential tenancies<br/>starting today or already started and not expired"]
    startFilter --> startParties["Load unsent landlord, tenant, and permitted-occupier parties"]
    startParties -->|Eligible| publishStart["Publish FixfloTenancyStarted event"]
    publishStart --> markSent["Mark published parties as sent to Fixflo"]
    startParties -->|No eligible parties or non-UK property| startSkip["Log and skip"]

    endTimer["Daily Fixflo end command"] --> endFilter["Select UK residential tenancies<br/>whose configured expiry offset has elapsed"]
    endFilter --> endParties["Load parties previously sent to Fixflo"]
    endParties -->|Eligible| publishEnd["Publish FixfloTenancyEnded event"]
    publishEnd --> resetSent["Reset IsSentToFixflo flags"]
    endParties -->|No eligible parties or non-UK property| endSkip["Log and skip"]

    churnTimer["Churn-risk update message"] --> churnLoad["Load tenancy"]
    churnLoad --> churnChanged{"Churn-risk changed?"}
    churnChanged -->|no| churnDone["No persistence"]
    churnChanged -->|yes| churnSave["Save tenancy and audit state change"]
    churnSave --> churnNote["Create tenancy note"]
    churnNote --> churnSearch["Refresh tenancy search fields"]

    archiveTimer["Out-of-hours archival command"] --> archiveFilter["Select eligible managed ILM tenancies<br/>expired more than six months with no current replacement"]
    archiveFilter --> archiveUpdate["Set Adiuvo removal and auto-removal flags"]
    archiveUpdate --> archiveSave["Save changes and audit"]
```

Sources:

- `src/WebJobs/KnightFrank.Antares.WebJobs.SlmTenancy/Services/SlmTenancyService.cs`
- `src/WebJobs/KnightFrank.Antares.WebJobs/CommandHandlers/Tenancy/Started/Fixflo/PublishFixfloTenancyStartedEventWithStartingDateCommandHandler.cs`
- `src/WebJobs/KnightFrank.Antares.WebJobs/CommandHandlers/Tenancy/Ended/Fixflo/PublishFixfloTenancyEndedEventWithEndingDateCommandHandler.cs`
- `src/WebJobs/KnightFrank.Antares.WebJobs/MessageHandlers/UpdateTenancyChurnRiskStatusQueueMessageHandler.cs`
- `src/WebJobs/KnightFrank.Antares.WebJobs/CommandHandlers/RemoveExpiredTenanciesFromOutOfHoursCommandHandler.cs`

## Brochure generation and completion

```mermaid
flowchart TD
    request["GenerateBrochureQueueMessage"] --> build["Build brochure data for activity and selected images"]
    build --> template{"Template name supplied?"}
    template -->|no| allItems["Build all brochure items as custom brochure"]
    template -->|yes| lookup["Request matching template from Frontify"]
    lookup -->|not found| templateError["Raise template-not-found error"]
    lookup -->|found| templateItems["Build items for the selected template"]
    allItems --> audit["Build audit metadata and Frontify request"]
    templateItems --> audit
    audit --> publish["Publish GenerateBrochure event to Frontify topic"]
    publish -->|publish failure| publishError["Raise publish failure"]
    publish -->|published| frontify["Frontify processes brochure"]
    frontify --> completeMsg["CompleteBrochuresQueueMessage"]
    completeMsg --> activity["Validate activity exists and read service line"]
    activity --> residential{"Residential sales or lettings?"}
    residential -->|no| completeSkip["No Frontify completion call"]
    residential -->|yes| complete["Call Frontify CompleteBrochure"]
    complete -->|API error| completeLog["Log Frontify API error"]
```

Sources:

- `src/WebJobs/KnightFrank.Antares.WebJobs/MessageHandlers/GenerateBrochureQueueMessageHandler.cs`
- `src/WebJobs/KnightFrank.Antares.WebJobs/MessageHandlers/CompleteBrochuresQueueMessageHandler.cs`

The inspected handlers publish the request and invoke Frontify completion. PDF storage and delivery notification are not implemented in these two handlers and require tracing elsewhere.

## Integration result handlers

```mermaid
flowchart TD
    response["External integration response"] --> type{"Result type"}

    type -->|HomePpl reference check| homeLoad["Load tenancy, party, and risk-report blob"]
    homeLoad --> homeStore["Store risk report in Blob Storage"]
    homeStore --> homeAttach["Attach report to permitted occupier, tenant, or guarantor"]
    homeAttach --> homeSave["Save progression state and publish status event"]
    homeSave --> homeSearch["Refresh tenancy progression search index"]
    type -->|HomePpl validation IDs| homeIds["Update validation IDs for tenant or permitted occupier"]
    homeIds --> homeIdsSave["Save tenancy progression records"]
    type -->|HomePpl error| homeError["Store reference-check error and reset party statuses"]

    type -->|TDS success| tdsAccepted["Set deposit status registered<br/>store certificate URL and API reference"]
    type -->|TDS failure| tdsFailed["Set deposit status not registered"]
    tdsAccepted --> tdsDownload{"Certificate URL available and download succeeds?"}
    tdsDownload -->|yes| tdsAttach["Store certificate blob and attach current document"]
    tdsDownload -->|no| tdsNoAttach["Log download failure or skip attachment"]
    tdsFailed --> tdsSave["Save progression state and errors"]
    tdsAttach --> tdsSave
    tdsNoAttach --> tdsSave
    tdsSave --> tdsNotify["Publish deposit registration result"]
    tdsAttach --> qubeQueue["Queue Qube tenancy and attachment synchronization"]

    type -->|Qube synchronization| qubeValidate["Validate ID and supported entity type"]
    qubeValidate --> qubeFresh{"Last successful sync is later than message RequestTime?"}
    qubeFresh -->|yes| qubeSkip["Log and skip message"]
    qubeFresh -->|no| qubeLoad["Load entity view model"]
    qubeLoad --> qubeSend["Send entity or tenancy attachments to Qube"]
```

Sources:

- `src/WebJobs/KnightFrank.Antares.WebJobs/MessageHandlers/HomePplResultQueueMessageHandler.cs`
- `src/WebJobs/KnightFrank.Antares.WebJobs/MessageHandlers/TDSResultQueueMessageHandler.cs`
- `src/WebJobs/KnightFrank.Antares.WebJobs/MessageHandlers/QubeSynchronizationQueueMessageHandler.cs`

## Email consent, suppression, and delivery

```mermaid
flowchart TD
    dotmailerTimer["Dotmailer suppression timer"] --> enabled{"Suppression job enabled?"}
    enabled -->|no| disabled["Log disabled and stop"]
    enabled -->|yes| runLog["Initialize Dotmailer run log"]
    runLog --> unsub["Import suppressed contacts since last run"]
    unsub -->|initial run| clear["Clear existing suppression records first"]
    unsub -->|new suppression| saveSuppressions["Save per-business suppression records"]
    saveSuppressions --> notifySuppressed["Queue local suppression command for incremental imports"]
    unsub --> resub["Import modified contacts since last run"]
    resub --> removeSuppressions["Remove matching per-business suppression records"]
    notifySuppressed --> runSuccess["Log suppression run success"]
    removeSuppressions --> runSuccess

    queued["Dotmailer email queued"] --> markStarted["Mark queue item started"]
    markStarted --> contact{"Contact and email still exist?"}
    contact -->|no| skipDeleted["Skip deleted contact"]
    contact -->|yes| consent["Resolve business-specific consent"]
    consent --> integrity{"Email-type consent still valid?"}
    integrity -->|no| skipConsent["Do not send"]
    integrity -->|yes| sendDotmailer["Send through Dotmailer"]

    emailQueue["SendEmailQueueMessage"] --> loadEmail["Load email and validate size"]
    loadEmail --> status{"Status is Outbox or Error?"}
    status -->|no| skipStatus["Log and skip"]
    status -->|yes| whitelist["Filter recipients by allowed-address whitelist"]
    whitelist -->|none remain| treatSuccess["Treat as handled without sending"]
    whitelist -->|recipients remain| strategy["Select email server strategy and send"]
    strategy -->|success| sent["Mark Sent and mark recipients sent"]
    strategy -->|failure| retry["Increment retry count and save error"]
    retry --> thrown["Rethrow to queue wrapper"]
    retry -->|five or more failures| error["Mark email Error; status remains eligible for sending"]
```

Sources:

- `src/WebJobs/KnightFrank.Antares.DotmailerWebJob/Suppressions/DotmailerSuppressionsManager.cs`
- `src/WebJobs/KnightFrank.Antares.DotmailerWebJob/Suppressions/Steps/Unsubscribes/UnsubscribesStepRunner.cs`
- `src/WebJobs/KnightFrank.Antares.DotmailerWebJob/Suppressions/Steps/Resubscribes/ResubscribesStepRunner.cs`
- `src/WebJobs/KnightFrank.Antares.DotmailerWebJob/Emails/Handlers/BaseEmailHandler.cs`
- `src/WebJobs/KnightFrank.Antares.WebJobs.Email/MessageHandlers/SendEmailQueueMessageHandler.cs`

## Contact address and property-association changes

The contact address endpoints update a Contact's residential and business
address associations. They are distinct from changing a Building or
Development's `PropertyManagementContact` list.

```mermaid
flowchart TD
    residential["PUT /contacts/{id}/residentialaddresses"] --> service["ContactsService loads current associations and preserves the supplied contact version"]
    business["PUT /contacts/{id}/businessaddresses"] --> service
    addBusiness["POST /contacts/{id}/businessaddress"] --> service
    service --> createRecords["Create missing address/property records and prepare ContactPropertiesCommand"]
    createRecords --> update["ContactPropertiesCommandHandler loads Contact and captures old state"]
    update --> validate["Validate and assign current address associations"]
    validate --> instruction{"Removed address belongs to a current instruction?"}
    instruction -->|yes, no replacement supplied| reject["Reject with Contact_Address_RelatedToInstructions"]
    instruction -->|yes, replacement supplied| replace["Publish address-replacement event for affected instruction parties"]
    instruction -->|no| persist["Save contact associations and version"]
    replace --> persist
    persist --> removed{"Any address associations removed?"}
    removed -->|yes| partyUpdate["Publish ContactPropertyRemovedEvent"]
    partyUpdate --> activeParties["Update matching parties on current Activities, Requirements, and Offers"]
    removed -->|no| primary{"Primary address changed?"}
    activeParties --> primary
    primary -->|yes| notify["Queue primary-address notification and NorthStar update"]
    primary -->|no| audit["Audit association and consent changes"]
    notify --> audit
    audit --> qube["Synchronize to Qube when Contact is Qube-synchronized"]
```

### Observed rules and side effects

- `GET /contacts/{id}/address` supplies the existing associations used by the
  update service. The residential and business update paths preserve existing
  associations while applying the supplied collection; the command carries the
  Contact version.
- The address mapper soft-removes omitted residential address associations
  (`NotCurrent = true`, `IsPrimary = false`). When consent validation is
  enabled, the residential collection must have at most one primary address,
  must not duplicate existing address IDs, and must include required consent
  values.
- If an address being removed is linked to a current Instruction, removal is
  rejected with `Contact_Address_RelatedToInstructions` unless an
  `UpdateInstructionsContactAddressCommand` supplies a replacement. For each
  affected instruction, the replacement event updates matching billing,
  credit-control, or client party addresses through the Instruction update
  handler.
- After removal, `ContactPropertyRemovedEventHandler` updates only matching
  parties on current Activities, Requirements, and Offers. For Activity and
  Requirement billing-contact roles it clears the address; for other matching
  Activity/Requirement parties and current Offer parties it assigns the
  Contact's new primary address.
- If a removed residential address is not still used by another current
  Contact and its Property is a `ResidentialAddress`, the associated Property
  is changed to `Unknown`, audited, and refreshed.
- In the `ContactPropertiesCommandHandler` path, changing the primary address
  queues a primary-address notification and a NorthStar Contact update. A
  residential primary address change also requests tenancy-agreement
  regeneration and publishes `ContactPrimaryResidentialAddressChangedDomainEvent`.
  Contact address and consent changes are audited; Qube synchronization is
  requested only when the Contact is already Qube-synchronized.
- Ownership updates are conditional: when `UpdateOwnerships` is set, current
  ownerships for listed addresses receive the corresponding primary/secondary
  ownership type. New or overlapped ownerships are created only when the
  address command includes the relevant ownership command.
- Separate ownership-create/update commands can change a Contact's primary
  residential address through `ContactAddressUpdatedEventHandler`. That path
  marks the selected ContactAddress primary and correspondence-confidential,
  saves it, queues a primary-address notification, requests agreement
  regeneration, and audits the change.

This flow does not establish a general edit endpoint for property-management
contacts. Building and Development create mappings accept
`ManagementCompanyContactsIds`; their update mappings ignore the
`PropertyManagementContact` collection.

Sources:

- `src/KnightFrank.Antares.Api/Controllers/ContactsController.cs`
- `src/KnightFrank.Antares.Api/Services/Contact/ContactsService.cs`
- `src/KnightFrank.Antares.Domain/Contact/CommandHandlers/ContactPropertiesCommandHandler.cs`
- `src/KnightFrank.Antares.Domain/Contact/CommandHandlers/Relations/ContactPropertyMapper.cs`
- `src/KnightFrank.Antares.Domain/Contact/EventHandlers/ContactAddressUpdatedEventHandler.cs`
- `src/KnightFrank.Antares.Domain/Contact/EventHandlers/ContactPropertyRemovedEventHandler.cs`
- `src/KnightFrank.Antares.Domain/Instruction/EventHandlers/UpdateInstructionContactAddressEventHandler.cs`
- `src/KnightFrank.Antares.Domain/Property/CommandHandlers/CreateContactPropertiesCommandHandler.cs`
- `src/KnightFrank.Antares.Domain/Building/BuildingMapperProfile.cs`
- `src/KnightFrank.Antares.Domain/Development/DevelopmentMapperProfile.cs`
- `src/Tests/KnightFrank.Antares.Domain.UnitTests/Contact/CommandHandlers/ContactPropertiesCommandHandlerTests.cs`
- `src/Tests/KnightFrank.Antares.Domain.UnitTests/Contact/EventHandlers/ContactAddressUpdatedEventHandlerTest.cs`

## User reassignment

`POST /users/user/reassignment` validates and queues the request; the API
returns `200 OK` after enqueueing, not after tenancy or downstream updates
complete.

```mermaid
flowchart TD
    request["POST /users/user/reassignment"] --> validate["Require non-empty new user, existing users and role, SystemAdministrator, and both users holding selected role"]
    validate -->|invalid| error["Return validation error"]
    validate -->|valid| enqueue["Queue ReassignUserQueueMessage with old/new user, role, and current user"]
    enqueue --> accepted["API returns OK"]
    enqueue --> trigger["ReassignUser queue trigger publishes message to handler"]
    trigger --> role{"RoleCode"}
    role -->|PropertyManager| pmQuery["Find progressions assigned to old manager; tenancy is PreLet or Current and not fallen through"]
    pmQuery -->|none| noPm["Return without updates"]
    pmQuery -->|found| pmBulk["Bulk update PropertyManagerId to new user"]
    pmBulk --> pmSideEffects["Per progression: audit, refresh tenancy search, publish PropertyManagerUpdated event, synchronize tenancy to Qube"]
    pmSideEffects --> pmFailure{"Per-progression follow-up throws?"}
    pmFailure -->|yes| warn["Log warning; continue; database reassignment is not rolled back"]
    pmFailure -->|no| pmDone["Continue to next progression"]
    role -->|EotBusinessSupportCoordinator or SeniorEotOperationsCoordinator| eotQuery["Find progressions assigned to old coordinator; tenancy is PreLet or Current and not fallen through"]
    eotQuery -->|none| noEot["Return without updates"]
    eotQuery -->|found| eotBulk["Bulk update EndOfTenancyCoordinatorId and audit changed progressions"]
    role -->|other role| noBranch["No matching reassignment branch in this handler"]
```

### Observed rules and boundaries

- The command handler requires the current user to be a
  `SystemAdministrator`; validates that both users and the selected role exist;
  and requires both users to have that role. A missing `NewUserId` is rejected.
- `ReassignUserQueueMessage` is consumed by the WebJobs
  `Api.Settings.Queue.ReassignUser` trigger. The trigger can be disabled by
  `Disable_ReassignJob`.
- The `PropertyManager` branch selects `TenancyProgression` records whose
  `PropertyManagerId` is the old user and whose Tenancy status is `PreLet` or
  `Current`, excluding fallen-through Tenancies. The query has no explicit
  Tenancy-type filter. It bulk-updates the manager ID before its per-record
  follow-up work.
- Each Property Manager follow-up records audit data, refreshes the tenancy
  search index, publishes a `PropertyManagerUpdated` event to the Tenancy
  Service Bus topic (including old manager/current user and Residential
  Lettings/GB metadata), and requests Qube synchronization. The event is the
  integration boundary for downstream task reassignment; the handler does not
  directly update an external task store.
- Exceptions in a Property Manager per-record follow-up are caught and logged
  as warnings, then processing continues. Because the manager IDs are bulk
  updated before these follow-ups, this path is not atomic and does not roll
  back those IDs when an individual follow-up fails.
- The `EotBusinessSupportCoordinator` and
  `SeniorEotOperationsCoordinator` branches use the same Tenancy status and
  fallen-through filters, update `EndOfTenancyCoordinatorId`, and record audit
  changes. This handler does not run the Property Manager search refresh,
  integration-event, task-reassignment, or Qube-sync path for those roles.
- The worker contains explicit branches for these three role codes; this is
  not a generic reassignment of every user-owned record.

Sources:

- `src/KnightFrank.Antares.Api/Controllers/UsersController.cs`
- `src/KnightFrank.Antares.Domain/User/Commands/ReassignUserCommand.cs`
- `src/KnightFrank.Antares.Domain/User/CommandHandlers/ReassignUserCommandHandler.cs`
- `src/KnightFrank.Antares.Common/Queue/Messages/ReassignUserQueueMessage.cs`
- `src/WebJobs/KnightFrank.Antares.WebJobs/Functions.cs`
- `src/WebJobs/KnightFrank.Antares.WebJobs/MessageHandlers/ReassignUserCommandHandler.cs`
- `src/Hub.Contracts/IntegrationEvents/Tenancy/TenancyPropertyManagerUpdatedEvent.cs`

## Search indexing and projection consistency

The following is a representative source-derived Contact path, not a guarantee
that every entity or write follows the same route. Search indexing runs
separately from the request and its SQL changes.

```mermaid
flowchart TD
    change["Contact create, update or soft delete"] --> save["Save Contact changes to SQL"]
    change --> event["Publish Contact domain event"]
    event --> buffer["Base entity handler buffers Elasticsearch message"]
    buffer --> aggregate["Aggregate matching buffered messages"]
    aggregate -->|successful HTTP response| queue["Azure Storage Elasticsearch queue"]
    queue --> worker["Elasticsearch WebJob dispatches by entity type"]
    worker --> feed["Contact feed reads dbo.ElasticSearchContact"]
    save -.->|projection data| feed
    feed --> kind{"PropertiesToUpdate supplied?"}
    kind -->|no| full["Upsert full Contact document"]
    full --> related["Optionally bulk-update selected related documents"]
    kind -->|yes| partial["Partial update selected Contact fields and LastWriteTime"]
    full --> index["Elasticsearch Contact index"]
    partial --> index
    index --> search["Contact SearchSelect queries index; enriches results"]
    timer["Configured tenancy refresh timer"] --> due["Search indexed non-deleted tenancies with past break or review date"]
    due --> queuedRefresh["Buffer full Tenancy and eligible partial Activity updates"]
    queuedRefresh -->|successful job| queue
```

### Observed behaviour and consistency boundaries

- Contact create, update and delete handlers save the Contact and publish
  domain events. Deletion sets `Deleted` rather than physically deleting the
  Contact; the Contact SQL projection includes that flag. The ordinary
  SearchSelect matching branch and the duplicate-check descriptor apply a
  deleted filter; SearchSelect also has a separate `IncludeContactIds` branch
  outside that matching branch, so this is not a universal exclusion rule.
- The base entity handler buffers messages containing the entity type and ID
  and, when applicable, related-entity flags. The message does not identify the
  original create/update/delete action. The aggregate client combines matching
  type, ID, related type and note-reindex flag within its in-memory buffer:
  partial property sets are unioned, a full update dominates partial updates,
  and related flags are combined. This is not global or durable deduplication.
- The API queue publisher calls `PublishAllMessages` after a successful HTTP
  response. The transaction filter normally commits an EF transaction after
  an action without exception, though automatic transactions can be disabled.
  SQL commit and queue publication are separate; an atomic transactional
  outbox is not established by this path. `SyncMediator.PublishAsync` does not
  await the task returned by MediatR; the inspected code does not establish
  that every asynchronous handler has completed before queue publication.
- The Elasticsearch queue trigger is configured by
  `Api.Settings.Queue.ElasticSearch` and can be disabled by
  `Disable_ElasticsearchJob`. The dispatcher selects a registered feed by
  entity type; it logs an unknown type as a warning and returns. Feed
  exceptions are logged and rethrown for host-level handling. The WebJob
  operation publishes buffered messages on success, separately from any
  preceding SQL or Elasticsearch changes.
- For a full Contact message, the feed reads the SQL view and upserts the
  document by ID. A missing full Contact projection is an error, not evidence
  of an index deletion. Related flags can then cause separate partial bulk
  updates of Activity, Referral, Tenancy, Requirement and Instruction
  documents. A partial Contact message instead reads the requested view columns
  and `LastWriteTime`, including null values, and returns after the partial
  update without that full-message related propagation.
- The inspected Elasticsearch client suppresses HTTP 404 for single partial
  updates and deletes; a partial update for a missing indexed document can
  therefore return without creating it or throwing. Bulk methods check the
  top-level HTTP status but do not inspect individual item failures, so a
  successful HTTP response alone does not establish that all related
  documents were updated. Related updates are multiple operations, not one
  atomic SQL/Elasticsearch transaction.
- Contact SearchSelect reads Elasticsearch hits and subsequently enriches
  portal account data. Its duplicate-check path uses a separate descriptor
  and limits results to 25. Search results can lag a successful SQL write:
  queue processing, projection updates and search visibility are distinct
  steps. The inspected write methods specify neither an explicit index refresh
  nor an optimistic concurrency/version check; do not infer a visibility
  deadline, message ordering, or eventual convergence guarantee.
- The scheduled tenancy refresh is controlled by
  `Api.Settings.WebJob.TenancyRefresh.Crontab` and `Disable_TenancyJob`.
  It searches existing non-deleted tenancy documents for a next break or
  review date before `DateTime.Today`, in pages of 1,000. For each match it
  buffers a full Tenancy refresh and, where the Activity ID is non-empty, a
  partial Activity update of `TenancyBreaksAndLeaseExpiryDates`. Because
  selection is index-backed and limited to these dates, this is not evidence
  of a complete rebuild, reconciliation, or repair of missing documents.

Production queue retry and poison handling, ordering, refresh settings,
monitoring, reconciliation procedures, ownership and acceptable staleness
remain to be confirmed with Operations. These observations are not a
production SLA or proof of recovery after a failed or missed update.

Sources:

- `src/KnightFrank.Antares.Domain/Contact/CommandHandlers/CreateContactCommandHandler.cs`, `UpdateContactCommandHandler.cs`, and `DeleteContactCommandHandler.cs`
- `src/KnightFrank.Antares.Domain/Common/EventHandlers/BaseEntityEventHandler.cs` and `src/KnightFrank.Antares.Common/Helpers/SyncMediator.cs`
- `src/KnightFrank.Antares.Common.Azure/Services/AzureStorage/GenericQueueMessageClient.cs` and `AggregateElasticSearchQueueMessageClient.cs`
- `src/KnightFrank.Antares.Api/App_Start/Middleware/QueueMessagePublisherHandler.cs` and `src/KnightFrank.Antares.Api/TransactionFilter.cs`
- `src/WebJobs/KnightFrank.Antares.WebJobs/Functions.cs` and `src/WebJobs/KnightFrank.Antares.WebJobs.Common/WebJobsOperationHolder.cs`
- `src/WebJobs/KnightFrank.Antares.WebJobs.Elasticsearch/Handlers/ElasticSearchQueueMessageHandler.cs`, `RefreshTenanciesCommandHandler.cs`, and `Feeds/ContactFeed.cs`
- `src/KnightFrank.Antares.Database/Scripts/Views/ElasticSearch/ElasticSearchContact.sql`, `src/KnightFrank.Antares.Common/IO/SqlFeed.cs`, and `KfElasticsearchClient.cs`
- `src/KnightFrank.Antares.Search/Contact/QueryHandlers/ContactSearchSelectPageableQueryHandler.cs`, `ContactSearchSelectPageableSearchDescriptor.cs`, and `ContactDuplicateSearchPageableSearchDescriptor.cs`
- `src/KnightFrank.Antares.Search/Tenancy/QueryHandlers/TenanciesToRefreshQueryHandler.cs` and `TenanciesToRefreshSearchDescriptor.cs`
- `src/Tests/KnightFrank.Antares.Common.Tests/Azure/Services/AggregateElasticSearchQueueMessageClientTests.cs`

## Selected handler errors, retries and reconciliation

These are source traces of three selected paths, not a production runbook or a
claim that every handler has the same retry behaviour.

```mermaid
flowchart TD
    email["Email queue message"] --> emailValidate["Validate existence and size"]
    emailValidate -->|exception| host["Standard queue wrapper logs and rethrows"]
    emailValidate -->|valid| send["Filter recipients and send"]
    send -->|send or follow-up throws| emailError["Save error and increment SendRetries; rethrow"]
    send -->|no allowed recipients| emailSent["Mark Sent without sending"]
    emailError --> host
    emailError -->|five or more| errorStatus["Set Error; remains eligible for later attempts"]

    qube["Qube Contact synchronization message"] --> fresh{"LastSuccessfulSync later than message RequestTime?"}
    fresh -->|yes| skip["Log and skip"]
    fresh -->|no| qubeCall["Load Contact and call Qube"]
    qubeCall -->|some failures handled inside service or helper| notify["Log; notify where configured; may return normally"]
    qubeCall -->|exception escapes| host

    thirdfort["Thirdfort request message"] --> validate["Validate and call Thirdfort"]
    validate -->|validation or returned API errors| response["Buffer error response for Contact"]
    validate -->|exception escapes| host
    validate -->|accepted| record["Save external transaction ID against Contact"]
    poll["Scheduled Thirdfort inbox poll"] --> match{"Closed or aborted transaction has local ID match?"}
    match -->|yes| pollResponse["Buffer response for matched Contact"]
    match -->|no| unmatched["No response queued for that transaction by this poll"]
```

### Queue and retry boundaries

- The main WebJob wrapper deserializes the queue message, invokes the handler,
  and calls `operation.Succeeded()`, which publishes buffered messages. When an
  exception escapes the action or success publication, the wrapper logs it,
  marks the operation failed and rethrows. A normal handler return does not
  establish that an external operation succeeded.
- The main host selects the standard queue processor unless
  `Api.Settings.UseExponentialStrategy` parses as true. The optional
  exponential processor releases a failed message with a randomized delay
  based on visibility timeout and dequeue count, capped at 600 seconds, until
  its `MaxDequeueCount` is reached; success and the limit are delegated to the
  SDK base processor. The host can configure queue visibility timeout and batch
  size. Actual production settings, SDK retry limit and poison handling must
  be confirmed; do not infer them from the email record's retry counter.
- Batch email uses a separate timer-driven `BatchQueueWrapper`, not that
  standard processor. It invokes the email handler on dequeues below five;
  at dequeue count five or greater it copies the message to its configured
  poison queue before invoking the handler, then deletes the original.
  Exceptions during an attempt are logged and the message is not explicitly
  deleted in that failure path. Queue deletion errors can also be logged by
  the wrapper. Visibility, subsequent delivery and operational handling
  depend on the queue and deployment configuration.

#### Checked-in retry defaults (source-derived, not production-verified)

The WebJobs `App.config` carries these values; production values are applied by
deployment configuration that has not been inspected.

| Setting | Checked-in value | Effect |
|---|---|---|
| `Api.Settings.UseExponentialStrategy` | `true` | Selects `ExponentialQueueProcessor` |
| `Api.Settings.EventQueueVisibilityTimeout` | `10` seconds | Base delay for retry calculation |
| `Api.Settings.EventQueueMaxPollingInterval` | `15` seconds | Applied only when not in development mode |
| `Api.Settings.EventQueueBatchSize` | `32` | Messages fetched per poll |
| `Api.Settings.Queue.BatchEmailSize` / `VisibilityTimeout` / `MaxConcurrency` | `20` / `1` / `5` | Batch email wrapper |
| Poison queue | `<queue name>-poison` | SDK default naming; batch email uses `<BatchEmail queue>-poison` explicitly |

The source never sets `MaxDequeueCount` for the standard processor, so the
WebJobs SDK default applies (understood to be 5; confirm against the pinned SDK
version). Using the exponential formula, a failing message is released after
about `10 s x 2^dequeueCount x (0.8-1.2)`, roughly 40, 80, 160 and 320 seconds
for the first four failures, capped at 600 seconds; the failure at the maximum
dequeue count is moved to the poison queue by the SDK base processor. The batch
email wrapper has its own fixed limit of five dequeues. The `MonitorQueuesLength`
job (crontab `0 * * * * *`, every minute) reports each queue's length and its
`-poison` queue length as telemetry; no source shows a poison-queue replay or
alerting procedure, so those remain operational questions.

No handler-level idempotency mechanism is established by this trace. A message
redelivered after a partial failure may repeat side effects unless the specific
handler guards against it; idempotency is not established generically and needs per-handler review.
### Email: errors and repeat delivery

- The handler validates existence and total size before checking status or
  entering its send/error-update block. Those early exceptions are logged and
  rethrown, but this handler does not increment `SendRetries` for them.
- `Outbox` and `Error` statuses are eligible to send; other statuses are
  logged and skipped. A failure in preparation, sending or the normal
  success follow-up increments `SendRetries`, saves error details, sets
  `Error` at five or more failures, and rethrows. Five is a status threshold,
  **not** a hard limit on future attempts. The existing unit tests exercise
  the fourth and fifth failures and the eligibility of `Error`.
- If the whitelist removes every recipient, the special exception path logs
  a warning and calls the success routine without sending. That routine marks
  the email and all original recipients sent and performs its tenancy
  follow-up; this status alone is not proof of delivery.
- Sending happens before saving the sent status and subsequent tenancy search
  follow-up. If sending succeeds but later work fails, persisted status and
  error details depend on the failure point; reprocessing can create a
  duplicate-send risk. Neither this ordering nor the status check proves
  exactly-once delivery.
- The delayed-message scheduler selects `ScheduledToSend` records, changes
  them to `Outbox`, saves and publishes email/text messages. It is not, in
  the inspected code, a general reconciliation job for `Outbox` or `Error`
  records. It saves before queue publication, so a publication failure is a
  separate recovery concern.

### Qube: selective failure reporting and stale-message guard

- The handler rejects an empty ID or unsupported type with an exception.
  For Contact, it compares `LastSuccessfulSync` with the message's
  `RequestTime`, skips if the former is strictly later, otherwise loads the
  current Contact and invokes the Qube helper.
- `RequestTime` is a getter-only property initialized to the current time on
  construction. The queue wrapper deserializes with Newtonsoft.Json settings
  whose custom converter targets export events, not Qube messages. A local
  Newtonsoft.Json 13.0.3 probe of an equivalent getter-only timestamp ignored
  the serialized timestamp and used the construction time. This raises a
  stale-message-guard risk; verify an actual Qube queue-message round trip
  before relying on original request-time ordering. This probe was not an
  end-to-end queue test.
- On the Contact path, `QubeApiClient` logs non-success HTTP responses and
  calls failure-email and failure-queue notification services before returning
  null. `QubeServiceBase` returns an error result; the Contact command attempts
  to store `QubeErrorOccurred` and itself logs and swallows exceptions.
  Exceptions inside the base service are also logged
  and notification is attempted. Failure email is configuration-dependent;
  the failure queue service excludes specific request types. These
  notifications are not proof of a successful replay or reconciliation.
- The surrounding `QubeHelper` logs and swallows most exceptions, but rethrows
  `PropertyLandlordsDuplicateInQubeException`; it can also skip calls in a
  disabled mode. Other entity paths have overrides or bypass this helper, so
  the Contact sequence is not universal. A normally completed queue invocation
  may therefore represent a skipped or failed external synchronization.
- The base service records `LastSuccessfulSync` for a successful response
  without warnings or errors; successful responses containing warnings or
  errors notify instead. The timestamp comparison is not a global idempotency
  guarantee, and the inspected path does not establish a consumer or replay
  policy for the separate Qube failure queue.

### Thirdfort: error responses and partial reconciliation

- Request validation errors and client-returned errors buffer a response
  message rather than throwing. The client turns HTTP 400, 401 and 403 into
  error responses; other unhandled responses and exceptions propagate.
  Accepted requests save the external transaction ID locally **after** the
  external call. If the external call succeeds but local saving or subsequent
  processing fails, a retry may issue another request; no end-to-end
  deduplication guarantee was established.
- The scheduled inbox poll fetches messages and matches closed or aborted
  transaction events by locally stored external ID. A matched event buffers
  a response; a closed/aborted event without a local match is neither queued
  as a response nor added to the acknowledgement list by this handler. This
  poll processes known IDs, not a complete reconciliation of externally
  created transactions missing locally.
- For a matched aborted event, the poll buffers an error response, deletes
  its local transaction record and acknowledges the inbox message before the
  wrapper publishes buffered messages. Failure between these steps can leave
  them inconsistent. For successful report processing, the response handler
  downloads and stores a blob, saves the Contact attachment and removes the
  local transaction, then calls the inbox acknowledgement. These are separate
  external and local operations; the inspected callers do not inspect the
  error response returned by `AcknowledgeMessage`.
- `POST thirdfort/retrigger/{contactId}` is a separate user-invoked recovery
  path: it is allowed only when the latest Contact CDD validity has
  `ThirdfortError`, buffers a new request and sets the status to `Pending`.
  It is not evidence that all failed requests or unmatched inbox messages are
  automatically retried or reconciled.

**Open verification:** confirm production queue configuration, failure-queue
consumers, visibility and poison procedures, alerts, ownership, replay
authorization and reconciliation of external side effects. Verify the actual
Qube timestamp round trip and email/Thirdfort failure windows before prescribing
operational replay. No production messages were sent or replayed in this trace.

Sources:

- `src/WebJobs/KnightFrank.Antares.WebJobs/Functions.cs`, `Program.cs`, `JsonSettings.cs`, and `QueueWrappers/BatchQueueWrapper.cs`
- `src/WebJobs/KnightFrank.Antares.WebJobs.Common/WebJobsOperationHolder.cs`, `HubQueueProcessorFactory.cs`, and `ExponentialQueueProcessor.cs`
- `src/WebJobs/KnightFrank.Antares.WebJobs.Email/MessageHandlers/SendEmailQueueMessageHandler.cs` and `CommandHandlers/DelayedMessagesQueueCommandHandler.cs`
- `src/WebJobs/KnightFrank.Antares.WebJobs/MessageHandlers/QubeSynchronizationQueueMessageHandler.cs` and `src/KnightFrank.Antares.Common/Queue/Messages/QubeSynchronizationQueueMessage.cs`
- `src/KnightFrank.Antares.Domain/Common/Services/Qube/Helpers/QubeHelper.cs`, `Services/QubeApiClient.cs`, `QubeServiceBase.cs`, `QubeFailureQueueService.cs`, and `QubeFailureEmailService.cs`
- `src/KnightFrank.Antares.Domain/Contact/CommandHandlers/SendContactToQubeCommandHandler.cs`
- `src/WebJobs/KnightFrank.Antares.WebJobs.Thirdfort/MessageHandlers/ThirdfortRequestQueueMessageHandler.cs` and `ThirdfortResponseQueueMessageHandler.cs`
- `src/KnightFrank.Antares.Domain/ExternalServices/Thirdfort/Client/ThirdfortClient.cs`, `CommandHandlers/ThirdfortReportRequestCommandHandler.cs`, and `RetriggerThirdfortRequestCommandHandler.cs`
- `src/KnightFrank.Antares.Api/Controllers/ThirdfortController.cs`
- `src/Tests/KnightFrank.Antares.WebJobs.Email.UnitTests/MessageHandlers/SendEmailQueueMessageHandlerTests.cs` and `src/Tests/KnightFrank.Antares.Domain.UnitTests/ExternalServices/Thirdfort/CommandHandlers/ThirdfortReportRequestCommandHandlerTests.cs`

## Process documentation gaps

- Tenancy churn-risk journey.
- Property-management contact edit path; the inspected Building/Development update mappings do not update this collection.
- Requirement auto-match and scheduled notification flow.
- Other entity-specific indexing, full reconciliation and recovery paths; production search consistency and operational guarantees.
- User-visible outcomes and SLAs for each process.
- Retry, poison-message, and dead-letter paths for each process.
- Compensating actions when an external service succeeds but local persistence fails.
- Process owners and operational runbooks.

