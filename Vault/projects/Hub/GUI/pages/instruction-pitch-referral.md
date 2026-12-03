# Instruction, pitch, and referral pages

Visual evidence: [instruction search](Screenshots/Screenshot_Instructions_Search.jpeg),
[instruction create](Screenshots/Screenshot_Instructions_Create.jpeg),
[pitch search](Screenshots/Screenshot_Pitches_Search.jpeg), and
[pitch create](Screenshots/Screenshot_Pitches_Create.jpeg).

## Instruction

The [static portability prototype](../non-angular-portability-proof.md)
offers Search and Create navigation with simplified local view/edit. It does
not implement linked parties, billing rules, CDD, registration, status
transitions, or production integrations.

### Routes

- `/instruction/search`
- `/instruction/add`
- `/instruction/edit`
- `/instruction/view`

### Search

The search page uses expandable advanced-search groups for:

- negotiators;
- client;
- address;
- public sector;
- service lines;
- department;
- divisions;
- instruction type and status;
- registration;
- CDD status and CDD requirement;
- CDD team members;
- dates.

Results support count, export, widening the search, preview, and navigation.

### Add/edit/view

Sections include:

- negotiator;
- history and pitch;
- responsible for administration;
- client;
- billing client;
- client contact details, address, phones, and emails;
- credit-control client;
- additional information;
- registration;
- property;
- related activities, requirements, referrals, and pitch.

Add/edit uses sticky Cancel and Save actions and confirmation/validation
behavior for instruction transitions.

### Selected Instruction form and server reconciliation

These are source observations for selected add/edit controls, not a complete
permission or product contract. Angular merges locally defined control config
with server metadata. The create and update handlers call the attribute
validator, which skips fields resolved as UI-hidden, API-hidden or read-only;
the handlers also call independent business validators and mappers.

| Field or context | Client configuration and server checks |
|---|---|
| Title, type, status and category | The title schema has maximum 40; create/update metadata requires title, length 1–40, and validates required type, status and category. Update metadata marks type read-only when activities exist; this metadata alone does not establish server enforcement against a changed type. |
| Department, service line and negotiator | Metadata requires all three. Update metadata makes department and service line read-only unless the current user is System Administrator, the submitted registration reference is empty, or the submitted service line is empty. The common validator checks that the service line belongs to the department. Its negotiator check compares primary and additional departments; its current-department exception is inside the additional-departments `All` predicate, so an empty additional-department list does not trigger that exception. The SAP path additionally checks an eight-digit negotiator employee number. |
| Source, country and primary asset | Create metadata requires source. Update requires it unless status is Aborted and the stored instruction had no source. Country is required for Other instructions; primary asset is required for Property instructions; the respective metadata marks each API-hidden for other types. Asset selection also passes through a relationship mapper. |
| Visibility and valuation | Create metadata requires visibility and supplies Standard as its default; update requires visibility. Create valuation metadata is API-hidden if the user has no valuation role. On update it is also hidden when an existing valuation role differs from the current user's role. A separate valuation mapper is invoked when `IsValuation` is supplied; metadata visibility alone is not proof of authorization. |
| Entry from Activity, Requirement or Referral | Activity-linked create locally makes department, negotiator, type, status, client, billing and credit-control party inactive. Requirement-linked create does the same except type remains active. Referral-linked create makes negotiator and referrals inactive. Effective metadata and server validation still apply. |
| Clients and primary client | Local config marks the client list required. Both handlers invoke the common validator, which requires at least one client and at least one primary client. For each supplied client, the contact validator requires contact and address IDs; where the contact and address are found, it validates the contact's first and last names and address. The traced validator alone does not prove that missing lookup records are rejected. |
| Billing type and invoice address | Local config marks billing type required and offers Client, Another Contact and Someone Else; company selection additionally offers Select Invoice Address and Create Invoice Address. Edit also offers Current Invoice Address when initially selected. The invoice-address field is required when the company-invoice option is selected. The local billing-contact control is required but inactive when billing is the same as client. A supplied billing contact with a contact ID is checked for contact/address IDs and, where found, a last name and valid address. |
| Custom addressee | Metadata exposes addressee fields for user-defined, selected company invoice or new company invoice addresses; update also includes updating an existing invoice. Configured maximum lengths are first name 35, last name 40, company 100, title 30, and email/each phone 128. Separately, the common validator requires company or last name for a user-defined address, new invoice or update-existing invoice; a user-defined address with a company also requires at least one phone. |
| Credit control | Local config requires a party and makes the contact control inactive; the contact is hidden when Someone Else is selected. Metadata requires someone-else name and phone in that mode. With a selected contact ID and no `ContactPhone` records for that contact, metadata instead requires phone type and number. These metadata checks are subject to field state. |
| Public sector and framework | Local config declares public-sector No and framework Don't Know defaults. The form renders framework type when public-sector is Yes, and framework name when framework type is Yes, subject to control configuration. Model default application and independent server rules require further tracing. |
| Registration system and reference | Metadata requires system; reference is read-only for SAP, otherwise required, with maximum 128. The common validator rejects a supplied nonblank SAP reference on create; on update it rejects changing the reference while both old and submitted systems are SAP, and rejects changing a system originally set to SAP. |
| Due diligence and responsible team | Metadata requires due-diligence level; it is read-only for ME Finance or a transactional non-commercial department, and supplies a CDD default for qualifying transactional, non-ME Finance cases. The reason is rendered for Not Required or Sanctions Only; create metadata requires it for a qualifying commercial transactional case when level is not CDD, while update metadata has no corresponding required rule. Both handlers independently require Central CDD when any client has a company ID. Local add config hides the team for no level/Not Required and marks it required otherwise; edit has additional activity conditions. |
| CDD status and next action | Update metadata shows CDD status only for SAP and when the service line is transactional or due diligence is not Not Required. When visible, status is required for System Administrator, CDD Team Member or CDD Flagged Contact Manager and read-only for others; next action is read-only without those roles and its allowed values depend on CDD status. The local edit config further filters status choices based on the initial status and next action. These metadata gates alone do not prove all server authorization paths. |
| Aggregated invoice client names | Create/update metadata exposes title, first name and last name only for multiple residential client contacts with SAP; last name is required in that case. Maximum lengths are 30, 35 and 40 respectively. The UI also gates the section, so effective rendering depends on both layers. |

