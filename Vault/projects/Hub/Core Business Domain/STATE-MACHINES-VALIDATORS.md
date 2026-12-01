# Hub Entity State Machines & Validation Rules

## Overview

This document details the state machines and validation rules that govern the behavior of Hub's core entities. Each entity follows a strict state progression model, with validations enforcing business rules at every transition.

---

## 1. Activity status changes

### Status model

Hub does not use a single `DRAFT` → `LIVE` → `COMPLETION` lifecycle for
Activities. `ActivityStatus` is a broader set of reference values, including
sales, lettings, appraisal, offer, exchanged, completed, withdrawn, and other
service-line-specific statuses. `DRAFT`, `LIVE`, `COMPLETION`, and `EXPIRED`
are not members of the source `ActivityStatus` enum.

The status values offered on create/update are configured by activity type and
filtered using context such as property type, agency type, service line,
country, department, and upload/development-pipeline context. The update
configuration also restricts available statuses when changing away from a
Development Pipeline activity. This is a target-status allow-list, not a
complete old-status → new-status transition matrix.

### Update validation and effects

`UpdateActivityCommandHandler` validates that the target status exists, maps
the update, and calls `ValidateActivityStateCommandHandler` before saving.
The state validator uses the selected target status plus service line,
activity/property type, agency, country, department, and current-user context.
It validates configured required documents, marketing elements, related
entities, marketing documents/details, CDD elements, and completed-instruction
CDD where applicable. It can also return conditional requirements for
fire-safety completion, number of storeys, sales-board information, and
leasehold details.

Validation is intentionally conditional. For example, it is bypassed for
third-party agency, Development/Phase assets, lease-advisory and
Development-Pipeline activities, and certain Residential Sales updates based
on whether the status changed and the user's country. A Residential Sales
transition from `Reserved` to `Exchanged` or `Completed` also skips this
validation when an external reservation remains active. MENA assets edited by
a MENA-based user use a separate marketing/property-element validation path.

After save, the update handler resolves configured state-change actions from
activity type, previous status, and new status. Other observed effects include:

| Target/status change | Handler behavior |
|---|---|
| `Withdrawn` | Reject outstanding offers before saving the Activity. |
| Newly `Withdrawn` or `NotSelling` | Publish `ActivityTerminatedEvent`. |
| Newly `Completed` or `Let` | Publish `ActivityCompletedEvent` when no purchasers were supplied. |
| Status changed to a configured notification status | Publish the appropriate Activity state-change notification. |
| `Completed` or `Let` target in the Activity action configuration | Invoke the requirement-satisfaction action described below. |

Offer handlers also update Activity status in specific contexts; these are
not a universal state graph. For Commercial Agency activities,
`ActivityStateHelper` can move `ToLetOnMarket` to `UnderOfferOnMarket` for an
under-offer/accepted offer, and back to `ToLetOffMarket` when a rejected or
withdrawn offer leaves no other active offer. The corresponding
`SetActivityState` action can apply a requested Activity status when an offer
is accepted, or when an accepted offer is rejected/withdrawn and no other
accepted offer remains. Reservation offers have separate `Reserved` and
`ForSaleOffMarket` handling.

### Source evidence

Reviewed `ActivityStatus`, `ActivityControlsConfiguration`,
`ValidateActivityStateCommandHandler`, `UpdateActivityCommandHandler`,
`ActivityStateHelper`, and `SetActivityState`, with the corresponding
`ValidateActivityStateCommandHandlerTests` and `SetActivityStateActionTest`.
The code establishes target validation and specific side effects; it does not
establish the generic lifecycle or error messages in the former draft.

---

## 2. Requirement status changes

### Status values offered by context

`RequirementStatus` has no `MATCHED`, `COMPLETING`, `COMPLETED`, or `EXPIRED`
values. Matches are separate records, not a Requirement status. The
`RequirementStatusConfiguration` defines available target values by
Requirement type; `RequirementControlsConfiguration` further adjusts them by
department group, user role, and country.

| Requirement context | Configured status values |
|---|---|
| Residential Purchase / Residential Lettings | `Active`, `UnderOffer`, `OnHold`, `Satisfied`, `Withdrawn` |
| Commercial Investment / Commercial Occupancy Purchase, Letting, or Any | `Potential`, `Active`, `InNegotiation`, `UnderOffer`, `OnHold`, `Satisfied`, `Withdrawn` |
| Residential Purchase with TBS managing-department group | `Active`, `UnderOffer`, `OnHold`, `Satisfied`, `PrePitch`, `Pitch`, `FeeNegotiation`, `Lost`, `Withdrawn` |
| UK Residential Lettings with Property Manager, Regional Property Manager, or Application Administrator role | The Residential Lettings values plus `CommunalTenant` |

