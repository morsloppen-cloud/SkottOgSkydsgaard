<#
.SYNOPSIS
  Converts the images in public/ to WebP, updates public/data/projects.json
  and moves the originals to original-images/.

.DESCRIPTION
  - Converts jpg, jpeg, png, heic, heif, tif, tiff and bmp. SVG, ICO and GIF are left alone.
  - Shrinks images so the longest side is at most -MaxSize pixels. Never enlarges.
  - Applies the camera rotation, keeps the colour profile and removes other
    metadata (including GPS position) from the WebP copies.
  - Moves originals to original-images/, outside public/, so they are not deployed.
  - Never overwrites a file. Safe to run again when new images have been added.

  Requires ImageMagick 7:  winget install -e --id ImageMagick.ImageMagick

.EXAMPLE
  powershell -ExecutionPolicy Bypass -File scripts\convert-images-to-webp.ps1 -DryRun

.EXAMPLE
  powershell -ExecutionPolicy Bypass -File scripts\convert-images-to-webp.ps1 -MaxSize 1600 -Quality 75
#>
[CmdletBinding()]
param(
    [ValidateRange(1, 100)]    [int]$Quality = 80,
    [ValidateRange(100, 16383)][int]$MaxSize = 1920,
    [switch]$DryRun
)

# Keep this file plain ASCII: Windows PowerShell 5.1 misreads other characters.
$ErrorActionPreference = 'Stop'

$repoRoot  = Split-Path -Parent $PSScriptRoot
$publicDir = Join-Path $repoRoot 'public'
$jsonPath  = Join-Path (Join-Path $publicDir 'data') 'projects.json'
$backupDir = Join-Path $repoRoot 'original-images'
$tempDir   = Join-Path $repoRoot '.webp-temp'

$extensions = '.jpg', '.jpeg', '.png', '.heic', '.heif', '.tif', '.tiff', '.bmp'
# An image path inside a JSON string: "/images/..." or "images/..."
$refPattern = '(?<=")(/?)(images/[^"]+)(?=")'

function Find-ImageMagick {
    $command = Get-Command magick -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1
    if ($command) { return $command.Source }
    if ($env:ProgramFiles) {
        $exe = Get-ChildItem -Path (Join-Path $env:ProgramFiles 'ImageMagick-*\magick.exe') -ErrorAction SilentlyContinue |
            Sort-Object FullName -Descending | Select-Object -First 1
        if ($exe) { return $exe.FullName }
    }
    throw "ImageMagick was not found. Install it, open a new terminal and try again:`n  winget install -e --id ImageMagick.ImageMagick"
}

