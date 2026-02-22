# CampusTrack - Step-by-Step Deployment Guide with Screenshots

## 📸 Visual Guide for Students

This guide shows exactly what you'll see at each step.

---

## Part 1: GitHub Setup (5 minutes)

### Step 1: Create GitHub Repository

**What you'll see:**
1. Go to https://github.com
2. Click green "New" button (top right)
3. Fill in:
   - Repository name: `campustrack-app`
   - Description: "Campus Complaint Management System"
   - Public (must be public for free Netlify)
   - Don't initialize with README
4. Click "Create repository"

**Screenshot description:** You'll see a page with commands to push existing code.

### Step 2: Push Your Code

Open PowerShell in your project folder:

```powershell
cd D:\.NET\complaint-track-app

# Initialize git
git init

# Add all files
git add .

# Commit
git commit -m "Initial commit - CampusTrack"

# Add remote (replace YOUR_USERNAME)
git remote add origin https://github.com/YOUR_USERNAME/campustrack-app.git

# Push
git push -u origin main
```

**What you'll see:** Progress bars as files upload. When done, refresh GitHub page to see your code.

---

## Part 2: Netlify Deployment (3 minutes)

### Step 1: Sign Up for Netlify

**What you'll see:**
1. Go to https://www.netlify.com
2. Click "Sign up" (top right)
3. Click "GitHub" button
4. Authorize Netlify (green button)

**Screenshot description:** GitHub will ask permission - click "Authorize netlify"

### Step 2: Create New Site

**What you'll see:**
1. Click "Add new site" button
2. Select "Import an existing project"
3. Click "Deploy with GitHub"
4. You'll see a list of your repositories
5. Click on `campustrack-app`

**Screenshot description:** List of your GitHub repos with search bar at top.

### Step 3: Configure Build Settings

**What you'll see - Form with these fields:**

```
Base directory: campustrack
Build command: npm run build
Publish directory: dist/campustrack/browser
```

**Important:** Make sure these are EXACTLY as shown!

Click "Deploy site" button (bottom of page)

### Step 4: Wait for Build

**What you'll see:**
- "Site deploy in progress" message
- Build log scrolling (lots of text)
- Progress: "Building" → "Deploying" → "Published"
- Takes 2-5 minutes

**Screenshot description:** Green "Published" badge when done.

### Step 5: Get Your URL

**What you'll see:**
- Your site URL at the top: `https://random-name-123456.netlify.app`
- Click it to open your site!

**Screenshot description:** Big URL at top of page, green "Published" status.

**✅ Frontend is now live!**

---

## Part 3: Azure Setup (20 minutes)

### Step 1: Sign Up for Azure

**What you'll see:**
1. Go to https://azure.microsoft.com/en-us/free/students/
2. Click "Activate now"
3. Sign in with your school email
4. Verify student status
5. Get $100 free credit!

**Screenshot description:** Welcome page showing $100 credit and free services.

### Step 2: Install Azure CLI

**Windows:**
1. Download from: https://aka.ms/installazurecliwindows
2. Run installer
3. Click "Next" through all steps
4. Restart PowerShell after installation

**To verify:**
```powershell
az --version
```

**What you'll see:** Version number (e.g., azure-cli 2.50.0)

### Step 3: Login to Azure

```powershell
az login
```

**What you'll see:**
- Browser opens automatically
- Sign in with your Azure account
- "You have logged in" message
- Close browser, return to PowerShell

**Screenshot description:** Success message in browser, account info in PowerShell.

### Step 4: Create Resource Group

```powershell
az group create --name CampusTrack-RG --location eastus
```

**What you'll see:**
```json
{
  "id": "/subscriptions/.../CampusTrack-RG",
  "location": "eastus",
  "name": "CampusTrack-RG",
  "properties": {
    "provisioningState": "Succeeded"
  }
}
```

**Screenshot description:** JSON output with "Succeeded" status.

### Step 5: Create SQL Server

```powershell
az sql server create `
  --name campustrack-sql `
  --resource-group CampusTrack-RG `
  --location eastus `
  --admin-user campusadmin `
  --admin-password "YourSecurePass123!"
```

**What you'll see:**
- "Running..." message
- Takes 1-2 minutes
- JSON output with server details

**⚠️ Important:** Save your password! You'll need it later.

### Step 6: Configure Firewall

```powershell
az sql server firewall-rule create `
  --resource-group CampusTrack-RG `
  --server campustrack-sql `
  --name AllowAzureServices `
  --start-ip-address 0.0.0.0 `
  --end-ip-address 0.0.0.0
```

**What you'll see:** JSON output confirming firewall rule created.

### Step 7: Create Database

```powershell
az sql db create `
  --resource-group CampusTrack-RG `
  --server campustrack-sql `
  --name CampusTrackDB `
  --service-objective Basic
```

**What you'll see:**
- "Running..." (takes 2-3 minutes)
- JSON output with database details
- Status: "Online"

**Screenshot description:** Database created successfully message.

### Step 8: Create App Service

```powershell
# Create plan
az appservice plan create `
  --name CampusTrack-Plan `
  --resource-group CampusTrack-RG `
  --sku F1 `
  --is-linux

# Create web app
az webapp create `
  --resource-group CampusTrack-RG `
  --plan CampusTrack-Plan `
  --name campustrack-api `
  --runtime "DOTNET|8.0"
```

**What you'll see:**
- Two JSON outputs
- Your API URL: `https://campustrack-api.azurewebsites.net`

**✅ Save this URL!**

### Step 9: Configure Connection String

