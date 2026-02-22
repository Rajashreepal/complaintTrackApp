# CampusTrack - Complete Deployment Guide

## 🚀 Deployment Architecture

- **Frontend:** Netlify (Angular App)
- **Backend:** Azure App Service (.NET API)
- **Database:** Azure SQL Database

---

## 📋 Prerequisites

### Required Accounts (All Free Tier Available)
1. **GitHub Account** - For code repository (free)
2. **Netlify Account** - For frontend hosting (free tier)
3. **Azure Account** - For backend and database (free tier with student benefits)

### Required Tools
1. **Git** - Version control
2. **Azure CLI** - For Azure deployment
3. **Node.js & npm** - Already installed
4. **.NET SDK 8.0** - Already installed

### Azure Student Benefits
- **$100 free credit** for 12 months
- **Free services** including App Service and SQL Database
- Sign up at: https://azure.microsoft.com/en-us/free/students/

---

## 📦 Part 1: Prepare the Code

### Step 1.1: Initialize Git Repository

```bash
# Navigate to project root
cd D:\.NET\complaint-track-app

# Initialize git (if not already done)
git init

# Add all files
git add .

# Commit
git commit -m "Initial commit - CampusTrack application"
```

### Step 1.2: Create GitHub Repository

1. Go to https://github.com
2. Click "New Repository"
3. Name: `campustrack-app`
4. Description: "Campus Complaint Management System"
5. Keep it **Public** (required for free Netlify)
6. Click "Create repository"

### Step 1.3: Push to GitHub

```bash
# Add remote
git remote add origin https://github.com/YOUR_USERNAME/campustrack-app.git

# Push code
git branch -M main
git push -u origin main
```

---

## 🎨 Part 2: Deploy Frontend to Netlify

### Step 2.1: Sign Up for Netlify

1. Go to https://www.netlify.com
2. Click "Sign up"
3. Choose "Sign up with GitHub"
4. Authorize Netlify

### Step 2.2: Deploy from GitHub

1. **Click "Add new site"** → "Import an existing project"
2. **Choose "Deploy with GitHub"**
3. **Authorize Netlify** to access your repositories
4. **Select repository:** `campustrack-app`
5. **Configure build settings:**
   ```
   Base directory: campustrack
   Build command: npm run build
   Publish directory: dist/campustrack/browser
   ```
6. **Click "Deploy site"**

### Step 2.3: Wait for Deployment

- Netlify will build and deploy your app
- Takes 2-5 minutes
- You'll get a URL like: `https://random-name-123456.netlify.app`

### Step 2.4: Configure Custom Domain (Optional)

1. Go to **Site settings** → **Domain management**
2. Click "Add custom domain"
3. Or use the free Netlify subdomain

### Step 2.5: Note Your Frontend URL

```
Your Frontend URL: https://YOUR-SITE-NAME.netlify.app
```

**Save this URL - you'll need it for CORS configuration!**

---

## ☁️ Part 3: Deploy Backend to Azure

### Step 3.1: Install Azure CLI

**Windows:**
```powershell
# Download and install from:
https://aka.ms/installazurecliwindows
```

**Or use PowerShell:**
```powershell
Invoke-WebRequest -Uri https://aka.ms/installazurecliwindows -OutFile .\AzureCLI.msi
Start-Process msiexec.exe -Wait -ArgumentList '/I AzureCLI.msi /quiet'
```

### Step 3.2: Login to Azure

```bash
# Login
az login

# This will open a browser - sign in with your Azure account
```

### Step 3.3: Create Resource Group

```bash
# Set variables
$resourceGroup = "CampusTrack-RG"
$location = "eastus"

# Create resource group
az group create --name $resourceGroup --location $location
```

### Step 3.4: Create Azure SQL Database

```bash
# Set variables
$serverName = "campustrack-sql-server"
$adminUser = "campusadmin"
$adminPassword = "YourSecurePassword123!"
$databaseName = "CampusTrackDB"

# Create SQL Server
az sql server create `
  --name $serverName `
  --resource-group $resourceGroup `
  --location $location `
  --admin-user $adminUser `
  --admin-password $adminPassword

# Configure firewall to allow Azure services
az sql server firewall-rule create `
  --resource-group $resourceGroup `
  --server $serverName `
  --name AllowAzureServices `
  --start-ip-address 0.0.0.0 `
  --end-ip-address 0.0.0.0

# Create database (Basic tier - free/cheap)
az sql db create `
  --resource-group $resourceGroup `
  --server $serverName `
  --name $databaseName `
  --service-objective Basic `
  --backup-storage-redundancy Local