These are available status values, not a universal old-status → new-status
matrix. The update handler records `StatusLastWriteTime` when status changes;
referral notifications are sent for `UnderOffer` and `Satisfied`.

### Validation and automatic changes

`ValidateRequirementStateCommandHandler` adds a CDD gate only when the target
is `Satisfied`, the Requirement type is Residential Purchase or Residential
Lettings, and the current user is not a System Administrator. If a CDD status
exists and is neither `Complete` nor `LegacyCDD`, API callers that set
`ThrowIfInvalid` receive `Requirement_Cdd_Not_Completed`; otherwise the result
sets `ShouldCddBeCompleted`. Other target statuses and Requirement types do
not pass through this CDD rule.

The following handler paths change Requirement status automatically:

| Trigger | Status change and guard |
|---|---|
| Reservation offer created for a Requirement | Set to `UnderOffer`. |
| Accepted non-reservation offer | Set to `UnderOffer`. |
| Offer rejected or withdrawn | Set to `Active` only when no other accepted offer remains for the Requirement. |
| Reservation offer state action | Set to `Active` only when no other qualifying new/accepted offers or reserved reservations remain. |
| Activity reaches the configured `Completed` or `Let` target | The completion action satisfies non-satisfied Requirements linked by tenancy, or qualifying Residential Purchase/Commercial Investment Requirements linked by an accepted offer. For the offer path, `ToLetOrInvestor` buying reason is excluded. The handler validates CDD, updates the status timestamp, saves, refreshes the search index, publishes an update event, and records audit state. |
| Development/Unit Activity newly reaches `Exchanged` | The Activity update path can satisfy the associated `UnderOffer` Requirement when an accepted offer exists and its CDD status is `Complete` or `LegacyCDD`. |

The Commercial Agency/Capital Markets completion helper also satisfies an
eligible Requirement associated with an accepted offer; that helper permits a
null, `Complete`, or `LegacyCDD` Requirement CDD status. These targeted
side-effects do not define every allowed manual status change.

### Source evidence

Reviewed `RequirementStatus`, `RequirementStatusConfiguration`,
`RequirementControlsConfiguration`, `RequirementTypeStatusQueryHandler`,
`ValidateRequirementStateCommandHandler`, `UpdateRequirementCommandHandler`,
`SetRequirementState`, `RequirementStateChangeWhenActivityCompleted`, and
`ActivityCompletedHelper`, with the associated handler/action unit tests.
The former generic matching-score and `MATCHED`-status examples were not
source-backed and are not used as transition requirements here.

---

---

## 3. Tenancy State Machine

### Overview
Tenancies represent active leases between tenant and landlord. They progress from creation through commencement, renewal, and expiry.

### State Diagram

```mermaid
flowchart TD
    create["Create Tenancy"] --> draft["DRAFT (pre-activation)"]
    draft -->|Right-to-Rent Check| check["Right-to-Rent verified"]
    check -->|Activate on Commencement Date| active["ACTIVE / LIVE"]
    active -->|Renewal Option Date| renewing["RENEWING"]
    renewing -->|Renewal Rejected| active
    renewing -->|Renewal Agreed| newTenancy["Create New Tenancy"]
    newTenancy --> active
    active -->|Expiry Date Reached| expired["EXPIRED"]
    active -.->|Surrender Agreed| surrendered["SURRENDERED"]
    active -.->|Force Termination| terminated["TERMINATED"]
```

### Valid State Transitions

| From | To | Trigger | Preconditions | Actions |
|------|----|---------|----|---------|
| DRAFT | ACTIVE | Activate | • Right-to-rent verified (if applicable)<br/>• All party information complete<br/>• Commencement date reached<br/>• Rent collection method configured | Activate lease, begin rent tracking |
| ACTIVE | RENEWING | Initiate Renewal | • 6 months before expiry date<br/>• Renewal option available<br/>• Notice given to other party | Create renewal proposal, notify parties |
| ACTIVE | SURRENDERED | Surrender Agreed | • Both parties (tenant + landlord) agree<br/>• Early termination authorized<br/>• Any break conditions met | Terminate lease early, vacate property |
| ACTIVE | TERMINATED | Force Termination | • Legal grounds exist (breach, forfeiture)<br/>• Proper notice given (per lease terms)<br/>• Authorized by landlord/legal | Initiate eviction if needed, vacate property |
| RENEWING | ACTIVE | Renewal Rejected | • Either party rejects renewal<br/>• No renewal agreement reached | Revert to ACTIVE for final months, plan exit |
| RENEWING | ACTIVE | Renewal Accepted | • Both parties agree new terms<br/>• New Tenancy created for renewal period | Create new Tenancy record, old Tenancy expires |
| ACTIVE | EXPIRED | Expiry Date Reached | • Current date = Expiry date<br/>• No renewal agreed | Archive tenancy, record as naturally ended |
| (Any) | CANCELLED | Cancel Pre-Activation | • Tenancy in DRAFT status<br/>• Before activation<br/>• Authorized cancellation | Discard tenancy, notify parties |

