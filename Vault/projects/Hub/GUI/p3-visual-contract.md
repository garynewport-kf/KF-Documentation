# P3 visual and layout contract

P3 defines the visual contract for a framework-neutral replacement. It
captures layout, sizing, styling, responsive behavior, and feedback states. It
does not claim pixel-for-pixel equality with a replacement that does not yet
exist; that comparison is P4.

## Shell contract

| Region | Contract |
|---|---|
| Navigation | Dark left rail; expanded width `240px`; collapsed width `68px`; full viewport height; vertical scrolling |
| Navigation transition | `0.3s ease-in-out` width/appearance transition; menu-item color transition `0.2s ease` |
| Toolbar | Above page content; z-index `1000`; contains mark, environment, title, browser notice, notifications, help, user/database context, and profile |
| Menu stacking | Navigation z-index `200` |
| Content | Flex column using the remaining viewport width; page body owns its scroll region |
| Page padding | `24px` page and section inset (the source `p-4` utility at the 16px root size) |
| Forms | Bordered rounded cards, pale backgrounds, compact persistent labels, grouped sections |
| Actions | Sticky page footer where save/cancel must remain available |
| Tables | Full available width; intrinsic width may exceed the viewport; horizontal overflow is preserved |
| Toasts | Top-centred, dismissible, de-duplicated, readable long enough to act |

## Visual tokens

| Token | Contract |
|---|---|
| Primary action | Dark pink/red accent used for search, actions, links, and selected states |
| Navigation | Dark neutral background with light text/icons |
| Dashboard widget headers | Domain-specific blue, lime, teal, purple, orange, olive, and black accents |
| Entity accents | Entity colour classes, including contact, property, and requirement |
| Typography | Compact application density; labels remain visible above/within filled controls |
| Panels | Rounded bordered cards with section and subsection hierarchy |
| Tables | Compact rows, inline contact markers, row actions, sorting/grouping affordances, and bottom-right pagination |
| Selection | Clear selected-row, selected-tab, active-filter, and checked-control states |
| Status | Inactive, locked, warning, error, and permission states must not rely on colour alone |

## Page-family layouts

| Page family | Wide desktop layout | Responsive rule |
|---|---|---|
| Dashboard | Multi-column widget work surface with calendar, tasks, notifications, and marketing panels | Collapse widget columns in source order; preserve widget headers and internal scrolling |
| Search/list | Search criteria and scope controls above a wide table or cards; active-filter chips remain visible | Preserve all columns through horizontal scrolling; stack filter controls before results |
| Saved searches | Search/saved-search controls with a list of saved definitions | Stack controls and retain row actions |
| Reports | Left report-type list and right report selector with internal list scrolling | Left list becomes a preceding selector; report content remains independently scrollable |
| Create/edit form | One-to-three responsive columns, grouped cards, relationship panels, map/address controls, sticky footer | Collapse columns in DOM order; keep primary actions reachable |
| Detail/view | Record header, previous/next navigation, tabs, permission banner where applicable, card sections, related data, and map | Tabs may scroll horizontally; cards stack; map retains a usable minimum height |
| Property/assets | Search/list/map choices with image-bearing result rows and status badges | Map/list controls remain available; cards stack before map |
| Activity/requirement/tenancy | Dense workflow forms with state panels, related parties, fees, dates, and status commands | Preserve state-command order and make dense sections independently scrollable |

## Feedback-state contract

Every asynchronous page or panel distinguishes these states:

1. not started;
2. loading/busy;
3. successful with no results;
4. successful with results;
5. warning or partial result;
6. failed request;
7. permission denied;
8. stale/unsaved state where navigation requires confirmation.

The visual treatment is:

- loading: busy container, spinner/progress indicator, and disabled conflicting
  commands;
- empty: explicit empty copy and a next action, not a blank table;
- warning: shared warning toast/banner while retaining successful data;
- error: shared error feedback or route outcome, with the failed command
  remaining identifiable;
- no access/not found: dedicated route screens;
- unsaved changes: confirmation modal plus browser unload protection on guarded
  routes;
- success: shared toast/notification and refresh of the affected record or
  projection.

## Responsive contract

The shell switches the navigation into mobile mode at the existing small and
extra-small breakpoints. Page templates use Bootstrap-style `row`,
`col-md-*`, and `col-lg-*` behavior. A replacement must therefore:

