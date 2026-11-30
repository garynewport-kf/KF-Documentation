# Hub third-party dependency inventory

**Metadata checked:** 2026-11-30 17:49 UTC  
**Status:** Package inventory completed; compatibility and legal review remain open

The [complete package inventory](./hub-third-party-dependency-inventory.csv)
lists the versions recorded in Hub's manifests, the latest stable versions
found in package metadata, and the license metadata and classification for
each package.

## Coverage

- **NuGet: 335 package IDs.** Includes entries from 82 `packages.config`
  files, project `PackageReference` declarations, and resolved transitive
  dependencies for the SDK-style projects Hub.Contracts,
  KnightFrank.Antares.ServiceBus.Publisher and FunctionApps.
- **npm: 1,136 package IDs.** Includes the Angular application's direct
  dependencies and all package names resolved in its Yarn v1 lockfile. The
  manifest declares 34 production and 53 development dependencies. npm aliases
  are listed as used and their underlying package is used for registry
  metadata lookups.
- The legacy `src/wwwroot/package-lock.json` currently contains no package
  entries.

The inventory contains **1,471 rows** across both ecosystems. Packages are
listed separately by ecosystem; matching names in NuGet and npm are not
combined.

## How to read the inventory

- **Used version(s)** are the pinned or resolved versions found in the project
  manifests and lockfiles. For direct npm dependencies, **Declared npm
  constraint(s)** also records the range from `package.json`.
- **Current latest stable version** is the highest stable version listed by
  NuGet, or the npm `latest` tag, at the time checked. It is a comparison
  point, **not** a recommendation or a compatibility assessment.
- **Latest-version license metadata** and **License classification** describe
  the metadata for that latest version. License terms can differ for the
  version Hub currently uses.
- A **Commercial/proprietary indication** means the package metadata points
  to a vendor EULA or proprietary/commercial terms. It does not establish
  whether Knight Frank has the required entitlement or whether use requires
  payment.
- **Unknown** means the available metadata did not establish an open-source
  or commercial license reliably. These entries require inspection of the
  declared license file or URL and, where needed, confirmation from the
  package owner or legal/procurement team.

## Packages by license category

The [complete inventory](./hub-third-party-dependency-inventory.csv) remains
the combined, filterable master list. These category exports provide separate
lists:

### Commercial or proprietary indication (14)

[Download commercial/proprietary-indication packages](./hub-third-party-commercial-packages.csv).
The metadata points to vendor EULAs or commercial/proprietary terms; confirm
the applicable terms and Knight Frank entitlements with the relevant owners.

### Open source (1,317)

[Download open-source packages](./hub-third-party-open-source-packages.csv).
This classification is based on an SPDX license declaration or a standard
license URL in the latest-version metadata.

### Review required (140)

[Download packages requiring license review](./hub-third-party-review-required-packages.csv).
This group contains 40 packages whose metadata declares a license file, 89
with license URLs requiring review, and 11 with non-standard or ambiguous
metadata. These packages are present in the inventory; their license category
could not be reliably established from registry metadata alone.

No latest-version lookups failed. These classifications are not a legal
opinion, proof of license entitlement, or substitute for checking the terms of
the exact versions deployed.

## Sources and limitations

NuGet versions and `.nuspec` license metadata were checked against
[NuGet's flat-container API](https://api.nuget.org/v3-flatcontainer/). npm
latest-version and license fields were checked using the package metadata
served by [unpkg](https://unpkg.com/) or [jsDelivr](https://www.jsdelivr.com/).
The CSV records the lookup status and manifest references for each package.

Compatibility with Hub's target frameworks, support lifecycle, vulnerabilities
and upgrade effort have not been assessed. The inventory also does not identify
third-party code copied or vendored into the repository outside the package
manifests and lockfiles, or software installed only in build or production
environments.
