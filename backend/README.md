# CampusTrack Backend API

A comprehensive ASP.NET Core Web API for the CampusTrack complaint management system.

## Features

- **Authentication & Authorization**
  - JWT-based authentication
  - Role-based access control (User/Admin)
  - Secure password hashing with BCrypt

- **Complaint Management**
  - Create, read, update complaints
  - Status tracking (Open, In Progress, Resolved)
  - Priority levels (Low, Medium, High)
  - Categories (IT Infrastructure, Facilities, Academic, Hostel, Security, Other)
  - Comment system
  - Assignment to staff members
  - Advanced filtering and search

- **User Management**
  - User registration and login
  - Profile management
  - Department and roll number tracking

## Tech Stack

- ASP.NET Core 8.0
- Entity Framework Core 8.0
- SQL Server
- JWT Authentication
- BCrypt for password hashing
- Swagger/OpenAPI documentation

## Project Structure

```
backend/
├── Controllers/
│   ├── AuthController.cs          # Authentication endpoints
│   └── ComplaintsController.cs    # Complaint management endpoints
├── Models/
│   ├── User.cs                    # User entity
│   ├── Complaint.cs               # Complaint entity
│   └── Comment.cs                 # Comment entity
├── Services/
│   ├── IAuthService.cs            # Auth service interface
│   ├── AuthService.cs             # Auth service implementation
│   ├── IComplaintService.cs       # Complaint service interface
│   └── ComplaintService.cs        # Complaint service implementation
├── DTOs/
│   ├── AuthDTOs.cs                # Authentication DTOs
│   └── ComplaintDTOs.cs           # Complaint DTOs
├── Data/
│   ├── AppDbContext.cs            # Database context
│   └── DbSeeder.cs                # Database seeder
└── Program.cs                     # Application entry point
```

## Setup Instructions

### Prerequisites

- .NET 8.0 SDK
- SQL Server (LocalDB or full instance)
- Visual Studio 2022 or VS Code

### Installation

1. **Navigate to the project directory:**
   ```bash
   cd backend/backend/backend
   ```

2. **Restore NuGet packages:**
   ```bash
   dotnet restore
   ```

3. **Update connection string (if needed):**
   Edit `appsettings.json` and update the connection string:
   ```json
   "ConnectionStrings": {
     "DefaultConnection": "Server=RAJASHREE\\MSSQLSERVER01;Database=CampusTrackDB;Trusted_Connection=true;MultipleActiveResultSets=true"
   }
   ```
   
   **Current Configuration:** The project is already configured for SQL Server instance `RAJASHREE\MSSQLSERVER01`

4. **Run the application:**
   ```bash
   dotnet run
   ```

   The API will be available at:
   - HTTP: `http://localhost:5000`
   - HTTPS: `https://localhost:5001`
   - Swagger UI: `https://localhost:5001/swagger`

### Database Setup

The application automatically creates and seeds the database on first run with:
- 4 sample users (including admin)
- 5 sample complaints
- Sample comments

**Default Credentials:**
- **User:** aryan.kumar@campus.edu / password
- **Admin:** admin@campus.edu / admin123

## API Endpoints

### Authentication

#### POST /api/auth/login
Login with email and password.

**Request:**
```json
{
  "email": "aryan.kumar@campus.edu",
  "password": "password",
  "role": "User"
}
```

**Response:**
```json
{
  "id": "user-id",
  "name": "Aryan Kumar",
  "email": "aryan.kumar@campus.edu",
  "role": "User",
  "initials": "AK",
  "department": "Computer Science",
  "rollNo": "2021CS001",
  "token": "jwt-token-here"
}
```

#### POST /api/auth/register
Register a new user.

