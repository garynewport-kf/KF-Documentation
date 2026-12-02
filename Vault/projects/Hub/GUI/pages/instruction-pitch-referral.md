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
