# Puts a shortcut "The Way - Map Editor" with its own icon at the root of the project. The editor is an Electron app
# (editor\main.js): no server, nothing to build. It only needs Electron's program, which comes with `npm install`.
# Usage:  powershell -ExecutionPolicy Bypass -File editor\make-shortcut.ps1
$ErrorActionPreference = 'Stop'
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$root = Split-Path -Parent $here
$exe = Join-Path $root 'node_modules\electron\dist\electron.exe'
if (-not (Test-Path $exe)) {
  Remove-Item Env:ELECTRON_RUN_AS_NODE -ErrorAction SilentlyContinue
  Push-Location $root
  try { if (-not (Test-Path 'node_modules\electron')) { npm install }; node node_modules\electron\install.js } finally { Pop-Location }
}
if (-not (Test-Path $exe)) {
  # Electron's own installer sometimes stops after one file on a very recent Node: unzip the downloaded archive ourselves
  $ver = (Get-Content (Join-Path $root 'node_modules\electron\package.json') | ConvertFrom-Json).version
  $zip = Get-ChildItem "$env:LOCALAPPDATA\electron\Cache" -Recurse -Filter "electron-v$ver-win32-x64.zip" -ErrorAction SilentlyContinue | Select-Object -First 1
  if (-not $zip) { throw "Electron $ver is not installed and its zip is not in the cache: run  npm install  in $root first" }
  $dist = Join-Path $root 'node_modules\electron\dist'
  if (Test-Path $dist) { Remove-Item $dist -Recurse -Force }
  Expand-Archive $zip.FullName $dist -Force
  Set-Content (Join-Path $root 'node_modules\electron\path.txt') 'electron.exe' -NoNewline -Encoding ascii
}
if (-not (Test-Path $exe)) { throw "Electron is missing: $exe" }
$ws = New-Object -ComObject WScript.Shell
$lnk = $ws.CreateShortcut((Join-Path $root 'The Way - Map Editor.lnk'))
$lnk.TargetPath = $exe
$lnk.Arguments = '"' + (Join-Path $here 'main.js') + '"'
$lnk.WorkingDirectory = $root
$lnk.IconLocation = (Join-Path $here 'icon.ico') + ',0'
$lnk.Description = 'Edit the maps of The Way'
$lnk.Save()
Write-Host "Shortcut created: $root\The Way - Map Editor.lnk"