### Tenancy Activation Preconditions

```gherkin
Feature: Tenancy Activation

  Scenario: Right-to-rent must be verified before activation
    Given a Tenancy in DRAFT status created with:
      | tenantType       | "Company"                    |
      | tenantContactId  | contact-company-001          |
    
    When I attempt to activate the Tenancy
    And rightToRentVerified = false
    Then the activation fails with ComplianceException
    And the error message is "Right-to-rent verification required for company tenants"

  Scenario: Commencement date must equal or exceed today
    Given a Tenancy in DRAFT status with commencementDate = "2026-01-01"
    When the system date is "2026-12-31" (after commencement)
    Then I cannot activate the Tenancy
    And the error message is "Cannot activate a Tenancy after its commencement date"

  Scenario: Rent collection method must be configured
    Given a Tenancy in DRAFT status
    When I attempt to activate without setting rentPaymentMethod
    Then the activation fails with ValidationException
    And the error message is "Rent collection method (Direct Debit, Standing Order, etc.) must be configured"

  Scenario: Break clause verification for mid-term exits
    Given a Tenancy with breakClause = { breakDate: "2028-01-15" }
    When a Surrender request is submitted after breakDate
    Then the break conditions are waived
    But if surrendered before breakDate
    Then break penalties may apply (per lease terms)

  Scenario: Automatic activation on commencement date
    Given a Tenancy in DRAFT status with commencementDate = "2026-12-25"
    When the system date becomes "2026-12-25"
    Then the Tenancy is automatically activated
    And the status changes from DRAFT to ACTIVE
```

### Tenancy Renewal Logic

```gherkin
Feature: Tenancy Renewal

  Scenario: Renewal option opens 6 months before expiry
    Given a Tenancy expiring on "2027-06-30"
    When the system date becomes "2026-12-30" (6 months before)
    Then the Tenancy is flagged as "Available for Renewal"
    And a renewal workflow is initiated

  Scenario: Renewal terms must be agreed by both parties
    Given a Tenancy in RENEWING status
    When the landlord proposes renewal terms:
      | newExpiryDate  | "2030-06-30"           |
      | proposedRent   | £50,000 p/a (+2.2%)    |
    
    When the tenant accepts the terms:
    Then a new Tenancy record is created with:
      | previousTenancyId | original tenancy ID    |
      | commencementDate  | expiry date + 1 day    |
      | expiryDate        | "2030-06-30"           |
      | rentPerAnnum      | £50,000                |
    
    And the original Tenancy is closed/archived

  Scenario: If renewal not agreed by expiry date, tenancy expires
    Given a Tenancy in RENEWING status with expiryDate = "2027-06-30"
    When the system date becomes "2027-07-01"
    And no renewal agreement has been reached
    Then the Tenancy moves to EXPIRED status
    And the property becomes available for new letting
```

---

## 4. Offer State Machine

### Overview
Offers represent an interested party's proposal to purchase/rent a property or proceed with an activity.

### State Diagram

```mermaid
flowchart TD
    create["Create Offer"] --> pending["PENDING_REVIEW / PENDING"]
    pending -->|Vendor / landlord accepts| accepted["ACCEPTED"]
    pending -->|Vendor / landlord rejects| rejected["REJECTED"]
    pending -->|Offeror withdraws| withdrawn["WITHDRAWN"]
    accepted --> active["ACTIVE"]
    active -->|Offer expiry date passes| expired["EXPIRED"]
    active -->|Later withdrawal| withdrawn
```

### Valid State Transitions

