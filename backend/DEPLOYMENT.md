# CampusTrack Backend - Deployment Guide

Complete guide for deploying the CampusTrack API to various environments.

## Table of Contents
1. [Pre-Deployment Checklist](#pre-deployment-checklist)
2. [Environment Configuration](#environment-configuration)
3. [Database Setup](#database-setup)
4. [Deployment Options](#deployment-options)
5. [Post-Deployment](#post-deployment)
6. [Monitoring & Maintenance](#monitoring--maintenance)

---

## Pre-Deployment Checklist

Before deploying to production, ensure:

- [ ] All tests pass
- [ ] Database migrations are ready
- [ ] Environment variables are configured
- [ ] JWT secret key is changed from default
- [ ] CORS origins are properly configured
- [ ] HTTPS is enabled
- [ ] Connection strings are secured
- [ ] Logging is configured
- [ ] Error handling is comprehensive
- [ ] API documentation is up to date

---

## Environment Configuration

### 1. Create Production Configuration

Create `appsettings.Production.json`:

```json
{
  "Logging": {
    "LogLevel": {
      "Default": "Warning",
      "Microsoft.AspNetCore": "Warning",
      "Microsoft.EntityFrameworkCore": "Warning"
    }
  },
  "AllowedHosts": "*",
  "ConnectionStrings": {
    "DefaultConnection": "Server=your-production-server;Database=CampusTrackDB;User Id=your-user;Password=your-password;Encrypt=true;TrustServerCertificate=false"
  },
  "Jwt": {
    "Key": "YOUR-SUPER-SECRET-PRODUCTION-KEY-MINIMUM-32-CHARACTERS-LONG",
    "Issuer": "CampusTrackAPI",
    "Audience": "CampusTrackClient"
  },
  "Cors": {
    "AllowedOrigins": [
      "https://your-production-domain.com",
      "https://www.your-production-domain.com"
    ]
  }
}
```

### 2. Environment Variables

Set these environment variables in your hosting environment:

```bash
ASPNETCORE_ENVIRONMENT=Production
ConnectionStrings__DefaultConnection=<your-connection-string>
Jwt__Key=<your-secret-key>
```

---

## Database Setup

### Option 1: Using Entity Framework Migrations

1. **Create Initial Migration:**
```bash
dotnet ef migrations add InitialCreate
```

2. **Update Database:**
```bash
dotnet ef database update
```

3. **For Production:**
```bash
dotnet ef database update --connection "your-production-connection-string"
```

### Option 2: SQL Script Generation

Generate SQL script for manual execution:

```bash
dotnet ef migrations script -o migration.sql
```

Then execute the script on your production database.

### Database Seeding

For production, you may want to disable auto-seeding. Update `Program.cs`:

```csharp
// Only seed in development
if (app.Environment.IsDevelopment())
{
    using (var scope = app.Services.CreateScope())
    {
        var context = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        await DbSeeder.SeedAsync(context);
    }
}
```

---

## Deployment Options

### Option 1: Azure App Service

#### Prerequisites
- Azure account
- Azure CLI installed

#### Steps

1. **Login to Azure:**
```bash
az login
```

2. **Create Resource Group:**
```bash
az group create --name CampusTrackRG --location eastus
```

3. **Create App Service Plan:**
```bash
az appservice plan create --name CampusTrackPlan --resource-group CampusTrackRG --sku B1 --is-linux
```

4. **Create Web App:**
```bash
az webapp create --resource-group CampusTrackRG --plan CampusTrackPlan --name campustrack-api --runtime "DOTNET|8.0"
```

5. **Configure Connection String:**
```bash
az webapp config connection-string set --resource-group CampusTrackRG --name campustrack-api --settings DefaultConnection="<your-connection-string>" --connection-string-type SQLAzure
```

6. **Configure App Settings:**
```bash
az webapp config appsettings set --resource-group CampusTrackRG --name campustrack-api --settings Jwt__Key="<your-secret-key>"
```

7. **Deploy:**
```bash
dotnet publish -c Release
cd bin/Release/net8.0/publish
az webapp deployment source config-zip --resource-group CampusTrackRG --name campustrack-api --src publish.zip
```

---

### Option 2: Docker Container

#### Create Dockerfile

Create `Dockerfile` in the project root:

```dockerfile
FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS base
WORKDIR /app
EXPOSE 80
EXPOSE 443

FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src
COPY ["backend.csproj", "./"]
RUN dotnet restore "backend.csproj"
COPY . .
RUN dotnet build "backend.csproj" -c Release -o /app/build

FROM build AS publish
RUN dotnet publish "backend.csproj" -c Release -o /app/publish

FROM base AS final
WORKDIR /app
COPY --from=publish /app/publish .
ENTRYPOINT ["dotnet", "backend.dll"]
```

#### Build and Run

```bash
# Build image
docker build -t campustrack-api .

# Run container
docker run -d -p 8080:80 -p 8081:443 \
  -e ASPNETCORE_ENVIRONMENT=Production \
  -e ConnectionStrings__DefaultConnection="<connection-string>" \
  -e Jwt__Key="<secret-key>" \
  --name campustrack-api \
  campustrack-api
```

#### Docker Compose

Create `docker-compose.yml`:

```yaml
version: '3.8'

services:
  api:
    build: .
    ports:
      - "8080:80"
      - "8081:443"
    environment:
      - ASPNETCORE_ENVIRONMENT=Production
      - ConnectionStrings__DefaultConnection=Server=db;Database=CampusTrackDB;User Id=sa;Password=YourStrong@Passw0rd
      - Jwt__Key=YOUR-SECRET-KEY
    depends_on:
      - db

  db:
    image: mcr.microsoft.com/mssql/server:2022-latest
    environment:
      - ACCEPT_EULA=Y
      - SA_PASSWORD=YourStrong@Passw0rd
    ports:
      - "1433:1433"
    volumes:
      - sqldata:/var/opt/mssql

volumes:
  sqldata:
```

Run with:
```bash
docker-compose up -d
```

---

### Option 3: IIS (Windows Server)

#### Prerequisites
- Windows Server with IIS installed
- .NET 8.0 Hosting Bundle

#### Steps

1. **Install .NET Hosting Bundle:**
   Download from: https://dotnet.microsoft.com/download/dotnet/8.0

2. **Publish Application:**
```bash
dotnet publish -c Release -o C:\inetpub\campustrack-api
```

3. **Create IIS Site:**
   - Open IIS Manager
   - Right-click "Sites" → "Add Website"
   - Site name: CampusTrack API
   - Physical path: C:\inetpub\campustrack-api
   - Binding: https, port 443
   - SSL certificate: Select or create

4. **Configure Application Pool:**
   - Set .NET CLR version to "No Managed Code"
   - Set Identity to appropriate account

5. **Set Permissions:**
   - Grant IIS_IUSRS read access to the folder

6. **Configure web.config:**
   The publish process creates this automatically.

---

### Option 4: Linux Server (Ubuntu)

#### Prerequisites
- Ubuntu 20.04 or later
- .NET 8.0 Runtime

#### Steps

1. **Install .NET Runtime:**
```bash
wget https://packages.microsoft.com/config/ubuntu/20.04/packages-microsoft-prod.deb -O packages-microsoft-prod.deb
sudo dpkg -i packages-microsoft-prod.deb
sudo apt-get update
sudo apt-get install -y aspnetcore-runtime-8.0
```

2. **Publish Application:**
```bash
dotnet publish -c Release -o /var/www/campustrack-api
```

3. **Create Service File:**
Create `/etc/systemd/system/campustrack-api.service`:

```ini
[Unit]
Description=CampusTrack API

[Service]
WorkingDirectory=/var/www/campustrack-api
ExecStart=/usr/bin/dotnet /var/www/campustrack-api/backend.dll
Restart=always
RestartSec=10
KillSignal=SIGINT
SyslogIdentifier=campustrack-api
User=www-data
Environment=ASPNETCORE_ENVIRONMENT=Production
Environment=ConnectionStrings__DefaultConnection=<your-connection-string>
Environment=Jwt__Key=<your-secret-key>

[Install]
WantedBy=multi-user.target
```

4. **Start Service:**
```bash
sudo systemctl enable campustrack-api
sudo systemctl start campustrack-api
sudo systemctl status campustrack-api
```

5. **Configure Nginx as Reverse Proxy:**

Create `/etc/nginx/sites-available/campustrack-api`:

```nginx
server {
    listen 80;
    server_name your-domain.com;
    
    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection keep-alive;
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Enable site:
```bash
sudo ln -s /etc/nginx/sites-available/campustrack-api /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

6. **Setup SSL with Let's Encrypt:**
```bash
sudo apt-get install certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

---

## Post-Deployment

### 1. Verify Deployment

Test these endpoints:

```bash
# Health check
curl https://your-domain.com/api/complaints/stats

# Login
curl -X POST https://your-domain.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@campus.edu","password":"admin123","role":"Admin"}'
```

### 2. Configure Monitoring

#### Application Insights (Azure)

Add to `Program.cs`:
```csharp
builder.Services.AddApplicationInsightsTelemetry();
```

Add to `appsettings.Production.json`:
```json
{
  "ApplicationInsights": {
    "InstrumentationKey": "your-key"
  }
}
```

#### Custom Logging

Configure Serilog or NLog for structured logging.

### 3. Setup Backup

Schedule regular database backups:

```sql
-- SQL Server backup script
BACKUP DATABASE CampusTrackDB
TO DISK = 'C:\Backups\CampusTrackDB.bak'
WITH FORMAT, INIT, COMPRESSION;
```

### 4. Configure Alerts

Set up alerts for:
- High error rates
- Slow response times
- Database connection failures
- High CPU/memory usage

---

## Monitoring & Maintenance

### Health Checks

Add health check endpoint in `Program.cs`:

```csharp
builder.Services.AddHealthChecks()
    .AddDbContextCheck<AppDbContext>();

app.MapHealthChecks("/health");
```

### Logging

Monitor these logs:
- Application logs
- IIS/Nginx logs
- Database logs
- Security logs

### Performance Monitoring

Track these metrics:
- Response times
- Request rates
- Error rates
- Database query performance
- Memory usage
- CPU usage

### Security Updates

- Regularly update NuGet packages
- Apply security patches
- Review and rotate JWT secrets
- Monitor for suspicious activity

### Backup Strategy

- Daily automated backups
- Weekly full backups
- Monthly archive backups
- Test restore procedures regularly

---

## Rollback Procedure

If deployment fails:

1. **Stop the application**
2. **Restore previous version**
3. **Rollback database if needed**
4. **Verify functionality**
5. **Investigate issues**

---

## Troubleshooting

### Application Won't Start

Check:
- .NET Runtime is installed
- Connection string is correct
- Permissions are set correctly
- Ports are not blocked

### Database Connection Errors

Verify:
- Database server is accessible
- Credentials are correct
- Firewall rules allow connection
- Connection string format

### High Memory Usage

- Check for memory leaks
- Review database query efficiency
- Implement caching
- Scale up resources

---

## Scaling Strategies

### Vertical Scaling
- Increase CPU/RAM
- Upgrade database tier

### Horizontal Scaling
- Deploy multiple instances
- Use load balancer
- Implement session management
- Use distributed cache (Redis)

### Database Scaling
- Read replicas
- Connection pooling
- Query optimization
- Indexing

---

## Security Hardening

1. **Use HTTPS only**
2. **Implement rate limiting**
3. **Enable CORS properly**
4. **Use strong JWT secrets**
5. **Implement request validation**
6. **Enable security headers**
7. **Regular security audits**
8. **Keep dependencies updated**

---

## Support & Maintenance

### Regular Tasks
- [ ] Weekly: Review logs
- [ ] Weekly: Check performance metrics
- [ ] Monthly: Update dependencies
- [ ] Monthly: Review security
- [ ] Quarterly: Load testing
- [ ] Yearly: Security audit

### Emergency Contacts
- Database Admin: [contact]
- DevOps Team: [contact]
- Security Team: [contact]

---

## Conclusion

This deployment guide covers the most common deployment scenarios. Choose the option that best fits your infrastructure and requirements.

For additional help, refer to:
- README.md
- API_DOCUMENTATION.md
- QUICKSTART.md
