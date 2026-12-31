@echo off
chcp 65001 >nul
setlocal enabledelayedexpansion
cd /d "%~dp0"

echo ========================================================================
echo   BIMDT ERP - Offline Windows Desktop (.EXE) Builder
echo   Bhairab Institute of Medical ^& Dental Technology
echo ========================================================================
echo.

REM 1. Verify Windows environment
echo [1/6] Checking Windows environment...
ver
echo Architecture: %PROCESSOR_ARCHITECTURE%
if not "%OS%"=="Windows_NT" (
    echo [ERROR] This script must be run on a Windows PC.
    pause
    exit /b 1
)

REM 2. Check Node.js installation
echo.
echo [2/6] Checking Node.js and npm...
where node >nul 2>nul
if errorlevel 1 (
    echo [ERROR] Node.js is NOT installed on this computer!
    echo Please download and install Node.js LTS from https://nodejs.org
    echo Then restart this PC and double-click Build_BIMDT_EXE.bat again.
    pause
    exit /b 1
)
where npm >nul 2>nul
if errorlevel 1 (
    echo [ERROR] npm is NOT available in PATH!
    echo Please reinstall Node.js LTS from https://nodejs.org
    pause
    exit /b 1
)
for /f "delims=" %%v in ('node -v') do echo Node.js version: %%v
for /f "delims=" %%v in ('npm -v') do echo npm version: %%v

REM 3. Check PowerShell availability and execute full verified build pipeline
echo.
echo [3/6] Launching verified Electron build pipeline...
where powershell >nul 2>nul
if errorlevel 1 (
    echo [ERROR] Windows PowerShell is not available on this computer.
    pause
    exit /b 1
)

powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\build-windows.ps1"
if errorlevel 1 (
    echo.
    echo ========================================================================
    echo [ERROR] BIMDT ERP Windows Build FAILED!
    echo Please review the error messages printed above.
    echo ========================================================================
    pause
    exit /b 1
)

echo.
echo ========================================================================
echo   BIMDT ERP Windows Build Completed Successfully!
echo   Verified outputs copied to: %~dp0public\downloads\
echo ========================================================================
echo.

if exist "%~dp0public\downloads" (
    start "" explorer "%~dp0public\downloads"
)

pause
endlocal