| From | To | Trigger | Preconditions | Actions |
|------|----|---------|----|---------|
| PENDING | ACCEPTED | Vendor/Landlord Accepts | • Valid offer received<br/>• Authorized by vendor/landlord<br/>• Within expiry window | Mark offer as accepted; linked Activity status is handled by the applicable offer-state action |
| PENDING | REJECTED | Vendor/Landlord Rejects | • Offer withdrawn or below asking price<br/>• Authorized rejection | Mark offer as rejected, notify offeror |
| PENDING | WITHDRAWN | Offeror Withdraws | • Offeror changes mind before acceptance<br/>• Withdrawal authorized | Mark offer withdrawn and notify offeror |
| ACTIVE | EXPIRED | Offer Expiry Date Passes | • Current date > expiry date<br/>• No action taken | Mark offer expired; linked Activity status depends on the applicable offer-state action |
| ACTIVE | WITHDRAWN | Later Withdrawal | • Offeror withdraws after acceptance<br/>• Activity has not yet completed | Re-evaluate linked Activity through the applicable offer-state action; there is no generic `LIVE` reversion |

---

## 5. Contact Validation Rules

### Overview
Contacts are the foundation of Hub data. They must meet strict validation requirements.

### Contact Types and Required Fields

```gherkin
Feature: Contact Validation

  Scenario: Individual Contact requires minimum information
    Given a Contact with contactType = "Individual"
    When I save the Contact
    Then the following fields are required:
      | firstName    | String, 1-50 chars      |
      | lastName     | String, 1-50 chars      |
      | emailAddress | Valid email format      |
    
    And optional fields include:
      | middleNames  | String, optional        |
      | dateOfBirth  | Date, optional          |
      | phone        | Phone number, optional  |

  Scenario: Company Contact requires business information
    Given a Contact with contactType = "Company"
    When I save the Contact
    Then the following fields are required:
      | companyName  | String, 1-100 chars     |
      | crn          | UK Company Registration Number (required for UK) |
      | registeredAddress | Full address        |
    
    And optional fields include:
      | companyPhone | Phone number            |
      | vatNumber    | VAT registration number |
      | directors    | List of director contacts |

  Scenario: Contact must have at least one address
    Given a Contact without any addresses
    When I save the Contact
    Then the operation fails with ValidationException
    And the error message is "Contact must have at least one address"

  Scenario: Contact must have at least one phone or email
    Given a Contact with:
      | phones       | empty list              |
      | emails       | empty list              |
    
    When I save the Contact
    Then the operation fails with ValidationException
    And the error message is "Contact must have at least one email or phone number"

  Scenario: Email consent rules enforce opt-in/opt-out status
    Given a Contact with email = "buyer@example.com"
    When an email is sent to the Contact
    And the Contact has consentStatus = "OPTED_OUT"
    Then the email send operation fails
    And the error message is "Contact has opted out of email marketing"

  Scenario: Duplicate Contact detection
    Given Contact A with:
      | firstName  | "John"               |
      | lastName   | "Smith"              |
      | email      | "john@example.com"   |
    
    When I create Contact B with identical details
    Then the system detects a potential duplicate
    And suggests merging or discarding Contact B
    
  Scenario: Contact merge combines records
    Given Contact A and Contact B identified as duplicates
    When I approve Contact merge (A absorbs B)
    Then:
      | Contact A gets Contact B's addresses   |
      | Contact A gets Contact B's phone numbers |
      | Contact A gets Contact B's linked activities |
      | Contact B is marked as MERGED/ARCHIVED |
      | All activities linked to B now link to A |
```

### Negotiator Assignment

```gherkin
Feature: Negotiator Assignment

  Scenario: Every Contact must have a primary Negotiator (assigned staff)
    Given a Contact without a Negotiator assigned
    When I save the Contact
    Then the operation fails with ValidationException
    And the error message is "Contact must have a primary Negotiator"

  Scenario: Negotiator must be active/enabled in the system
    Given a Contact with assignedNegotiator = negotiator-inactive
    When I save the Contact
    Then the operation fails with ValidationException
    And the error message is "Assigned Negotiator is inactive; select an active Negotiator"

  Scenario: Negotiator can be changed during Contact lifecycle
    Given a Contact with assignedNegotiator = negotiator-A
    When I change assignedNegotiator = negotiator-B
    Then all future activities created will assign negotiator-B
    But existing activities linked to negotiator-A remain unchanged
```

---

## 6. Property Validation Rules

### Overview
Properties represent physical real estate assets with strict data requirements.

### Property Structure