**Request:**
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john.doe@campus.edu",
  "password": "password123",
  "rollNo": "2021CS002",
  "department": "Computer Science",
  "role": "User"
}
```

### Complaints

All complaint endpoints require authentication. Include JWT token in Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

#### GET /api/complaints
Get all complaints.

**Response:**
```json
[
  {
    "id": "CMP-2024-047",
    "title": "Wi-Fi not working in Block C dormitory",
    "description": "Internet connectivity issue...",
    "category": "ITInfrastructure",
    "priority": "High",
    "status": "InProgress",
    "location": "Block C — 3rd Floor",
    "raisedBy": "Aryan Kumar",
    "raisedByInitials": "AK",
    "assignedTo": "John D. (IT)",
    "createdAt": "2024-02-18T00:00:00Z",
    "updatedAt": "2024-02-19T00:00:00Z",
    "attachments": 2,
    "comments": [...]
  }
]
```

#### GET /api/complaints/{id}
Get complaint by ID.

#### POST /api/complaints
Create a new complaint.

**Request:**
```json
{
  "title": "Broken projector",
  "description": "Projector in LH-4 not working",
  "category": "ITInfrastructure",
  "priority": "High",
  "location": "Lecture Hall 4"
}
```

#### PUT /api/complaints/{id}/status
Update complaint status (Admin only).

**Request:**
```json
{
  "status": "InProgress",
  "adminName": "Admin User"
}
```

#### POST /api/complaints/{id}/comments
Add a comment to a complaint.

**Request:**
```json
{
  "text": "Working on this issue",
  "author": "Admin User",
  "role": "Admin",
  "initials": "AU"
}
```

#### PUT /api/complaints/{id}/assign
Assign complaint to staff (Admin only).

**Request:**
```json
{
  "assignedTo": "John D. (IT)"
}
```

#### GET /api/complaints/stats
Get complaint statistics.

**Response:**
```json
{
  "total": 5,
  "open": 2,
  "inProgress": 2,
  "resolved": 1
}
```

#### GET /api/complaints/filter
Filter complaints by status, priority, and search term.

**Query Parameters:**
- `status`: open | in-progress | resolved | all
- `priority`: low | medium | high | all
- `search`: search term

**Example:**
```
GET /api/complaints/filter?status=open&priority=high&search=wifi
```

## Models

### User
```csharp
public class User
{
    public string Id { get; set; }
    public string Name { get; set; }
    public string Email { get; set; }
    public string PasswordHash { get; set; }
    public UserRole Role { get; set; }  // User, Admin
    public string Initials { get; set; }
    public string? Department { get; set; }
    public string? RollNo { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}
```

### Complaint
```csharp
public class Complaint
{
    public string Id { get; set; }
    public string Title { get; set; }
    public string Description { get; set; }
    public ComplaintCategory Category { get; set; }
    public ComplaintPriority Priority { get; set; }
    public ComplaintStatus Status { get; set; }
    public string? Location { get; set; }
    public string RaisedBy { get; set; }
    public string RaisedByInitials { get; set; }
    public string? AssignedTo { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
    public int? Attachments { get; set; }
    public List<Comment> Comments { get; set; }
}
```

### Comment
```csharp
public class Comment
{
    public string Id { get; set; }
    public string Author { get; set; }
    public CommentRole Role { get; set; }  // User, Admin, System
    public string Text { get; set; }
    public DateTime Timestamp { get; set; }
    public string Initials { get; set; }
    public string ComplaintId { get; set; }
}
```

## Enums

```csharp
public enum UserRole { User, Admin }
public enum ComplaintStatus { Open, InProgress, Resolved }
public enum ComplaintPriority { Low, Medium, High }
public enum ComplaintCategory { ITInfrastructure, Facilities, Academic, Hostel, Security, Other }
public enum CommentRole { User, Admin, System }
```

## CORS Configuration

The API is configured to accept requests from:
- `http://localhost:4200` (Angular development server)

To add more origins, update the CORS policy in `Program.cs`.

## Security

- Passwords are hashed using BCrypt
- JWT tokens expire after 7 days
- Role-based authorization for admin endpoints
- HTTPS enforced in production

## Development

### Running in Development Mode
```bash
dotnet run --environment Development
```

### Building for Production
```bash
dotnet publish -c Release -o ./publish
```

### Running Tests
```bash
dotnet test
```

## Troubleshooting

### Database Connection Issues
- Ensure SQL Server is running
- Verify connection string in `appsettings.json`
- Check if LocalDB is installed: `sqllocaldb info`

### CORS Errors
- Verify Angular app is running on `http://localhost:4200`
- Check CORS policy in `Program.cs`

### JWT Token Issues
- Ensure token is included in Authorization header
- Check token expiration
- Verify JWT configuration in `appsettings.json`

## License

MIT License
