# Commands to Push Your Files to GitHub

## If Git is NOT installed:
1. Install Git: https://git-scm.com/download/win
2. Or use GitHub Desktop: https://desktop.github.com/
3. Restart your terminal after installation

## Step-by-Step Commands

Open PowerShell or Command Prompt in your project folder and run these commands **one by one**:

### Step 1: Navigate to your project (if not already there)
```powershell
cd "C:\Users\avani\OneDrive\Desktop\HAckathon\Statememt 5"
```

### Step 2: Initialize Git (if not already done)
```powershell
git init
```

### Step 3: Add all files
```powershell
git add .
```

### Step 4: Commit the files
```powershell
git commit -m "Initial commit: Payment Confusion Detector - Hackathon Project"
```

### Step 5: Add your GitHub repository as remote
**Replace `YOUR_USERNAME` and `REPO_NAME` with your actual GitHub username and repository name**

```powershell
git remote add origin https://github.com/YOUR_USERNAME/REPO_NAME.git
```

**Example:**
```powershell
git remote add origin https://github.com/avani/payment-confusion-detector.git
```

### Step 6: Rename branch to main (if needed)
```powershell
git branch -M main
```

### Step 7: Push to GitHub
```powershell
git push -u origin main
```

## If you get authentication errors:

### Option A: Use Personal Access Token
1. Go to GitHub → Settings → Developer settings → Personal access tokens → Tokens (classic)
2. Generate new token with `repo` permissions
3. Use token as password when prompted

### Option B: Use GitHub Desktop
1. Download: https://desktop.github.com/
2. File → Add Local Repository
3. Select your folder
4. Click "Publish repository"

## Quick Copy-Paste (Replace YOUR_USERNAME/REPO_NAME)

```powershell
git init
git add .
git commit -m "Initial commit: Payment Confusion Detector"
git remote add origin https://github.com/YOUR_USERNAME/REPO_NAME.git
git branch -M main
git push -u origin main
```

---

**Need your repository URL?** 
- Go to your GitHub repository page
- Click the green "Code" button
- Copy the HTTPS URL
- Use that URL in the `git remote add origin` command