Both handlers invoke additional party, asset, referral and security mappers.

#### Linked-create prefilling (source trace)

The three entry routes seed an `InstructionAddModel` in route resolvers before
the form opens:

| Entry | Prefilled values |
|---|---|
| Activity (`instruction-from-activity.resolver.ts`) | Type Property and status Instructed; source from the activity; negotiator from the activity's lead negotiator (loaded by user ID); department from the activity's single Managing department (not set if there are zero or several); title from the long-format property, building, development or estate address, truncated to 40 characters; primary asset from the activity's property, else building, development or estate; billing and credit-control contact from the activity's first Billing Contact party, otherwise the selected client. |
| Requirement (`instruction-from-requirement.resolver.ts`) | Same pattern with type **Other** and status Instructed; source, negotiator, department, applicant clients and billing/credit-control contact from the requirement. |
| Referral (`instruction-from-referral.resolver.ts`) | Type Property, status Instructed and the referral as the first linked referral only; no clients, asset or parties. |

Client selection from an Activity: vendors and landlords with a contact are
validated; a client without a contact and address ID produces a vendor or
landlord "incomplete address" message. If any candidate has a company, only
the primary contact selected on the route is added; otherwise all are added.

Defect observed in the Activity resolver: inside the validation `tap`, the
callback parameter is also named `validationMessages`, shadowing the outer
array, so `validationMessages.push(...validationMessages)` pushes the array into
itself and never reaches the list returned to the form. Validation messages
from `validateDataToCreateNewInstruction` therefore appear not to be surfaced
for Activity-linked create, and the failing client is silently not added. The
Requirement resolver uses a distinct name and does not share this fault. This
is a source reading; it has not been run. The Activity resolver also returns an
always-empty list of address-validation observables, so that parallel step is
a no-op.

Registration workflow, live role enforcement and individual party controls
still require reconciliation.
No Instruction save or role test was performed.

Sources: Angular `instruction/instruction-add/`, `instruction/instruction-edit/`
and `instruction/common/instruction-add-edit.schema.ts`; server
`AttributeConfiguration/EntityConfigurations/InstructionControlsConfiguration.cs`,
`Instruction/CommandHandlers/CreateInstructionCommandHandler.cs`,
`UpdateInstructionCommandHandler.cs`, `InstructionCommonValidator.cs`,
`InstructionContactBaseValidator.cs`, `InstructionClientContactValidator.cs`
and `InstructionBillingContactValidator.cs`.

### Instruction product review decisions

On 2026-12-02, the user approved retaining the documented high-level flow:
search, add/edit/view, related parties and records, registration, and validated
transitions. Detailed fields, permissions, workflow rules and exception paths
remain open for review.

## Pitch

The [static portability prototype](../non-angular-portability-proof.md)
offers Search and Create navigation with simplified local view/edit. It does
not implement linked instructions, runtime lookups, or the full production
validation and conditional fields.

