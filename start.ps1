<#
.SYNOPSIS
  AetherPBM - Windows PowerShell Launcher (Enterprise PBM Platform)
.DESCRIPTION
  One-command launcher for the full AetherPBM stack on Windows.
  - Optionally starts Docker (Postgres + Redis)
  - Ensures dependencies
  - Starts the React frontend + API backend (concurrently)
  - Prints clear URLs and role-switcher tips

.EXAMPLE
  .\start.ps1
.EXAMPLE
  .\start.ps1 -NoDocker
.EXAMPLE
  .\start.ps1 -InstallOnly
#>

[CmdletBinding()]
param(
    [switch]$NoDocker,
    [switch]$InstallOnly,
    [switch]$SkipInstall
)

$ErrorActionPreference = "Stop"

Write-Host "╔════════════════════════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║   AETHERPBM — Enterprise Pharmacy Benefit Management Platform              ║" -ForegroundColor Cyan
Write-Host "║   Windows PowerShell Launcher                                              ║" -ForegroundColor Cyan
Write-Host "╚════════════════════════════════════════════════════════════════════════════╝" -ForegroundColor Cyan
Write-Host ""

$root = Split-Path -Parent $MyInvocation.MyCommand.Definition
Set-Location $root

function Write-Step($msg) {
    Write-Host "`n▶ $msg" -ForegroundColor Yellow
}

# 1. Dependency install
if (-not $SkipInstall) {
    Write-Step "Installing / verifying dependencies (npm workspaces)..."
    npm install
    if ($LASTEXITCODE -ne 0) { throw "npm install failed" }
}

if ($InstallOnly) {
    Write-Host "`n✅ Install complete. Run without -InstallOnly to start servers." -ForegroundColor Green
    exit 0
}

# 2. Optional infrastructure
if (-not $NoDocker) {
    Write-Step "Starting local infrastructure (Postgres + Redis via Docker)..."
    $docker = Get-Command docker -ErrorAction SilentlyContinue
    if ($docker) {
        npm run docker:up
    } else {
        Write-Host "⚠ Docker not found in PATH. Skipping infrastructure. (Run 'npm run docker:up' manually when Docker is available)" -ForegroundColor Yellow
    }
} else {
    Write-Host "Skipping Docker infrastructure (per -NoDocker flag)."
}

# 3. Start the full stack
Write-Step "Starting AetherPBM (React + API)..."
Write-Host "   Frontend will be available at: " -NoNewline; Write-Host "http://localhost:5173" -ForegroundColor Green
Write-Host "   API will be available at:      " -NoNewline; Write-Host "http://localhost:4000" -ForegroundColor Green
Write-Host ""
Write-Host "   IMPORTANT: Use the Role Switcher in the top bar to instantly explore:" -ForegroundColor Magenta
Write-Host "     • Executive Command Center   • Claims Adjudication (real engine)"
Write-Host "     • Member 360 + Digital ID    • AI Assistant (floating button)"
Write-Host "     • Provider / Pharmacy / Employer portals"
Write-Host ""
Write-Host "   Press Ctrl+C in this window to stop all services." -ForegroundColor DarkGray
Write-Host ""

# Use the root concurrent script (best cross-platform experience)
npm run dev

# If the above returns (user stopped), clean up hint
Write-Host "`nAetherPBM dev servers stopped." -ForegroundColor Gray
Write-Host "To restart: .\start.ps1" -ForegroundColor Gray
Write-Host "To start without Docker: .\start.ps1 -NoDocker" -ForegroundColor Gray
