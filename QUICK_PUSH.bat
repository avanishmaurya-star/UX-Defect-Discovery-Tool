@echo off
echo ========================================
echo  Payment Confusion Detector - Git Push
echo ========================================
echo.

REM Check if git is installed
where git >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Git is not installed or not in PATH!
    echo.
    echo Please install Git from: https://git-scm.com/download/win
    echo Or use GitHub Desktop: https://desktop.github.com/
    echo.
    pause
    exit /b 1
)

echo Git is installed. Proceeding...
echo.

REM Check if git repo is initialized
if not exist .git (
    echo Initializing git repository...
    git init
    echo.
)

REM Show current status
echo Current git status:
git status
echo.

REM Ask user what to do
echo What would you like to do?
echo 1. Add all files and commit
echo 2. Just show status
echo 3. Push to remote (if already committed)
echo.
set /p choice="Enter choice (1-3): "

if "%choice%"=="1" (
    echo.
    echo Adding all files...
    git add .
    echo.
    set /p commitmsg="Enter commit message (or press Enter for default): "
    if "%commitmsg%"=="" set commitmsg=Update Payment Confusion Detector project
    echo.
    echo Committing with message: %commitmsg%
    git commit -m "%commitmsg%"
    echo.
    echo Done! Files committed.
    echo.
    echo To push to GitHub:
    echo   1. Create a repository on GitHub.com
    echo   2. Run: git remote add origin https://github.com/YOUR_USERNAME/REPO_NAME.git
    echo   3. Run: git push -u origin main
    echo.
) else if "%choice%"=="2" (
    echo.
    git status
    echo.
) else if "%choice%"=="3" (
    echo.
    echo Pushing to remote...
    git push
    echo.
    echo Done!
    echo.
) else (
    echo Invalid choice!
)

pause