function Get-PublicPath([string]$fullName) {
    $fullName.Substring($publicDir.Length + 1).Replace('\', '/')
}

# Returns the first candidate that is neither on disk nor already planned.
function Get-FreePath([string]$folder, [string]$baseName, [string]$sourceExt, [string]$targetExt, $taken) {
    $suffix = '-' + $sourceExt.TrimStart('.').ToLowerInvariant()
    $n = 1
    $path = Join-Path $folder ($baseName + $targetExt)
    while ((Test-Path -LiteralPath $path) -or $taken.Contains($path)) {
        $number = if ($n -gt 1) { "-$n" } else { '' }
        $path = Join-Path $folder ($baseName + $suffix + $number + $targetExt)
        $n++
    }
    [void]$taken.Add($path)
    $path
}

if (-not (Test-Path -LiteralPath $jsonPath)) { throw "Could not find $jsonPath" }
$magick = Find-ImageMagick

# --- Read projects.json as text, so its formatting and Danish letters survive ---
$bytes    = [IO.File]::ReadAllBytes($jsonPath)
$hasBom   = $bytes.Length -ge 3 -and $bytes[0] -eq 0xEF -and $bytes[1] -eq 0xBB -and $bytes[2] -eq 0xBF
$encoding = New-Object System.Text.UTF8Encoding($hasBom)
$json     = [IO.File]::ReadAllText($jsonPath, $encoding)

$ignoreCase = [StringComparer]::OrdinalIgnoreCase
$referenced = New-Object 'System.Collections.Generic.HashSet[string]' ($ignoreCase)
foreach ($m in [regex]::Matches($json, $refPattern)) { [void]$referenced.Add($m.Groups[2].Value) }

# --- Plan. Images used in projects.json go first, so they get the plain name ---
$files = @(Get-ChildItem -LiteralPath $publicDir -Recurse -File |
    Where-Object { $extensions -contains $_.Extension.ToLowerInvariant() } |
    Sort-Object @{ Expression = { -not $referenced.Contains((Get-PublicPath $_.FullName)) } }, FullName)

if ($files.Count -eq 0) { Write-Host 'No images to convert.'; exit 0 }

$taken = New-Object 'System.Collections.Generic.HashSet[string]' ($ignoreCase)
$plan = @(foreach ($file in $files) {
    $relativeDir = Split-Path -Parent (Get-PublicPath $file.FullName)
    $backupFolder = if ($relativeDir) { Join-Path $backupDir $relativeDir } else { $backupDir }
    [pscustomobject]@{
        Source = $file
        WebP   = Get-FreePath $file.DirectoryName $file.BaseName $file.Extension '.webp' $taken
        Backup = Get-FreePath $backupFolder $file.BaseName 'original' $file.Extension $taken
    }
})

if ($DryRun) {
    foreach ($p in $plan) {
        $mark = if ($referenced.Contains((Get-PublicPath $p.Source.FullName))) { '*' } else { ' ' }
        Write-Host ("{0} {1} -> {2}" -f $mark, (Get-PublicPath $p.Source.FullName), (Split-Path -Leaf $p.WebP))
    }
    Write-Host "`n$($plan.Count) images would be converted (* = used in projects.json). Nothing was changed."
    exit 0
}

# --- Convert everything to a temp folder before touching any existing file ---
$done = @(); $failed = @(); $i = 0
if (Test-Path -LiteralPath $tempDir) { Remove-Item -LiteralPath $tempDir -Recurse -Force }
[void](New-Item -ItemType Directory -Path $tempDir)
try {
    foreach ($p in $plan) {
        $i++
        $name = Get-PublicPath $p.Source.FullName
        # Plain temp names avoid trouble with special characters in file names.
        $in  = Join-Path $tempDir ("in$i" + $p.Source.Extension)
        $out = Join-Path $tempDir "out$i.webp"
        Copy-Item -LiteralPath $p.Source.FullName -Destination $in

        & $magick $in -auto-orient -resize "${MaxSize}x${MaxSize}>" +profile '!icc,*' -quality $Quality -define webp:method=6 $out
        $ok = $LASTEXITCODE -eq 0 -and (Test-Path -LiteralPath $out) -and (Get-Item -LiteralPath $out).Length -gt 0
        Remove-Item -LiteralPath $in -Force

        if ($ok) {
            $size = (Get-Item -LiteralPath $out).Length
            $done += [pscustomobject]@{ Item = $p; Temp = $out; Before = $p.Source.Length; After = $size }
            Write-Host ("[{0}/{1}] {2}: {3:N0} KB -> {4:N0} KB" -f $i, $plan.Count, $name, ($p.Source.Length / 1KB), ($size / 1KB))
        } else {
            $failed += $name
            Write-Warning "Could not convert $name. It is left as it was."
        }
    }

    # --- 1. Put the WebP files in place ---
    $newPath = New-Object 'System.Collections.Generic.Dictionary[string,string]' ($ignoreCase)
    foreach ($d in $done) {
        Move-Item -LiteralPath $d.Temp -Destination $d.Item.WebP
        $newPath[(Get-PublicPath $d.Item.Source.FullName)] = Get-PublicPath $d.Item.WebP
    }

    # --- 2. Point projects.json at them ---
    $script:updated = 0
    $newJson = [regex]::Replace($json, $refPattern, {
        param($m)
        $target = $null
        if ($newPath.TryGetValue($m.Groups[2].Value, [ref]$target)) {
            $script:updated++
            return $m.Groups[1].Value + $target
        }
        $m.Value
    })
    if ($newJson -cne $json) { [IO.File]::WriteAllText($jsonPath, $newJson, $encoding) }

    # --- 3. Move the originals out of public/ ---
    foreach ($d in $done) {
        [void](New-Item -ItemType Directory -Force -Path (Split-Path -Parent $d.Item.Backup))
        Move-Item -LiteralPath $d.Item.Source.FullName -Destination $d.Item.Backup
    }
}
finally {
    if (Test-Path -LiteralPath $tempDir) { Remove-Item -LiteralPath $tempDir -Recurse -Force }
}

# --- Report ---
$before = ($done | Measure-Object Before -Sum).Sum
$after  = ($done | Measure-Object After -Sum).Sum
Write-Host ''
Write-Host ("Converted {0} images: {1:N1} MB -> {2:N1} MB" -f $done.Count, ($before / 1MB), ($after / 1MB))
Write-Host "Updated $($script:updated) image references in projects.json"
Write-Host "Originals are in $backupDir"

foreach ($m in [regex]::Matches($newJson, $refPattern)) {
    if (-not (Test-Path -LiteralPath (Join-Path $publicDir $m.Groups[2].Value))) {
        Write-Warning "projects.json refers to a missing image: $($m.Groups[2].Value)"
    }
}
if ($failed.Count -gt 0) { Write-Warning "$($failed.Count) images were not converted."; exit 1 }