### Routes

- `/pitch/search`
- `/pitch/add`
- `/pitch/edit`
- `/pitch/view`

### Search

Expandable search groups include brief received date, pitch deadline,
potential fee income, and pitch result. Results support reset sorting, PDF/XLS
export, preview, and detail navigation.

### Add/edit/view

The compact pitch form contains:

- basic information;
- instruction relationship;
- pitch details;
- Save;
- Save and Create Instruction.

The view presents the same basic information, instruction, and details regions.

### Pitch form field and server reconciliation

These are source-derived add/edit rules, not prototype behavior or product
approval. The shared field configuration applies only when its parent and
control render; runtime lookup contents are not fixed here.

| Field | Client configuration, default and server checks |
|---|---|
| Companies | Required by client config. Create and update validators require a non-empty collection; the common validator checks that the company IDs exist. |
| Project title | Required by client config; text schema maximum 128. Both command validators require non-empty, length 1–128. |
| Instruction overview | Not required by client config; both command validators specify length 0–4000. |
| Service lines | Required by client config; the page filters the resolver data to non-referral children and parents with such children. Both command validators require a non-empty collection; the common validator checks IDs exist. |
| Team lead and members | Add resolver initializes the lead to the current user. Both command validators require a lead and a non-empty user ID; member IDs are validated when supplied. The mapper checks users exist and IDs are unique across lead and members. The shared negotiator editor has its own next-call-date config; its effective validation is not established by the pitch command validators. |
| Brief received date; deadline | Each is required by client config. Both command validators require values and the common validator rejects a deadline before the brief date; the client date controls also cross-check the dates. |
| Potential fee income | Not required by client config; if supplied, the server checks that the referenced fee-income entity exists. Options come from resolver data. |
| Result | Required by client config; add resolver initializes Not Yet Known. Both command validators require an ID and the common validator checks the Pitch Result enum. |
| Actual fee amount | Visible for Successful only; otherwise hidden and cleared immediately before client save. Server rejects a non-null value for Not Yet Known, Withdrawn, Unsuccessful and Pending. Currency passed to the client control is GBP. |
| Outcome | Visible for Unsuccessful only; otherwise hidden and cleared before client save. Server rejects a non-empty value for Not Yet Known, Withdrawn, Successful and Pending. Create validator specifies length 0–4000. The update-specific validator does not itself specify an outcome length; other enforcement needs verification. |
| Debrief | Visible for Successful, Pending and Unsuccessful; otherwise hidden and cleared before client save. Server rejects a non-empty value for Not Yet Known and Withdrawn. Create validator specifies length 0–4000. The update-specific validator does not itself specify a debrief length; other enforcement needs verification. |
| Costs | Not required by client config; text schema maximum 128. Both command validators specify length 0–128. |
| Additional information | Not required by client config; both command validators specify length 0–4000. |
| Confidential; has documents | Checkboxes use base client config; no required flag is set in that config. These are booleans in the command. |
| Linked instructions | Edit shows the instructions section only when the list is non-empty; it is not shown on the add form. An edit that changes an initially Successful result to another result with instructions present asks for confirmation before ordinary save. |

Result-dependent server checks list forbidden values, while client visibility
uses explicit allowed values. Do not assume their behavior is identical for
any additional runtime enum values. The client clears hidden values; the
server rejects certain supplied values rather than clearing them.

Sources: Angular `src/app/pitch/common/pitch-add-edit.config.service.ts`,
`base-pitch-common.service.ts`, `pitch-add-edit.schema.ts`,
`pitch/pitch-add/pitch-add.resolver.ts`, the add/edit components and templates,
and `common/attributes/entity-negotiators/entity-negotiators.config.ts`;
server `src/KnightFrank.Antares.Domain/Pitch/Commands/PitchCommandValidator.cs`,
`PitchUpdateCommandValidator.cs`, `PitchUserCommandValidator.cs`,
`CommonValidators/PitchCommonValidator.cs`, `Mappers/PitchUserMapper.cs`,
and the create/update command handlers.

### Pitch product review decisions

On 2026-12-02, the user approved retaining the documented high-level flow:
search, add/edit/view, the instruction relationship, and Save and Create
Instruction. Detailed fields, permissions, workflow rules and exception paths
remain open for review.

## Referral

The ConneXions feature is implemented in the source under the referral area.
The [static portability prototype](../non-angular-portability-proof.md) offers
Search and Create navigation with simplified local view/edit. It does not
implement referral actions or the production validation and eligibility rules.

### Routes

