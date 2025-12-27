@echo off
echo ========================================
echo  Push to GitHub Repository
echo ========================================
echo.
echo Repository: https://github.com/avanishmaurya-star/UX-Defect-Discovery-Tool.git
echo.

REM Check if git is installed
where git >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Git is not installed!
    echo.
    echo Please install Git from: https://git-scm.com/download/win
    echo Or use GitHub Desktop: https://desktop.github.com/
    echo.
    pause
    exit /b 1
)

echo Git is installed. Starting push process...
echo.

REM Initialize git
if not exist .git (
    echo [1/6] Initializing git...
    git init
    echo.
)

REM Add files
echo [2/6] Adding all files...
git add .
echo.

REM Commit
echo [3/6] Committing files...
git commit -m "Initial commit: Payment Confusion Detector - Hackathon Project"
echo.

REM Add remote
echo [4/6] Adding remote repository...
git remote remove origin 2>nul
git remote add origin https://github.com/avanishmaurya-star/UX-Defect-Discovery-Tool.git
echo.

REM Set branch
echo [5/6] Setting branch to main...
git branch -M main
echo.

REM Push
echo [6/6] Pushing to GitHub...
echo.
echo NOTE: You may be prompted for GitHub username and password.
echo       If you use 2FA, use a Personal Access Token as password.
echo.
pause

git push -u origin main

echo.
echo ========================================
if %ERRORLEVEL% EQU 0 (
    echo Push successful!
    echo.
    echo View your repository at:
    echo https://github.com/avanishmaurya-star/UX-Defect-Discovery-Tool
) else (
    echo Push failed. Check the error above.
    echo.
    echo Common issues:
    echo - Authentication: Use Personal Access Token
    echo - Network: Check your internet connection
    echo - Permissions: Make sure you have access to the repository
)
echo ========================================
echo.
pause

