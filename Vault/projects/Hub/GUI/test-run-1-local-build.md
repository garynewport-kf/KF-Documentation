# Test run 1: local production-code build

**Date:** 2026-12-03
**Subject:** Locally running current production code at `http://localhost:4200` (title "LOCAL Knight Frank hub"), authenticated as the tester's own user.
**Plan:** [Browser, responsive and accessibility test plan](./browser-and-accessibility-test-plan.md)
**Status:** Partial automated run. Not a sign-off.

## Limits of this run

- **Browser:** the only browser available was the VS Code integrated browser (Chromium 150 / Electron). **Edge and Chrome were not run separately**, so the cross-browser matrix and the reported Chrome issue (B7) are still open.
- **Method:** scripted checks with axe-core 4.10 (WCAG 2.0/2.1/2.2 A and AA rule tags), geometry measurements, keyboard tabbing and request interception. No screen reader was used, and automated scanning detects only part of WCAG.
- **Data:** the local database is nearly empty (dashboard counts are 0, searches return no results), so record-dependent journeys were not exercised. No data was created or changed.
- **Role:** one user. The Instruction routes redirect to `/` for this user (see below), which suggests a role or permission gate; other roles were not tested.
- **Backend:** the local SignalR notification hub fails continuously (`ERR_INCOMPLETE_CHUNKED_ENCODING`, then HTTP 500), matching the known runtime dependency; it adds console noise on every page.

## Results by check

| ID | Result | Evidence |
|---|---|---|
| B1 shell at each viewport | **Partial** | The navigation rail was 68 px (collapsed) at all four widths on first load; the 240 px expanded state was not exercised. No horizontal page overflow at 1920, 1280 and 960 px |
| B2 narrow widths | **Fail (observation)** | At 600 px the app switches to mobile mode but the page scrolls horizontally: scroll width 770 / 719 / 720 px against a 600 px viewport on Dashboard, Contact search and Activity search, with 3-5 interactive elements positioned beyond the right edge |
| B3 wide tables | Not run | No result data |
| B5 date controls | Not run | Needs record data |
| B6 downloads | **Partial** | Translation export returned HTTP 200 with the expected file names (see R3); no UI download in a browser was exercised |
| B7 Chrome issue | **Open** | Chrome not available; details still needed |
| B8 navigation guard | Not run | Needs an edit form with data |
| B9 HTTP failures | **Partial** | See below |
| R1 weeks-as-days | Not run | No tenancy renewal data |
| R2 save-before-close | Not run | No web-enquiry data |
| R3 `xlsx` export | **Confirmed** | `format=xlsx` and `format=Xslx` both return 200 `ExportedTranslations.xlsx` (different sizes: 761,366 and 761,605 bytes); `csv` returns `.csv`. The unrecognised `xlsx` value therefore falls back to the default as inferred. The two bodies differ slightly, so they may not be byte-identical exports |
| R4 Activity-linked Instruction | Not run | `/instruction/*` redirects to `/` for this user |
| R5 401/405 handling | **Partial** | See below |

### B9 and R5: HTTP failure outcomes

The first non-translation GET during page load, `/api/users/current`, was intercepted and answered with each status:

| Status | Observed |
|---|---|
| 400, 401, 405 | App lands on `/` with **no message** |
| 403 | Navigates to `/noAccess` |
| 404 | Navigates to `/notFound` |
| 408, 500 | Shows "An error has occurred. If it continues contact IT Support." |
| 503 | Page reloads and returns to the original route |

This agrees with the interceptor source for 403, 404, 408, 500 and 503, and with the "no message" finding for 401 and 405. The 400/401/405 redirect to `/` comes from the application bootstrap call failing, which is a different path from the interceptor, so a 401 on an ordinary in-page request still needs separate testing.

### Instruction routes

`/instruction/search` and `/instruction/add` both redirect to `/` for this user even though the Instructions menu entry is shown. Confirm whether this is a role or data permission, a defect, or a local configuration issue.

## Accessibility: axe-core results at 1280 px

Violation rules (impact, number of elements) per route. "Serious" and "critical" are axe impact levels, not WCAG conformance levels.