```gherkin
Feature: Property Creation and Validation

  Scenario: Property requires complete address information
    Given a Property without a complete address
    When I save the Property
    Then the operation fails with ValidationException
    And the error message is "Property must have complete address (street, town, postcode)"

  Scenario: Property must have at least one Ownership record
    Given a Property without any Ownership records
    When I save the Property
    Then the operation fails with ValidationException
    And the error message is "Property must have at least one Ownership record"

  Scenario: Ownership percentages must total 100% (or be flexible for fractional ownership)
    Given a Property with Ownerships:
      | Contact | Percentage |
      | Owner-A | 60%        |
      | Owner-B | 30%        |
    
    When I save the Property
    Then the operation fails (if system enforces 100% rule)
    And the error message is "Ownership percentages must total 100%"

  Scenario: Property characteristics vary by type
    Given a Property with propertyType = "Office"
    When I save the Property
    Then the following characteristics should be provided:
      | totalArea      | Numeric, sqm            |
      | floors         | Integer, number of floors |
      | openPlan       | Boolean                 |
      | meetingRooms   | Integer count           |

  Scenario: Property can have multiple Tenancies simultaneously (multi-let)
    Given a Property with 5 Units
    When I create Tenancies for Units 1, 2, 3, 4, 5
    Then all 5 Tenancies are active simultaneously
    And the Property occupancy = 100% (5/5 units occupied)
    And each unit can track separate rent, parties, and renewal dates
```

---

## 7. Business Rule Summary Table

| Rule | Entity | Validation | Enforcement |
|------|--------|-----------|------------|
| Activities must have property | Activity | Property ID not null | Pre-save |
| Cannot delete property with live activities | Property | Check for LIVE/UNDER_OFFER activities | Pre-delete |
| Requirement expiry must be future date | Requirement | expiry_date > today | Pre-save |
| Offer expiry must be after creation | Offer | offer_expiry_date >= created_date | Pre-save |
| Tenancy commencement >= creation | Tenancy | commencement_date >= created_date | Pre-activate |
| CDD required for high-value activities | Activity | value > threshold → CDD required | Pre-completion |
| Right-to-rent required for tenancy activation | Tenancy | company tenant → RTR required | Pre-activate |
| Contact must have negotiator | Contact | assigned_negotiator IS NOT NULL | Pre-save |
| Requirement must have applicant | Requirement | applicant_contact_id IS NOT NULL | Pre-save |
| Offer must have offeror | Offer | offeror_contact_id IS NOT NULL | Pre-save |
| Chain activities must be linked | Activity | chain_partner_id NULL if no chain | Chain validation |
| Contact merge updates all references | Contact | Merge operation cascades | On merge |
| Soft-deleted records excluded from active queries | All | is_deleted = false | Query default |

---

## 8. State Transition Validation Matrix

### Activity and Requirement status rules

The source does not define a universal Activity or Requirement
old-status → new-status matrix. Activity target statuses are configured and
validated by context; Requirement target statuses are configured by type and
user context, with the CDD rule and automatic offer/completion effects
described in sections 1–2. Do not use the former generic matrices as
implementation requirements.

### Tenancy State Transitions Matrix

| Current state \ Target state | DRAFT | ACTIVE | RENEWING | EXPIRED | SURRENDERED | TERMINATED | CANCELLED |
|---|---:|---:|---:|---:|---:|---:|---:|
| DRAFT | - | ✅ | ❌ | ❌ | ❌ | ❌ | ✅ |
| ACTIVE | ❌ | - | ✅ | ⚠️ | ✅ | ✅ | ❌ |
| RENEWING | ❌ | ✅ | - | ✅ | ✅ | ✅ | ❌ |
| EXPIRED | ❌ | ❌ | ❌ | - | ❌ | ❌ | ❌ |
| SURRENDERED | ❌ | ❌ | ❌ | ❌ | - | ❌ | ❌ |
| TERMINATED | ❌ | ❌ | ❌ | ❌ | ❌ | - | ❌ |
| CANCELLED | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | - |

---

## Implementation Notes

### State Storage

- States stored as **foreign key references** to reference data tables (not C# enums)
  - Allows runtime configuration of valid states
  - Enables future workflow customization per division/office
- Transition validation logic typically in domain service layer
- State change events published to message queue for integrations

### Validation Enforcement Points

- **Pre-save validation**: Catch violations before database insert
- **Pre-transition validation**: Enforce state machine rules during status updates
- **Post-save events**: Publish domain events (Activity.StateChanged) for async workflows
- **Query-time filtering**: Soft-deleted, expired, and archived records excluded by default

### Testing Strategy

- Unit tests for each valid state transition
- Unit tests for each invalid transition attempt
- Integration tests for cross-entity validations (e.g., Contact + Activity + Tenancy workflow)
- Use Gherkin scenarios as acceptance criteria for complex business rules

