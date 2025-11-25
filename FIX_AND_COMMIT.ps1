# Fix Git and Commit All Files to GitHub
# Developer: T.M.N.P.Thennakoont

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "GitHub Commit - Fix and Upload All Files" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Verify we're in the right directory
if (-not (Test-Path "package.json")) {
    Write-Host "ERROR: Not in DAQ project folder!" -ForegroundColor Red
    Write-Host "Please navigate to: 'DAQ project' folder first" -ForegroundColor Yellow
    Write-Host "Current location: $(Get-Location)" -ForegroundColor Yellow
    pause
    exit 1
}

Write-Host "✓ Found package.json - Correct directory" -ForegroundColor Green
Write-Host "Location: $(Get-Location)" -ForegroundColor Gray
Write-Host ""

# Remove any existing git (to start fresh)
if (Test-Path .git) {
    Write-Host "Removing existing .git folder..." -ForegroundColor Yellow
    Remove-Item -Recurse -Force .git -ErrorAction SilentlyContinue
    Write-Host "✓ Removed" -ForegroundColor Green
}

# Initialize fresh git repository
Write-Host "Initializing git repository..." -ForegroundColor Yellow
git init
Write-Host "✓ Git initialized" -ForegroundColor Green

# Set remote
$repoUrl = "https://github.com/TMNPThennakoon/Industrial-Machine-Vibration-and-Environment-Logger-DAQ-System.git"
Write-Host "Setting remote repository..." -ForegroundColor Yellow
git remote add origin $repoUrl
Write-Host "✓ Remote: $repoUrl" -ForegroundColor Green

# Add all files
Write-Host ""
Write-Host "Adding all files (this may take a moment)..." -ForegroundColor Yellow
git add .
Write-Host "✓ Files staged" -ForegroundColor Green

# Show file count
$fileCount = (git ls-files).Count
Write-Host "Total files to commit: $fileCount" -ForegroundColor Cyan
Write-Host ""

# Create commit
Write-Host "Creating commit..." -ForegroundColor Yellow
$commitMessage = "Initial commit: Industrial Machine Vibration & Environment Logger DAQ System`n`n- ESP32 firmware with WiFi and Serial support`n- Next.js dashboard with real-time monitoring`n- Sensor data visualization and export features`n- LED control with Auto/Manual modes`n- Firebase integration for cloud storage`n- Complete documentation and setup guides`n`nDeveloper: T.M.N.P.Thennakoont`nLicense: MIT"

git commit -m $commitMessage
Write-Host "✓ Commit created" -ForegroundColor Green

# Set branch
Write-Host "Setting branch to main..." -ForegroundColor Yellow
git branch -M main
Write-Host "✓ Branch: main" -ForegroundColor Green

# Push
Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Pushing to GitHub..." -ForegroundColor Yellow
Write-Host "You may need to enter GitHub credentials" -ForegroundColor Yellow
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

git push -u origin main

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "========================================" -ForegroundColor Green
    Write-Host "✓ SUCCESS! All files uploaded!" -ForegroundColor Green
    Write-Host "========================================" -ForegroundColor Green
    Write-Host ""
    Write-Host "View repository:" -ForegroundColor Cyan
    Write-Host "https://github.com/TMNPThennakoon/Industrial-Machine-Vibration-and-Environment-Logger-DAQ-System" -ForegroundColor Yellow
} else {
    Write-Host ""
    Write-Host "========================================" -ForegroundColor Red
    Write-Host "Push failed. Try these solutions:" -ForegroundColor Red
    Write-Host "========================================" -ForegroundColor Red
    Write-Host ""
    Write-Host "Solution 1: Use Personal Access Token" -ForegroundColor Yellow
    Write-Host "1. Go to: https://github.com/settings/tokens" -ForegroundColor White
    Write-Host "2. Generate new token (classic)" -ForegroundColor White
    Write-Host "3. Select 'repo' scope" -ForegroundColor White
    Write-Host "4. Copy token and use as password when prompted" -ForegroundColor White
    Write-Host ""
    Write-Host "Solution 2: Use SSH" -ForegroundColor Yellow
    Write-Host "git remote set-url origin git@github.com:TMNPThennakoon/Industrial-Machine-Vibration-and-Environment-Logger-DAQ-System.git" -ForegroundColor White
    Write-Host "git push -u origin main" -ForegroundColor White
}

Write-Host ""
pause