```

### Step 3.5: Get Database Connection String

```bash
# Get connection string
az sql db show-connection-string `
  --client ado.net `
  --server $serverName `
  --name $databaseName

# Output will look like:
# Server=tcp:campustrack-sql-server.database.windows.net,1433;Database=CampusTrackDB;User ID=<username>;Password=<password>;Encrypt=true;Connection Timeout=30;
```

**Save this connection string!**

Replace `<username>` with `campusadmin` and `<password>` with your password.

### Step 3.6: Create App Service Plan

```bash
# Create App Service Plan (Free tier)
az appservice plan create `
  --name CampusTrack-Plan `
  --resource-group $resourceGroup `
  --sku F1 `
  --is-linux
```

### Step 3.7: Create Web App

```bash
# Create Web App
az webapp create `
  --resource-group $resourceGroup `
  --plan CampusTrack-Plan `
  --name campustrack-api `
  --runtime "DOTNET|8.0"

# Your API URL will be:
# https://campustrack-api.azurewebsites.net
```

### Step 3.8: Configure App Settings

```bash
# Generate a secure JWT key
$jwtKey = -join ((65..90) + (97..122) + (48..57) | Get-Random -Count 64 | ForEach-Object {[char]$_})

# Set connection string
az webapp config connection-string set `
  --resource-group $resourceGroup `
  --name campustrack-api `
  --settings DefaultConnection="Server=tcp:campustrack-sql-server.database.windows.net,1433;Database=CampusTrackDB;User ID=campusadmin;Password=YourSecurePassword123!;Encrypt=true;TrustServerCertificate=false;Connection Timeout=30;" `
  --connection-string-type SQLAzure

# Set JWT configuration
az webapp config appsettings set `
  --resource-group $resourceGroup `
  --name campustrack-api `
  --settings `
    Jwt__Key="$jwtKey" `
    Jwt__Issuer="CampusTrackAPI" `
    Jwt__Audience="CampusTrackClient" `
    ASPNETCORE_ENVIRONMENT="Production"
```

### Step 3.9: Update CORS in Code

Update `backend/backend/backend/Program.cs`:

```csharp
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAngular", policy =>
    {
        policy.WithOrigins(
                "http://localhost:4200",
                "http://localhost:53458",
                "https://localhost:4200",
                "https://localhost:53458",
                "https://YOUR-SITE-NAME.netlify.app")  // Add your Netlify URL
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials();
    });
});
```

### Step 3.10: Deploy Backend Code

```bash
# Navigate to backend folder
cd backend/backend/backend

# Publish the app
dotnet publish -c Release -o ./publish

