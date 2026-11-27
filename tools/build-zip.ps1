$root = Split-Path -Parent $PSScriptRoot
$dist = Join-Path $root 'dist'
New-Item -ItemType Directory -Force $dist | Out-Null
$version = (Get-Content (Join-Path $root 'manifest.json') -Raw | ConvertFrom-Json).version
$target = Join-Path $dist "codecanyon-lead-collector-v$version.zip"
$files = @('manifest.json','collector.js','popup.html','style.css','popup.js','icons')
Push-Location $root
try { Compress-Archive -Path $files -DestinationPath $target -Force } finally { Pop-Location }
Write-Host "Created $target"