- `/referral/search`
- `/referral/add`
- `/referral/edit`
- `/referral/view`
- referral template edit.

### Search

The result table includes reference number, requirement, contact, created date,
referrer, recipient, status, connection type, source, linked entity, and
instructed state. Results support filters, clear-all, export, selection, and
preview/detail navigation.

### View/edit

Sections include:

- related information and registration;
- linked activities and requirements;
- referral actions;
- additional information.

Action cards are implemented for accept, forward, instruct, finish, regret,
invalid, and client-paid-in-full outcomes. Each card uses focused fields and
Cancel/Save controls.

### Selected referral action reconciliation

The allowed-actions query uses the server permissions matrix for the referral
status, ConneXion type and current-user conditions. On submission the server
checks the version and recomputes allowed actions before dispatch, with a
separate auto-accept exception. The following table records selected action
fields; the [source matrix](#referral-source-permissions-matrix) below records
the configured action and section entries, not live behavior.

| Action and controls | Client and server evidence |
|---|---|
| Accept | The client requires a next-review date and supplies today and a calculated maximum to the date control; comment is optional in card config. The action handler sets status Accepted and copies the date and comment. The shared action command validator requires referral/action IDs and limits comment to 4,000; it does not itself require the date. Other enforcement remains to be verified. |
| Regret and Invalid | Both cards mark comment required. The shared action validator applies a length limit but does not itself require a comment. The action handler sets Regretted or Invalid, clears next-review date and clears agreed fee split; Regret also clears spoken-to-recipient. |
| Forward | Country is required. Recipient, manager, department, service line, spoken-to-recipient and off-system controls vary by country, rule state and Referral Manager role. Off-system name is required when selected. The server requires country and a recipient or manager, rejects both together and rejects a recipient with off-system mode; off-system mode also requires a name. For a non-Referral Manager, a supplied recipient must be a Fee Earner in the selected department or, without a department, country. |
| Instruct | The panel loads the current user's allowed registration systems. It requires a system when the returned list is non-empty; Working Life uses an instruction selector, Other uses reference text, and other systems permit an entity or text mode. The server separately checks allowed systems: Working Life requires an instruction and forbids a reference; Other forbids an instruction; for other systems, when allowed systems exist, exactly one instruction or reference is required. Linking and fee-split rules have additional mapper checks. |
| Client paid in full | The card requires invoice number when the referrer belongs to Knight Frank LLP and expects a personal reward. The handler also validates a nonblank invoice against the configured regex for that condition, including an Instruct action marked client-paid-in-full, and calculates estimated reward in GBP. It then dispatches the action. |
| Completed and Finish | The action named Completed uses the finish card: award amount and currency plus KF fee currency are required, while KF fee amount is optional. The server independently checks these three required values and sets Completed. The separate Finish action uses a different card and sets Finished; do not treat them as the same transition. |

After a permitted transition the traced handler saves the referral, then
publishes events and sends notifications/emails. Atomicity, delivery, retries
and live role/status combinations remain unverified. In particular, card
visibility or a required UI field is not by itself proof of a server rule.
No referral action was executed.

Sources: Angular `referral/referral-action-panel/`, its `cards/` and
`referral/referral-view/action-connexion-finish/`; server
`Referral/QueriesHandler/ReferralAllowedActionsQueryHandler.cs`,
`Referral/Permissions/ReferralActionService.cs`, `PermissionsMatrix.cs`,
`ReferralActionHandler.cs`, `Referral/Commands/ReferralActionCommandValidator.cs`
and `Referral/CommandHandlers/ReferralActionCommandHandler.cs`.

### Referral source permissions matrix

The tables transcribe `PermissionsMatrix.cs`; they are not a live authorization
test or approval of the policy. Conditions can overlap. The implementation
unions allowed actions and grants a section when **any** matching condition
grants it; a blank cell for one condition does not deny another condition's
grant. The service builds these conditions as follows:

- **R**: current user is the referrer or administers the referrer's department.
- **T**: current user is the recipient, manager, or administers the recipient's
  department. A manager is not the same as a department administrator.
- **SA**: System Administrator role; **AC**: Accounts role.
- **N**: negotiator associated with the referral's contact.
- **SYS**: the configured system account.

Department administrators are matched against their administered department
IDs and the respective person's department; if the person's department is not
loaded, the service looks it up. `CsConneXion` is also added as a condition,
but has no entries in either matrix. If no matrix entry matches, it contributes
no permissions. The details-page allowed-action lookup deliberately passes an
empty contact-negotiator list; all explicit N action entries are empty anyway.

#### Actions by status and ConneXion type

Each cell lists action enum names; `-` means no actions from that condition.
`SA / AC` is shared only where the two entries are identical.

| Status | Type | R | T | SA | AC | SYS |
|---|---|---|---|---|---|---|
| New | CSConnexion | Forward, Invalid | Accept, Forward | Accept, Forward, Invalid | Accept, Forward, Invalid | Invalid |
| New | Connexion | Forward, Invalid | Accept, Regret, Forward | Accept, Regret, Forward, Invalid | Accept, Regret, Forward, Invalid | Invalid |
| Accepted | CSConnexion | Forward, Invalid | Forward, Invalid, Finish | Forward, Invalid, Finish | Forward, Invalid, Finish | - |
| Accepted | Connexion | Forward, Instruct, Invalid | Forward, Instruct, Invalid | Forward, Instruct, Invalid | Forward, Instruct, Invalid | - |
| Regretted | Connexion | Forward, Invalid | Forward | Forward, Invalid | Forward, Invalid | - |
| Instructed | Connexion | - | ClientPaidInFull, Forward, Invalid | ClientPaidInFull, Forward, Invalid | ClientPaidInFull, Forward, Invalid | - |
| ClientPaidInFull | Connexion | - | Instruct, Forward | Instruct, Forward | Instruct, Forward, Completed | - |
| Invalid | CSConnexion | Forward | Accept, Forward | Accept, Forward | Accept, Forward | - |
| Invalid | Connexion | Forward | Accept, Instruct, Forward | Accept, Instruct, Forward | Accept, Instruct, Forward | - |
| Completed | Connexion | - | - | Instruct, ClientPaidInFull | Instruct, ClientPaidInFull | - |
| Finished | CSConnexion | - | - | - | - | - |

N has no actions in any explicit entry. Other status/type combinations have no
action entries in this matrix. `GetAllowedActions` returns the distinct union
for matching conditions on the Details page. The dispatch path also permits
Accept outside this matrix when the referral's service line or recipient is
configured for auto-accept; the allowed-actions query does not add that
exception to its returned list. Other command validation and version checks
still apply.

#### Section visibility and editability

Cells are `view / edit`; `-` means no sections. **G** = General, **P** =
Prospect, **R** = Registration, **A** = Award, **V** = Review. In this table,
the R condition column is the referrer condition defined above; R *inside a
cell* means the Registration section. SA and AC have identical section
entries. These entries do not vary by ConneXion type.

| Status | R condition | T condition | SA / AC | N |
|---|---|---|---|---|
| New | G / G | G / - | G / G | G / - |
| Accepted | G,R,V / G | G,P,R,V / G,P,V | G,R,V / G | G,R,V / - |
| Regretted | G / G | - / - | G / G | G / - |
| Instructed | G,P,R / R | G,P,R / G,P,R | G,P,R,A / G,P,R,A | G,R / - |
| ClientPaidInFull | G,P,R,A / - | G,P,R / G,P,R | G,P,R,A / G,P,R,A | G,R / - |
| Invalid | G,P / G | G,P / G,P | G,P / G,P | G / - |
| Completed | G,P,R,A / - | G,P,R / - | G,P,R,A / G,P,R,A | G,R / - |
| Finished | G,P,R,A / - | G,P,R / - | G,P,R,A / G,P,R,A | G,R / - |

SYS has an explicit New section entry with no grants and no section entries
for the other listed statuses. `CanEdit` is true if any matching condition has
an editable section; the service's overall edit check is restricted to the
Details page, and the update handler uses that check. Metadata also calls
section visibility/editability checks. Individual controls and other endpoints
can impose further restrictions.

Sources: `Referral/Permissions/PermissionsMatrix.cs`,
`ReferralActionService.cs`, `Referral/Helpers/ReferralHelper.cs`,
`Referral/QueriesHandler/ReferralAllowedActionsQueryHandler.cs`,
`Referral/CommandHandlers/ReferralActionCommandHandler.cs` and
`UpdateReferralCommandHandler.cs`, and
`AttributeConfiguration/EntityConfigurations/ReferralControlsConfiguration.cs`.

### Referral product review decisions

On 2026-12-02, the user approved retaining the documented high-level ConneXions
flow: search, related records and action cards such as accept, forward, instruct
and finish. Detailed fields, permissions, eligibility rules, workflow rules and
exception paths remain open for review.

## Validation and navigation

Instruction, pitch, and referral edit routes use dirty-navigation protection.
Status/action transitions can require confirmation, additional information, or
linked entity checks.

## Source evidence

`src/app/instruction/`, `src/app/pitch/`, `src/app/referral/`, and the shared
referral action-panel components.
