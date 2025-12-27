# Git Setup and Push Guide

## Step 1: Install Git (if not installed)

### Option A: Download Git for Windows
1. Go to: https://git-scm.com/download/win
2. Download and install Git for Windows
3. During installation, choose "Git from the command line and also from 3rd-party software"
4. Restart your terminal/command prompt after installation

### Option B: Use GitHub Desktop (Easier GUI option)
1. Go to: https://desktop.github.com/
2. Download and install GitHub Desktop
3. Sign in with your GitHub account
4. Use the GUI to push files

## Step 2: Initialize Git Repository

Open PowerShell or Command Prompt in your project folder and run:

```bash
# Navigate to your project folder
cd "C:\Users\avani\OneDrive\Desktop\HAckathon\Statememt 5"

# Initialize git repository
git init

# Configure git (if first time)
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"
```

## Step 3: Add Files to Git

```bash
# Add all files (except those in .gitignore)
git add .

# Check what will be committed
git status
```

## Step 4: Create Initial Commit

```bash
git commit -m "Initial commit: Payment Confusion Detector project"
```

## Step 5: Create GitHub Repository

1. Go to https://github.com
2. Click the "+" icon → "New repository"
3. Name it: `payment-confusion-detector` (or any name you like)
4. **Don't** initialize with README, .gitignore, or license (we already have these)
5. Click "Create repository"

## Step 6: Connect and Push to GitHub

After creating the repository, GitHub will show you commands. Use these:

```bash
# Add remote repository (replace YOUR_USERNAME with your GitHub username)
git remote add origin https://github.com/YOUR_USERNAME/payment-confusion-detector.git

# Rename main branch (if needed)
git branch -M main

# Push to GitHub
git push -u origin main
```

## Alternative: Using GitHub Desktop

1. Open GitHub Desktop
2. Click "File" → "Add Local Repository"
3. Select your project folder
4. Click "Publish repository" button
5. Enter repository name and description
6. Click "Publish repository"

## Files Included in Repository

✅ **Included:**
- All HTML, CSS, JavaScript files
- README.md, SETUP.md
- server.cpp (source code)
- Compilation scripts (.bat, .sh)
- .gitignore, .gitattributes

❌ **Excluded (via .gitignore):**
- server.exe (compiled binary)
- Temporary files
- OS-specific files

## Quick Commands Reference

```bash
# Check status
git status

# Add all changes
git add .

# Commit changes
git commit -m "Your commit message"

# Push to GitHub
git push

# Pull latest changes
git pull
```

## Troubleshooting

**"git is not recognized"**
- Install Git from https://git-scm.com/download/win
- Restart your terminal after installation

**"Permission denied"**
- Make sure you're logged into GitHub
- Use GitHub Desktop for easier authentication

**"Repository not found"**
- Check that you created the repository on GitHub first
- Verify the repository URL is correct

---

**Need help?** Check GitHub's official guide: https://docs.github.com/en/get-started

