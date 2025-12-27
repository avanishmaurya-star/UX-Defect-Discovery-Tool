# PowerShell script to push files to GitHub
# Repository: https://github.com/avanishmaurya-star/UX-Defect-Discovery-Tool.git

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Push to GitHub Repository" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check if git is installed
$gitInstalled = Get-Command git -ErrorAction SilentlyContinue

if (-not $gitInstalled) {
    Write-Host "ERROR: Git is not installed or not in PATH!" -ForegroundColor Red
    Write-Host ""
    Write-Host "Please install Git from: https://git-scm.com/download/win" -ForegroundColor Yellow
    Write-Host "Or use GitHub Desktop: https://desktop.github.com/" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "After installation, restart PowerShell and run this script again." -ForegroundColor Yellow
    Write-Host ""
    Read-Host "Press Enter to exit"
    exit 1
}

Write-Host "Git is installed. Proceeding..." -ForegroundColor Green
Write-Host ""

# Repository URL
$repoUrl = "https://github.com/avanishmaurya-star/UX-Defect-Discovery-Tool.git"

# Step 1: Initialize git (if not already done)
if (-not (Test-Path .git)) {
    Write-Host "Step 1: Initializing git repository..." -ForegroundColor Yellow
    git init
    Write-Host ""
} else {
    Write-Host "Git repository already initialized." -ForegroundColor Green
    Write-Host ""
}

# Step 2: Add all files
Write-Host "Step 2: Adding all files..." -ForegroundColor Yellow
git add .
Write-Host "Files added." -ForegroundColor Green
Write-Host ""

# Step 3: Check if remote exists
Write-Host "Step 3: Checking remote repository..." -ForegroundColor Yellow
$remoteExists = git remote get-url origin -ErrorAction SilentlyContinue

if ($remoteExists) {
    Write-Host "Remote already exists: $remoteExists" -ForegroundColor Green
    $updateRemote = Read-Host "Do you want to update it to the new URL? (y/n)"
    if ($updateRemote -eq "y" -or $updateRemote -eq "Y") {
        git remote set-url origin $repoUrl
        Write-Host "Remote updated." -ForegroundColor Green
    }
} else {
    Write-Host "Adding remote repository..." -ForegroundColor Yellow
    git remote add origin $repoUrl
    Write-Host "Remote added." -ForegroundColor Green
}
Write-Host ""

# Step 4: Commit
Write-Host "Step 4: Committing files..." -ForegroundColor Yellow
$commitMessage = "Initial commit: Payment Confusion Detector - Hackathon Project"
git commit -m $commitMessage
Write-Host "Files committed." -ForegroundColor Green
Write-Host ""

# Step 5: Set branch to main
Write-Host "Step 5: Setting branch to main..." -ForegroundColor Yellow
git branch -M main
Write-Host ""

# Step 6: Push to GitHub
Write-Host "Step 6: Pushing to GitHub..." -ForegroundColor Yellow
Write-Host "Repository: $repoUrl" -ForegroundColor Cyan
Write-Host ""
Write-Host "You may be prompted for GitHub credentials." -ForegroundColor Yellow
Write-Host "If you use 2FA, you'll need a Personal Access Token as password." -ForegroundColor Yellow
Write-Host ""

$push = Read-Host "Ready to push? (y/n)"
if ($push -eq "y" -or $push -eq "Y") {
    git push -u origin main
    Write-Host ""
    Write-Host "========================================" -ForegroundColor Cyan
    Write-Host "  Push Complete!" -ForegroundColor Green
    Write-Host "========================================" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "View your repository at:" -ForegroundColor Cyan
    Write-Host $repoUrl -ForegroundColor Yellow
    Write-Host ""
} else {
    Write-Host "Push cancelled." -ForegroundColor Yellow
}

Read-Host "Press Enter to exit"