```powershell
az webapp config connection-string set `
  --resource-group CampusTrack-RG `
  --name campustrack-api `
  --settings DefaultConnection="Server=tcp:campustrack-sql.database.windows.net,1433;Database=CampusTrackDB;User ID=campusadmin;Password=YourSecurePass123!;Encrypt=true;" `
  --connection-string-type SQLAzure
```

**What you'll see:** Confirmation message.

### Step 10: Set JWT Key

```powershell
# Generate random key
$jwtKey = -join ((65..90) + (97..122) + (48..57) | Get-Random -Count 64 | ForEach-Object {[char]$_})

# Set app settings
az webapp config appsettings set `
  --resource-group CampusTrack-RG `
  --name campustrack-api `
  --settings `
    Jwt__Key="$jwtKey" `
    ASPNETCORE_ENVIRONMENT="Production"
```

**What you'll see:** JSON with all app settings.

### Step 11: Deploy Backend Code

```powershell
# Navigate to backend
cd backend/backend/backend

# Publish
dotnet publish -c Release -o ./publish

# Create zip
Compress-Archive -Path ./publish/* -DestinationPath ./deploy.zip -Force

# Deploy
az webapp deployment source config-zip `
  --resource-group CampusTrack-RG `
  --name campustrack-api `
  --src ./deploy.zip
```

**What you'll see:**
- "Publish succeeded" message
- "Deployment successful" message
- Takes 2-3 minutes

**✅ Backend is now live!**

### Step 12: Run Database Migrations

```powershell
dotnet ef database update --connection "Server=tcp:campustrack-sql.database.windows.net,1433;Database=CampusTrackDB;User ID=campusadmin;Password=YourSecurePass123!;Encrypt=true;"
```

**What you'll see:**
- "Applying migration..." messages
- "Done." at the end

**✅ Database is ready!**

---

## Part 4: Connect Everything (5 minutes)

### Step 1: Update Frontend Environment

Edit `campustrack/src/environments/environment.prod.ts`:

```typescript
export const environment = {
  production: true,
  apiUrl: 'https://campustrack-api.azurewebsites.net/api'
};
```

### Step 2: Update Backend CORS

Edit `backend/backend/backend/Program.cs`:

Find the CORS section and add your Netlify URL:

```csharp
policy.WithOrigins(
    "http://localhost:4200",
    "http://localhost:53458",
    "https://YOUR-SITE-NAME.netlify.app"  // Add this line
)
```

### Step 3: Commit and Push

```powershell
git add .
git commit -m "Production configuration"
git push
```

**What you'll see:**
- Files uploading to GitHub
- Netlify automatically starts rebuilding (check Netlify dashboard)

### Step 4: Redeploy Backend

```powershell
cd backend/backend/backend
dotnet publish -c Release -o ./publish
Compress-Archive -Path ./publish/* -DestinationPath ./deploy.zip -Force
az webapp deployment source config-zip --resource-group CampusTrack-RG --name campustrack-api --src ./deploy.zip
```

**What you'll see:** "Deployment successful" message.

---

## Part 5: Test Your Deployment (2 minutes)

### Step 1: Test Backend

Open in browser:
```
https://campustrack-api.azurewebsites.net/swagger
```

**What you'll see:** Swagger UI with all your API endpoints.

**Screenshot description:** Interactive API documentation page.

### Step 2: Test Frontend

Open your Netlify URL:
```
https://YOUR-SITE-NAME.netlify.app
```

**What you'll see:** Your CampusTrack login page!

**Screenshot description:** Beautiful login form with CampusTrack branding.

### Step 3: Test Login

1. Enter credentials:
   - Email: `aryan.kumar@campus.edu`
   - Password: `password`
   - Role: User
2. Click "Sign In"

**What you'll see:**
- "Welcome back!" toast notification
- Redirected to dashboard
- Complaints loading from Azure database!

**Screenshot description:** Dashboard with complaint cards and statistics.

---

## 🎉 Success!

### Your Live URLs:

```
Frontend:  https://YOUR-SITE-NAME.netlify.app
Backend:   https://campustrack-api.azurewebsites.net
Swagger:   https://campustrack-api.azurewebsites.net/swagger
```

### Share Your Project:

1. **Portfolio:** Add to your resume/portfolio
2. **LinkedIn:** Post about your deployment
3. **Friends:** Share the URL
4. **GitHub:** Add URLs to README

---

## 📊 What You've Accomplished:

✅ Deployed a full-stack application
✅ Used professional cloud services (Azure, Netlify)
✅ Configured CI/CD pipeline
✅ Set up production database
✅ Implemented security best practices
✅ Created a publicly accessible web app

---

## 🎓 Skills Demonstrated:

- Cloud deployment (Azure)
- Static site hosting (Netlify)
- Database management (Azure SQL)
- DevOps practices
- Git/GitHub workflow
- Environment configuration
- CORS and security
- Full-stack development

---

## 📸 Screenshots to Take:

For your portfolio/resume:

1. ✅ Netlify deployment success page
2. ✅ Azure resources in portal
3. ✅ Live application login page
4. ✅ Dashboard with data
5. ✅ Swagger API documentation
6. ✅ GitHub repository

---

## 🚀 Next Steps:

1. **Custom Domain:** Buy a domain and connect it
2. **Monitoring:** Set up Application Insights
3. **Analytics:** Add Google Analytics
4. **Features:** Add more functionality
5. **Optimization:** Improve performance
6. **Documentation:** Write user guide

---

**Congratulations on deploying your first full-stack application! 🎊**

**Total Time:** ~35 minutes
**Difficulty:** Beginner-friendly
**Cost:** $0 (with student benefits)
