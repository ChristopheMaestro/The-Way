# Builds dist\The Way-win32-x64\The Way.exe (needs: npm install, and Electron's zip in the cache or internet).
# Run from the project folder:  powershell -ExecutionPolicy Bypass -File build.ps1
$ErrorActionPreference = 'Stop'
Remove-Item Env:ELECTRON_RUN_AS_NODE -ErrorAction SilentlyContinue
$ver = (Get-Content node_modules\electron\package.json | ConvertFrom-Json).version
$zip = Get-ChildItem "$env:LOCALAPPDATA\electron\Cache" -Recurse -Filter "electron-v$ver-win32-x64.zip" | Select-Object -First 1
if (-not $zip) { node -e "require('@electron/get').downloadArtifact({version:'$ver',artifactName:'electron',platform:'win32',arch:'x64'}).then(console.log)"; $zip = Get-ChildItem "$env:LOCALAPPDATA\electron\Cache" -Recurse -Filter "electron-v$ver-win32-x64.zip" | Select-Object -First 1 }
$out = 'dist\The Way-win32-x64'
if (Test-Path dist) { Remove-Item dist -Recurse -Force }
Expand-Archive $zip.FullName $out -Force
Rename-Item "$out\electron.exe" 'The Way.exe'
Remove-Item "$out\resources\default_app.asar" -ErrorAction SilentlyContinue
$app = "$out\resources\app"; New-Item -ItemType Directory $app | Out-Null
foreach ($i in 'index.html', 'package.json', 'electron-main.js', 'icon.ico', 'js', 'fonts', 'music') { Copy-Item $i $app -Recurse }
node -e "require('rcedit').rcedit(process.argv[1],{icon:'icon.ico','version-string':{ProductName:'The Way',FileDescription:'The Way',CompanyName:'Christophe Maestro'},'file-version':'1.2.0','product-version':'1.2.0'}).then(()=>console.log('icon applied'))" "$out\The Way.exe"
Write-Host "Done: $out\The Way.exe"
