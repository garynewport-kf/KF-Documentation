param(
    [string]$WebServerRoot = 'C:\Source\Repos\WebServer',
    [string]$SiteName = 'KF-Documentation',
    [string]$SiteUrl = 'http://localhost:8080/KF-Documentation/'
)

$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
$sites = Join-Path $WebServerRoot 'sites'
$destination = Join-Path $sites $SiteName

if (-not (Test-Path -LiteralPath $sites -PathType Container)) {
    throw "Webserver sites directory not found at $sites."
}

$buildDir = Join-Path ([System.IO.Path]::GetTempPath()) ("kf-docs-build-" + [guid]::NewGuid().ToString())
try {
    & python -m mkdocs build --strict --config-file (Join-Path $root 'mkdocs.yml') --site-dir $buildDir
    if ($LASTEXITCODE -ne 0) {
        throw "Site build failed with exit code $LASTEXITCODE."
    }

    & robocopy $buildDir $destination /MIR /XJ /R:2 /W:1 /NFL /NDL /NJH /NJS
    if ($LASTEXITCODE -ge 8) {
        throw "Site copy failed with robocopy exit code $LASTEXITCODE."
    }
}
finally {
    if (Test-Path -LiteralPath $buildDir -PathType Container) {
        Remove-Item -LiteralPath $buildDir -Recurse -Force
    }
}

try {
    $response = Invoke-WebRequest -Uri $SiteUrl -UseBasicParsing -TimeoutSec 10
}
catch {
    throw "Site copied to $destination, but $SiteUrl could not be reached: $($_.Exception.Message)"
}
if ($response.StatusCode -ne 200) {
    throw "Site copied to $destination, but $SiteUrl returned HTTP $($response.StatusCode)."
}

Write-Host "Deployed to $destination ($SiteUrl)"