# Create zip file
Compress-Archive -Path ./publish/* -DestinationPath ./deploy.zip -Force

# Deploy to Azure
az webapp deployment source config-zip `
  --resource-group $resourceGroup `
  --name campustrack-api `
  --src ./deploy.zip
```

### Step 3.11: Run Database Migrations

```bash
# Install EF Core tools (if not already installed)
dotnet tool install --global dotnet-ef

# Update connection string in appsettings.json temporarily
# Then run migrations
dotnet ef database update --connection "Server=tcp:campustrack-sql-server.database.windows.net,1433;Database=CampusTrackDB;User ID=campusadmin;Password=YourSecurePassword123!;Encrypt=true;TrustServerCertificate=false;Connection Timeout=30;"
```

**Or use Azure Data Studio:**
1. Connect to your Azure SQL Database
2. Run the migration SQL script
3. Database will be created with all tables

---

## 🔗 Part 4: Connect Frontend to Backend

### Step 4.1: Update Environment File

Update `campustrack/src/environments/environment.prod.ts`:

```typescript
export const environment = {
  production: true,
  apiUrl: 'https://campustrack-api.azurewebsites.net/api'
};
```

### Step 4.2: Commit and Push Changes

```bash
git add .
git commit -m "Update production API URL"
git push origin main
```

### Step 4.3: Netlify Auto-Deploy

- Netlify will automatically detect the push
- It will rebuild and redeploy your frontend
- Wait 2-3 minutes

---

## ✅ Part 5: Verify Deployment

### Step 5.1: Test Backend API

```bash
# Test health endpoint
curl https://campustrack-api.azurewebsites.net/api/complaints/stats

# Should return 401 (expected - needs auth)
```

**Or open in browser:**
```
https://campustrack-api.azurewebsites.net/swagger
```

### Step 5.2: Test Frontend

1. Open your Netlify URL: `https://YOUR-SITE-NAME.netlify.app`
2. Try to login with:
   - Email: `aryan.kumar@campus.edu`
   - Password: `password`
3. Should work if everything is configured correctly

### Step 5.3: Check Logs

**Backend logs:**
```bash
az webapp log tail --name campustrack-api --resource-group $resourceGroup
```

**Netlify logs:**
- Go to Netlify dashboard
- Click on your site
- Go to "Deploys" tab
- Click on latest deploy
- View logs

---

## 🐛 Troubleshooting

### Issue: CORS Error

**Solution:**
1. Make sure Netlify URL is in CORS policy
2. Redeploy backend after updating CORS
3. Clear browser cache

### Issue: 500 Internal Server Error

**Solution:**
1. Check backend logs: `az webapp log tail`
2. Verify database connection string
3. Check if database migrations ran

### Issue: Database Connection Failed

**Solution:**
1. Verify firewall rules allow Azure services
2. Check connection string is correct
3. Test connection with Azure Data Studio

### Issue: Frontend Can't Reach Backend

**Solution:**
1. Verify API URL in environment.prod.ts
2. Check backend is running: visit /swagger
3. Check CORS configuration

---

## 💰 Cost Breakdown (Student Account)

### Free Tier (With Azure Student)
- **Azure SQL Database (Basic):** ~$5/month (covered by $100 credit)
- **Azure App Service (F1):** FREE
- **Netlify:** FREE
- **GitHub:** FREE

**Total Monthly Cost:** $0 (with student credit)

### After Student Credit Expires
- **Azure SQL Database:** ~$5/month
- **Azure App Service:** FREE (F1 tier)
- **Netlify:** FREE
- **Total:** ~$5/month

---

## 📊 Deployment Checklist

### Pre-Deployment
- [x] Code pushed to GitHub
- [x] Environment files created
- [x] Netlify configuration added
- [x] Azure CLI installed

### Frontend (Netlify)
- [ ] Netlify account created
- [ ] Site deployed from GitHub
- [ ] Build successful
- [ ] Site accessible
- [ ] Note Netlify URL

### Backend (Azure)
- [ ] Azure account created
- [ ] Resource group created
- [ ] SQL Database created
- [ ] App Service created
- [ ] Connection string configured
- [ ] JWT key configured
- [ ] CORS updated with Netlify URL
- [ ] Code deployed
- [ ] Database migrated
- [ ] API accessible

### Integration
- [ ] Frontend environment updated with API URL
- [ ] Frontend redeployed
- [ ] Login works
- [ ] Data loads from backend
- [ ] All features working

---

## 🎯 Your Deployed URLs

After deployment, you'll have:

```
Frontend: https://YOUR-SITE-NAME.netlify.app
Backend API: https://campustrack-api.azurewebsites.net
Swagger UI: https://campustrack-api.azurewebsites.net/swagger
Database: campustrack-sql-server.database.windows.net
```

---

## 📝 Post-Deployment Tasks

### 1. Custom Domain (Optional)
- Buy a domain (e.g., from Namecheap)
- Configure in Netlify
- Add SSL certificate (automatic)

### 2. Monitoring
- Set up Application Insights in Azure
- Monitor API performance
- Track errors

### 3. Backups
- Configure automated database backups
- Export data regularly

### 4. Security
- Rotate JWT secret key regularly
- Update passwords
- Review firewall rules

---

## 🚀 Continuous Deployment

### Automatic Deployment Setup

**Frontend (Netlify):**
- ✅ Already configured
- Push to GitHub → Auto-deploy

**Backend (Azure):**
Set up GitHub Actions:

1. Create `.github/workflows/azure-deploy.yml`
2. Configure Azure credentials
3. Push to main → Auto-deploy

---

## 📚 Additional Resources

### Documentation
- [Netlify Docs](https://docs.netlify.com/)
- [Azure App Service Docs](https://docs.microsoft.com/en-us/azure/app-service/)
- [Azure SQL Database Docs](https://docs.microsoft.com/en-us/azure/azure-sql/)

### Support
- Netlify Support: https://www.netlify.com/support/
- Azure Support: https://azure.microsoft.com/en-us/support/
- Stack Overflow: Tag questions with `netlify`, `azure`, `angular`

---

## 🎉 Congratulations!

Your CampusTrack application is now deployed and accessible worldwide!

**Share your deployed app:**
- Frontend: `https://YOUR-SITE-NAME.netlify.app`
- API Docs: `https://campustrack-api.azurewebsites.net/swagger`

**Next steps:**
1. Share with friends and get feedback
2. Add more features
3. Monitor usage and performance
4. Consider custom domain

---

**Happy Deploying! 🚀**