| Route | Violations |
|---|---|
| `/dashboard` | button-name (critical, 2); color-contrast (serious, 43); role-img-alt (serious, 2); aria-prohibited-attr (serious, 1); scrollable-region-focusable (serious, 1); target-size (serious, 1) |
| `/quick-create` | label (critical, 11); button-name (critical, 2); color-contrast (serious, 3); target-size (serious, 1) |
| `/contact/search` | button-name (critical, 2); color-contrast (serious, 1); role-img-alt (serious, 1); target-size (serious, 1) |
| `/company/search` | button-name (critical, 2); target-size (serious, 1) |
| `/property/search` | button-name (critical, 2); target-size (serious, 1) |
| `/activity/search` | aria-required-parent (critical, 2); aria-allowed-attr (critical, 1); button-name (critical, 3); label (critical, 1); target-size (serious, 1) |
| `/requirement/search` | button-name (critical, 2); target-size (serious, 1) |
| `/requirement/add` | button-name (critical, 1); target-size (serious, 1) |
| `/tenancy/search` | button-name (critical, 2); label (critical, 1); target-size (serious, 1) |
| `/referral/search` | button-name (critical, 2); target-size (serious, 1) |
| `/referral/add` | label (critical, 3); button-name (critical, 3); aria-progressbar-name (serious, 4); color-contrast (serious, 2); target-size (serious, 1) |
| `/pitch/search` | button-name (critical, 2); target-size (serious, 1) |
| `/pitch/add` | button-name (critical, 5); label (critical, 4); color-contrast (serious, 3); target-size (serious, 1) |
| `/report` | button-name (critical, 1); target-size (serious, 1) |
| `/marketingList/search` | aria-required-children (critical, 1); button-name (critical, 3); label (critical, 1); color-contrast (serious, 2); target-size (serious, 1) |
| `/marketingList/add` | button-name (critical, 4); label (critical, 2); aria-input-field-name (serious, 1); nested-interactive (serious, 1); color-contrast (serious, 1); target-size (serious, 1) |
| `/notFound` | color-contrast (serious, 4) |
| `/noAccess` | color-contrast (serious, 1); link-in-text-block (serious, 1) |
| `/instruction/*` | Not scanned (redirected to `/`) |

### Recurring patterns

- **Icon-only buttons without accessible names** (button-name) on every page, typically 2 per page: WCAG 4.1.2, 2.4.4.
- **Form controls without labels** (label) on Quick create, Activity, Tenancy, Referral, Pitch and Marketing list pages: WCAG 1.3.1, 3.3.2, 4.1.2.
- **Colour contrast** failures, heaviest on the dashboard (43 elements): WCAG 1.4.3.
- **Target size** failure on every page (1 element each): WCAG 2.5.8.
- **Invalid ARIA** on Activity search (required parent, disallowed attribute) and Marketing list search/add (required children, nested interactive): WCAG 4.1.2.
- **Progress bars without names** on Referral add.

### Keyboard and structure observations (Contact search)

- Tab order moves from the header through the search controls to "Create new contact" and then cycles; no keyboard trap was seen.
- Several buttons and inputs report `outline: none` with a 2.67 px outline width and no box shadow. Whether a visible focus indicator is provided by another mechanism (for example a Material state layer) needs a visual check: WCAG 2.4.7, 2.4.11.
- Every route has the same document title, "LOCAL Knight Frank hub": WCAG 2.4.2.
- No `h1` on the page and no `nav` landmark (one `main`, one `header`): WCAG 1.3.1, 2.4.6.

## Scripted re-run in desktop Chrome and Edge

The checks were re-run with `scripts/browser-checks/run-checks.js` (Playwright, installed browsers, same local build, 2026-12-03).

| Browser | Outcome |
|---|---|
| **Chrome 158** | Valid run, signed in. Reproduces the integrated-browser findings, so they are not Electron artefacts |
| **Edge 158** | **Invalid.** The browser profile was not authenticated: API calls returned 401 and many routes redirected to `/`. The Edge responsive, axe and export results must not be used as evidence for those pages. The local Edge machine policy's `AuthServerAllowlist` excludes `localhost`, and Windows security prompts persisted during the rerun. Windows default credentials successfully returned HTTP 200 from `/api/users/current` outside Edge. Ask the policy owner to review allowing `localhost` before repeating the run |

Chrome results:

- **axe:** same rule failures as above, with small count differences (dashboard colour contrast 49 elements, previously 43). The `target-size` finding did not appear in this run (cause not investigated), so treat it as unconfirmed. Per-route detail is in the saved run output.
- **600 px overflow confirmed in real Chrome:** scroll width 770 (Dashboard), 719 (Contact search) and 720 px (Activity search), with 36-51 elements beyond the right edge. No overflow at 960 px and above.
- **Export fallback:** `xlsx` and `Xslx` both return 200 `ExportedTranslations.xlsx` (761,603 and 761,606 bytes); `csv` returns `.csv`.
- **HTTP failures:** 403 to `/noAccess`, 404 to `/notFound`, 408 and 500 show the error toast, 400/401/405 redirect to `/` silently, 503 returns to the route. Still a bootstrap call (`/api/users/current`), so R5 stays open.
- **Console:** repeated SignalR transport failures and 500 responses, plus 13 unhandled `ERROR Vn` messages (an Angular error in minified code, not yet traced).
- **Instruction routes** still redirect to `/`.
- **Nav width** was not captured (the script's selector found no element).

## Follow-up

1. Have the Edge policy owner review the local integrated-authentication allowlist, then restart Edge and repeat the run (Chrome is done); obtain the details of the reported Chrome issue.
2. Load representative data (tenancy renewal, web enquiry, activity, requirement) to run R1, R2, R4, B3, B5 and B8.
3. Investigate why `/instruction/*` redirects for this user and re-run with an Instruction-capable role.
4. Triage the axe findings: confirm with a manual and screen-reader pass, then log defects with owners.
5. Investigate the 600 px horizontal overflow in mobile mode against the P3 responsive contract.
6. Re-test 401 and 405 on an ordinary in-page request after the app has loaded.
