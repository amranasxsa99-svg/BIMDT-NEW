# BIMDT ERP - Offline Windows Build Automation (x64 & x86 / IA32)
$ErrorActionPreference = "Stop"

Write-Host "==================================================================" -ForegroundColor Cyan
Write-Host "  BIMDT ERP - Offline Windows Desktop Builder" -ForegroundColor Green
Write-Host "  x64 Installer + Portable, and IA32 (x86) when supported" -ForegroundColor Cyan
Write-Host "==================================================================" -ForegroundColor Cyan

if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
  throw "Node.js is not installed. Install Node.js LTS from https://nodejs.org."
}
if (-not (Get-Command npm -ErrorAction SilentlyContinue)) {
  throw "npm is not available in PATH. Reinstall Node.js LTS from https://nodejs.org."
}

# Step 1: Install dependencies if missing
Write-Host "`n[Step 1/5] Checking dependencies..." -ForegroundColor Yellow
$needInstall = -not (Test-Path "node_modules") -or `
               -not (Test-Path "node_modules\electron") -or `
               -not (Test-Path "node_modules\electron-builder") -or `
               -not (Test-Path "node_modules\sql.js")
if ($needInstall) {
  Write-Host "Installing project dependencies (npm install)..." -ForegroundColor Cyan
  npm install
  if ($LASTEXITCODE -ne 0) { throw "npm install failed with exit code $LASTEXITCODE." }
} else {
  Write-Host "Required dependencies already installed." -ForegroundColor Green
}

# Ensure SQLite WASM binary is present in database/
if (Test-Path "node_modules\sql.js\dist\sql-wasm.wasm") {
  New-Item -ItemType Directory -Force -Path "database" | Out-Null
  Copy-Item "node_modules\sql.js\dist\sql-wasm.wasm" "database\sql-wasm.wasm" -Force
}

# Step 2: Run React + Vite production build (offline base: ./)
Write-Host "`n[Step 2/5] Running React + Vite production build..." -ForegroundColor Yellow
npm run build
if ($LASTEXITCODE -ne 0) { throw "Vite production build failed with exit code $LASTEXITCODE." }
if (-not (Test-Path "dist\index.html")) { throw "dist\index.html was not generated." }

# Prepare output directories
New-Item -ItemType Directory -Force -Path "installer", "portable", "public\downloads" | Out-Null

# Step 3: Build Windows 64-bit (x64) Installer & Portable
Write-Host "`n[Step 3/5] Building Windows 64-bit (x64) Installer & Portable EXEs..." -ForegroundColor Yellow
npx electron-builder --config electron-builder.x64.json --win --x64
if ($LASTEXITCODE -ne 0) { throw "Windows x64 packaging failed with exit code $LASTEXITCODE." }

$x64SetupSrc = "BIMDT_EXE_Release\x64\BIMDT_ERP_Setup_x64.exe"
$x64PortableSrc = "BIMDT_EXE_Release\x64\BIMDT_ERP_Portable_x64.exe"

if ((Test-Path $x64SetupSrc) -and ((Get-Item $x64SetupSrc).Length -gt 0)) {
  Copy-Item $x64SetupSrc "installer\BIMDT_ERP_Setup_x64.exe" -Force
  Copy-Item $x64SetupSrc "public\downloads\BIMDT_ERP_Setup_x64.exe" -Force
  Write-Host "  [OK] BIMDT_ERP_Setup_x64.exe" -ForegroundColor Green
} else {
  throw "Expected non-zero output missing: $x64SetupSrc"
}

if ((Test-Path $x64PortableSrc) -and ((Get-Item $x64PortableSrc).Length -gt 0)) {
  Copy-Item $x64PortableSrc "portable\BIMDT_ERP_Portable_x64.exe" -Force
  Copy-Item $x64PortableSrc "public\downloads\BIMDT_ERP_Portable_x64.exe" -Force
  Write-Host "  [OK] BIMDT_ERP_Portable_x64.exe" -ForegroundColor Green
} else {
  throw "Expected non-zero output missing: $x64PortableSrc"
}

# Step 4: Attempt genuine Windows 32-bit (IA32 / x86) builds (NEVER rename x64 as x86)
Write-Host "`n[Step 4/5] Building Windows 32-bit (x86 / IA32) Installer & Portable EXEs..." -ForegroundColor Yellow
$ErrorActionPreference = "Continue"
npx electron-builder --config electron-builder.x86.json --win --ia32
$x86Exit = $LASTEXITCODE
$ErrorActionPreference = "Stop"

if ($x86Exit -eq 0) {
  $x86SetupSrc = "BIMDT_EXE_Release\x86\BIMDT_ERP_Setup_x86.exe"
  $x86PortableSrc = "BIMDT_EXE_Release\x86\BIMDT_ERP_Portable_x86.exe"
  if ((Test-Path $x86SetupSrc) -and ((Get-Item $x86SetupSrc).Length -gt 0)) {
    Copy-Item $x86SetupSrc "installer\BIMDT_ERP_Setup_x86.exe" -Force
    Copy-Item $x86SetupSrc "public\downloads\BIMDT_ERP_Setup_x86.exe" -Force
    Write-Host "  [OK] BIMDT_ERP_Setup_x86.exe" -ForegroundColor Green
  }
  if ((Test-Path $x86PortableSrc) -and ((Get-Item $x86PortableSrc).Length -gt 0)) {
    Copy-Item $x86PortableSrc "portable\BIMDT_ERP_Portable_x86.exe" -Force
    Copy-Item $x86PortableSrc "public\downloads\BIMDT_ERP_Portable_x86.exe" -Force
    Write-Host "  [OK] BIMDT_ERP_Portable_x86.exe" -ForegroundColor Green
  }
} else {
  Write-Warning "Windows x86 (IA32) build was skipped/failed (exit code $x86Exit). x64 builds remain intact and valid; x86 files were NOT faked or renamed."
}

# Step 5: Verify PE headers, non-zero sizes, generate SHA-256 checksums & release manifest
Write-Host "`n[Step 5/5] Verifying EXE binaries and generating SHA-256 checksums..." -ForegroundColor Yellow
node scripts/generate-release-manifest.mjs
if ($LASTEXITCODE -ne 0) { throw "Release manifest verification failed." }

Write-Host "`nFinal verified outputs in public\downloads\:" -ForegroundColor Cyan
Get-ChildItem "public\downloads" | Format-Table Name, Length, LastWriteTime

Write-Host "BIMDT ERP Windows Build Completed Successfully!" -ForegroundColor Green
