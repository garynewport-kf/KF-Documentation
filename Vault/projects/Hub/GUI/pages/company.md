# Company pages

Visual evidence: [company search](Screenshots/Screenshot_Companies_Search.jpeg)
and [company duplicate check/create](Screenshots/Screenshot_Companies_Create.jpeg).

## Routes and entry points

- `/company` — company search.
- `/company/check` — duplicate check before creation.
- `/company/add` — create a company or, when opened with an owning-company
  context, a fund.
- Company edit and view routes — update and inspect a company and its related
  records.

The company menu exposes Search and Create. Company records are also opened
from contact, property, activity, requirement, ownership, and tenancy flows.

## Company search

The search toolbar accepts a company-name/general query and opens the filter
panel. Source-backed filters are:

- address, up to 1000 characters;
- company category and client-care status;
- created/updated dates and created-by user, division, department, or business;
- include funds and/or companies;
- parent-company hierarchy;
- company validity (all, valid, or invalid);
- supplier utility type.

Hierarchy view defaults to enabled when no stored value exists. Including funds
turns hierarchy view off; selecting a parent company turns it on. The visible
filter count excludes the hierarchy-view flag. Filter choices, user lists,
businesses, departments, saved grid configuration, paging, sorting, and result
columns are runtime/configuration data.

The result table is configurable and can display company name, logo, category,
client-care status, website, relationship manager, primary address, alternative
names, and client/holding/KF-verified/child/fund markers. Empty results show
no-items guidance; errors must preserve the query and filters.

Operation: `SearchCompanies`, `POST /companies/search`.

## Duplicate check

`/company/check` uses the shared search-and-select control in
`CompanyDuplicateCheck` mode. Company name is required; location and multiple
locations are optional. Contact-name, phone, and email controls are hidden.
The query returns company results through `SearchSelect`, `POST
/contacts/searchselect`.

Matches are displayed for review. After a search completes, Create new company
passes the searched company name to `/company/add`; the add page also initializes
agreement name from it. This route does not create or persist a company.

## Company add

The form begins with an alternative-information notice and the two required
fields:

- company name, maximum 128 characters;
- company category, with runtime enum options.

Basic information includes registration number, holding company (not shown for
funds), company type, description, website, email, client-care website,
client-care status, relationship manager, and agreement name. Additional
information includes head-office country, tenant type/subtype, and investor
type. Lookup options are supplied at runtime.

Company type is hidden unless the current user has the
`SystemAdministrator` role. Client-care status remains visible but is disabled
unless the current user has the `SystemAdministrator` or `BDUTeamMember` role.
The source has no other required company-add fields. Changing the company name
also changes agreement name.

An `owningId` query parameter initializes fund mode and owning company; the
title changes to Create Fund and the holding-company section is hidden. Website
and client-care URLs are formatted with a protocol before submission.

When registration number is present, the form calls `SearchStrongMatch`
(`POST /companies/strongmatch`). A match prompts for confirmation before
creation; no match proceeds directly. An empty registration number skips the
strong-match request. Create uses `CreateCompany` (`POST /companies`); success
navigates to the new company record. Cancel returns to the dashboard. The
contract-driven prototype simulates these outcomes locally and does not issue
requests or persist data.

## Edit and view

Create and edit share the company domain model, but edit has additional
relationship, negotiator, CDD, validity, and management controls not present on
the create form.

The view page includes company summary; owning/holding company; funds and
children; negotiators and CDD validity; basic and additional information;
invoice addresses; portal information; notes and activity/history.

Related lists include contacts, activities, requirements, instructions,
pitches, ownerships and tenancies, interests, and property-management
suppliers. Lists expose filters, clear-all actions, item counts, empty states,
and domain-specific tables.

## Validation and navigation

- Company name and category are required; company name is limited to 128
  characters.
- Registration-number strong-match precedes create when registration number is
  non-empty.
- Company add/edit routes use dirty-navigation protection.
- Company search and view routes use query/parameter-sensitive route reuse.
- Company relationship changes can open confirmation or validation panels.

## Product review decisions

On 2026-12-02, the user confirmed these high-level decisions for the
replacement Company pages:

- Retain the documented search filters, configurable columns, paging and
  hierarchy behavior.
- Retain the pre-create name search and registration-number strong-match
  check when a registration number is supplied.
- Retain the documented name and category requirements and the source
  restrictions on company type and client-care status, subject to detailed
  field and permission review.
- Retain company, fund, hierarchy and related-record views, subject to
  permissions.

These decisions do not approve every field, permission or exception path.
Runtime lookups and production behavior still need review and verification;
the synthetic prototype does not enforce production access rules.

## Source evidence

- `src/app/company/search/company-search.component.html`, `.ts`, and
  `company-search.schema.ts`
- `src/app/company/search/company-search-result-table/`
- `src/app/company/company-duplicate-check/company-duplicate-check.component.ts`
- `src/app/common/components/search-select-contact/search-select-contact.component.html`,
  `.ts`, and `search-select-criteria-configurator.ts`
- `src/app/company/company-add/company-add.component.html`, `.ts`, and
  `company-add.config.ts`
- `src/app/company/common/company-add-edit.schema.ts`
- `src/app/common/models/business/company/company-base-model.ts`
- Sanitized OpenAPI operations `SearchCompanies`, `SearchSelect`,
  `SearchStrongMatch`, and `CreateCompany`