- collapse columns in document order;
- preserve minimum usable widths for controls;
- allow table and report-list horizontal scrolling;
- retain sticky save/cancel actions;
- keep modal, side-panel, map, gallery, and upload surfaces usable;
- preserve focus and keyboard order when columns collapse.

The source breakpoint values are `xs: 0px`, `sm: 600px`, `md: 960px`,
`lg: 1280px`, and `xl: 1920px`. These are source behavior, not an approved
future browser-support policy.

## Concrete design tokens and assets

Values below are measured from the live local UI or sourced from the shared
theme. They replace framework class names in a cross-framework
implementation; source references remain for auditability.

| Token | Value | Evidence |
|---|---|---|
| Primary | `#bf0032` | Live computed `--kf-primary` |
| Primary darker / lighter | `#c2002d` / `#f74b62` | `_colors.scss` |
| Accent darker | `#29313d` | `_colors.scss` |
| Dashboard header | `#3a4556` | `_colors.scss` and live computed style |
| Card surface | `#ffffff` | `_colors.scss` |
| Body text | `rgba(0, 0, 0, 0.87)` | `_colors.scss` and live computed style |
| Outline variant | `#c8c6c6` | Live computed style |
| Typography family | `Roboto, sans-serif` | Live computed body style |
| Body type | `12px / 20px / 400` | Live computed body style and theme |
| Heading 6 | `20px / 32px / 500` | `_material-theme.scss` |
| Subtitle 1 | `13px / 16px / 500` | `_material-theme.scss` |
| Caption | `11px / 14px / 400` | `_material-theme.scss` |
| Page inset | `24px` | Source `p-4` utility at a 16px root size |
| Navigation widths | `240px` expanded; `68px` collapsed | Shell source and existing shell evidence |
| Toolbar height | `64px` | Material theme variable |
| Icon button state layer | `40px` | Material theme variable |
| Chip height | `32px` | Material theme variable |
| Dashboard dialogs | `600px` Add widget; `900px` layout editor | Dashboard component source |
| Breakpoints | `0px`, `600px`, `960px`, `1280px`, `1920px` | `_bootstrap-grid.scss` |

Entity and widget-specific accents are listed in
[`specification/ui-contract.v1.json`](./specification/ui-contract.v1.json).
Reusable image assets include `src/assets/images/hub-logo.svg`,
`hub-brand-mark.svg`, `kf-logo-icon.svg`, and the `ico-menu-*.svg` family.
Font Awesome icons and the Material icon/control theme are source dependencies;
a replacement must map them to equivalent assets/controls without requiring
Angular Material.

The source-responsive rules are to collapse columns in document order, retain
wide tables through horizontal overflow, preserve focus order, and keep
primary form actions reachable. Page-specific dimensions not exposed as
shared tokens remain identified by their source page contract rather than
being guessed.

## Evidence coverage

The supplied wide-desktop captures establish the following P3 evidence:

| Surface | Evidence |
|---|---|
| Dashboard | Dashboard capture |
| Contact | Search, create, and reports captures |
| Company | Search and create captures |
| Property | Search capture |
| Activity | Search, saved-search, view, and reports captures |
| Requirement | Search, create, saved-search, and reports captures |
| Tenancy | Search, saved-search, and reports captures |
| Instruction | Search and create captures |
| Pitch | Search and create captures |
| Marketing list | Search and create captures |
| Connexions | Search and create captures |
| Shared report selector | Reports captures across domains |
| Shared shell/table/form conventions | All supplied captures plus source styles |

## P3 boundary

P3 is complete as a framework-neutral visual specification. The following are
P4 activities, not missing P3 contract data:

- rendered comparison against a replacement implementation;
- pixel-diff tuning at the canonical viewport;
- browser/device screenshots for responsive breakpoints;
- hover/focus/validation/modal/loading/empty captures;
- role-specific screenshots and populated report output;
- accessibility and touch-target testing.

## Source evidence

The contract is derived from the supplied captures, `layout-and-sizing.md`,
`shared-ui-and-feedback.md`, shared and feature `.html`/`.scss` files, and the
page contracts in `pages/`. The versioned token instance is
[`specification/ui-contract.v1.json`](./specification/ui-contract.v1.json).

## Accessibility decision boundary

No whole-application accessibility standard, browser matrix, keyboard/focus
acceptance criteria, screen-reader behavior, contrast target, or touch-target
minimum is approved by the available source evidence. Existing labels and ARIA
usage are evidence of implementation, not proof of conformance. Record the
target and test evidence before describing accessibility as complete.
