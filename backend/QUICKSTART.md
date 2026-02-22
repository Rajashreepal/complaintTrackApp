# CampusTrack Backend - Quick Start Guide

Get the backend API up and running in 5 minutes!

## Prerequisites Check

Before starting, ensure you have:
- ✅ .NET 8.0 SDK installed ([Download](https://dotnet.microsoft.com/download/dotnet/8.0))
- ✅ SQL Server or LocalDB installed
- ✅ A code editor (Visual Studio 2022, VS Code, or Rider)

### Verify .NET Installation
```bash
dotnet --version
# Should output: 8.0.x or higher
```

### Verify SQL Server LocalDB
```bash
sqllocaldb info
# Should list available instances
```

**Note:** This project is configured to use SQL Server instance: `RAJASHREE\MSSQLSERVER01`

## Quick Setup (3 Steps)

### Step 1: Navigate to Project Directory
```bash
cd backend/backend/backend
```

### Step 2: Restore Dependencies
```bash
dotnet restore
```

This will download all required NuGet packages:
- Entity Framework Core
- JWT Authentication
- BCrypt for password hashing
- Swagger/OpenAPI

### Step 3: Run the Application
```bash
dotnet run
```

The API will:
1. Start on ports 5000 (HTTP) and 5001 (HTTPS)
2. Automatically create the database
3. Seed sample data (users and complaints)
4. Open Swagger UI for testing

## Access Points

Once running, you can access:

- **Swagger UI**: https://localhost:5001/swagger
- **API Base URL**: https://localhost:5001/api
- **Health Check**: https://localhost:5001/api/complaints/stats

## Test the API

### Option 1: Using Swagger UI (Easiest)

1. Open https://localhost:5001/swagger in your browser
2. Click on **POST /api/auth/login**
3. Click "Try it out"
4. Use these credentials:
   ```json
   {
     "email": "aryan.kumar@campus.edu",
     "password": "password",
     "role": "User"
   }
   ```
5. Click "Execute"
6. Copy the `token` from the response
7. Click the "Authorize" button at the top
8. Enter: `Bearer <your-token>`
9. Now you can test all endpoints!

### Option 2: Using Postman

1. Import the collection: `backend/CampusTrack.postman_collection.json`
2. Run "Login - User" request
3. Token will be automatically saved
4. Test other endpoints

### Option 3: Using cURL

```bash
# Login
curl -X POST https://localhost:5001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "aryan.kumar@campus.edu",
    "password": "password",
    "role": "User"
  }'

# Get all complaints (replace <TOKEN> with your JWT token)
curl -X GET https://localhost:5001/api/complaints \
  -H "Authorization: Bearer <TOKEN>"
```

## Default Test Accounts

The database is seeded with these accounts:

### Regular Users
| Email | Password | Role | Department |
|-------|----------|------|------------|
| aryan.kumar@campus.edu | password | User | Computer Science |
| priya.nair@campus.edu | password | User | Electronics |
| rohan.mehta@campus.edu | password | User | Mechanical |

### Admin Account
| Email | Password | Role |
|-------|----------|------|
| admin@campus.edu | admin123 | Admin |

## Sample Data

The database includes 5 pre-loaded complaints:
- 2 Open complaints
- 2 In Progress complaints
- 1 Resolved complaint

Categories include:
- IT Infrastructure (Wi-Fi, projectors)
- Facilities (water dispensers)
- Academic (grade issues)
- Hostel (elevator problems)

## Common Commands

### Run in Development Mode
```bash
dotnet run --environment Development
```

### Watch Mode (Auto-restart on changes)
```bash
dotnet watch run
```

### Build the Project
```bash
dotnet build
```

### Clean Build Artifacts
```bash
dotnet clean
```

### Restore Packages
```bash
dotnet restore
```

## Troubleshooting

### Issue: "Unable to connect to database"
**Solution**: 
- Check if SQL Server is running
- Verify connection string in `appsettings.json`
- Try: `sqllocaldb start mssqllocaldb`

### Issue: "Port already in use"
**Solution**: 
- Change ports in `Properties/launchSettings.json`
- Or kill the process using the port:
  ```bash
  # Windows
  netstat -ano | findstr :5001
  taskkill /PID <process_id> /F
  ```

### Issue: "Certificate error" in browser
**Solution**: 
- Trust the development certificate:
  ```bash
  dotnet dev-certs https --trust
  ```

### Issue: "Package restore failed"
**Solution**: 
- Clear NuGet cache:
  ```bash
  dotnet nuget locals all --clear
  dotnet restore
  ```

### Issue: Database already exists with old schema
**Solution**: 
- Delete the database and restart:
  ```bash
  # The app will recreate it automatically
  sqllocaldb stop mssqllocaldb
  sqllocaldb delete mssqllocaldb
  sqllocaldb create mssqllocaldb
  sqllocaldb start mssqllocaldb
  ```

## Next Steps

1. ✅ API is running
2. 📱 Connect your Angular frontend
3. 🧪 Test all endpoints
4. 🔧 Customize for your needs

## Frontend Integration

Update your Angular service to point to:
```typescript
private apiUrl = 'https://localhost:5001/api';
```

Enable CORS for your frontend URL in `Program.cs`:
```csharp
policy.WithOrigins("http://localhost:4200")
```

## Production Deployment

For production deployment:

1. Update `appsettings.Production.json` with production database
2. Change JWT secret key
3. Configure proper CORS origins
4. Enable HTTPS
5. Build for release:
   ```bash
   dotnet publish -c Release -o ./publish
   ```

## Need Help?

- 📖 Full documentation: `backend/README.md`
- 🐛 Check logs in the console output
- 🔍 Use Swagger UI to explore all endpoints
- 📮 Test with Postman collection

## API Endpoints Summary

### Authentication
- `POST /api/auth/login` - Login
- `POST /api/auth/register` - Register

### Complaints (Requires Auth)
- `GET /api/complaints` - Get all
- `GET /api/complaints/{id}` - Get by ID
- `POST /api/complaints` - Create new
- `PUT /api/complaints/{id}/status` - Update status (Admin)
- `POST /api/complaints/{id}/comments` - Add comment
- `PUT /api/complaints/{id}/assign` - Assign (Admin)
- `GET /api/complaints/stats` - Get statistics
- `GET /api/complaints/filter` - Filter complaints

Happy coding! 🚀
