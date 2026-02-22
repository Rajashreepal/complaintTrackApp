# CampusTrack - Deployment Quick Reference

## 🚀 Quick Commands Cheat Sheet

### 1. GitHub Setup (5 minutes)

```bash
# Initialize and push to GitHub
cd D:\.NET\complaint-track-app
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR_USERNAME/campustrack-app.git
git push -u origin main
```

### 2. Netlify Deployment (3 minutes)

**Via Web UI:**
1. Go to https://netlify.com
2. "New site from Git" → Select GitHub repo
3. Build settings:
   - Base: `campustrack`
   - Build: `npm run build`
   - Publish: `dist/campustrack/browser`
4. Deploy!

**Result:** `https://YOUR-SITE.netlify.app`

### 3. Azure Backend Deployment (15 minutes)

```powershell
# Login to Azure
az login

# Set variables
$rg = "CampusTrack-RG"
$location = "eastus"
$server = "campustrack-sql"
$db = "CampusTrackDB"
$admin = "campusadmin"
$pass = "SecurePass123!"
$app = "campustrack-api"

# Create everything
az group create --name $rg --location $location

az sql server create --name $server --resource-group $rg --location $location --admin-user $admin --admin-password $pass

az sql server firewall-rule create --resource-group $rg --server $server --name AllowAzure --start-ip-address 0.0.0.0 --end-ip-address 0.0.0.0

az sql db create --resource-group $rg --server $server --name $db --service-objective Basic

az appservice plan create --name CampusTrack-Plan --resource-group $rg --sku F1 --is-linux

az webapp create --resource-group $rg --plan CampusTrack-Plan --name $app --runtime "DOTNET|8.0"

# Configure
az webapp config connection-string set --resource-group $rg --name $app --settings DefaultConnection="Server=tcp:$server.database.windows.net,1433;Database=$db;User ID=$admin;Password=$pass;Encrypt=true;" --connection-string-type SQLAzure

az webapp config appsettings set --resource-group $rg --name $app --settings Jwt__Key="YOUR-64-CHAR-SECRET-KEY" ASPNETCORE_ENVIRONMENT="Production"

# Deploy
cd backend/backend/backend
dotnet publish -c Release -o ./publish
Compress-Archive -Path ./publish/* -DestinationPath ./deploy.zip -Force
az webapp deployment source config-zip --resource-group $rg --name $app --src ./deploy.zip
```

**Result:** `https://campustrack-api.azurewebsites.net`

### 4. Connect Frontend to Backend (2 minutes)

Update `campustrack/src/environments/environment.prod.ts`:
```typescript
export const environment = {
  production: true,
  apiUrl: 'https://campustrack-api.azurewebsites.net/api'
};
```

Update CORS in `backend/backend/backend/Program.cs`:
```csharp
policy.WithOrigins(
    "https://YOUR-SITE.netlify.app"
)
```

```bash
# Commit and push
git add .
git commit -m "Production configuration"
git push
```

Netlify auto-deploys! ✅

---

## 📋 Deployment Checklist

### Before You Start
- [ ] GitHub account ready
- [ ] Netlify account created
- [ ] Azure account with student benefits
- [ ] Azure CLI installed
- [ ] Code committed locally

### Deployment Steps
- [ ] Push code to GitHub
- [ ] Deploy frontend to Netlify
- [ ] Note Netlify URL
- [ ] Create Azure resources
- [ ] Deploy backend to Azure
- [ ] Run database migrations
- [ ] Update frontend with API URL
- [ ] Update backend CORS
- [ ] Test login
- [ ] Verify all features work

---

## 🔗 Your URLs

After deployment:

```
Frontend:  https://YOUR-SITE.netlify.app
Backend:   https://campustrack-api.azurewebsites.net
Swagger:   https://campustrack-api.azurewebsites.net/swagger
Database:  campustrack-sql.database.windows.net
```

---

## 🐛 Quick Fixes

### CORS Error
```powershell
# Update CORS in Program.cs, then redeploy:
cd backend/backend/backend
dotnet publish -c Release -o ./publish
Compress-Archive -Path ./publish/* -DestinationPath ./deploy.zip -Force
az webapp deployment source config-zip --resource-group CampusTrack-RG --name campustrack-api --src ./deploy.zip
```

### Database Not Working
```bash
# Check connection
az sql db show --resource-group CampusTrack-RG --server campustrack-sql --name CampusTrackDB

# Run migrations
dotnet ef database update --connection "YOUR-CONNECTION-STRING"
```

### Frontend Not Updating
```bash
# Force rebuild on Netlify
git commit --allow-empty -m "Trigger rebuild"
git push
```

---

## 💰 Costs (Student Account)

- Azure SQL Basic: ~$5/month (FREE with $100 credit)
- Azure App Service F1: FREE
- Netlify: FREE
- GitHub: FREE

**Total: $0/month** (with student benefits)

---

## 📞 Support

- **Netlify:** https://answers.netlify.com/
- **Azure:** https://docs.microsoft.com/en-us/azure/
- **GitHub:** https://github.com/YOUR_USERNAME/campustrack-app/issues

---

## 🎯 Test Credentials

After deployment, test with:

```
Email: aryan.kumar@campus.edu
Password: password
Role: User
```

---

**Total Deployment Time: ~25 minutes**

**Difficulty: Beginner-Friendly** ✅
