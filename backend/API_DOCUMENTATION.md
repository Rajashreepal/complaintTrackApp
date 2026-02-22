# CampusTrack API - Complete Documentation

## Table of Contents
1. [Overview](#overview)
2. [Authentication](#authentication)
3. [API Endpoints](#api-endpoints)
4. [Request/Response Examples](#requestresponse-examples)
5. [Error Handling](#error-handling)
6. [Status Codes](#status-codes)
7. [Data Models](#data-models)

## Overview

Base URL: `https://localhost:5001/api`

All endpoints except authentication require a valid JWT token in the Authorization header.

### Authentication Header Format
```
Authorization: Bearer <your-jwt-token>
```

## Authentication

### POST /api/auth/login
Authenticate a user and receive a JWT token.

**Request Body:**
```json
{
  "email": "string",
  "password": "string",
  "role": "User" | "Admin"
}
```

**Success Response (200 OK):**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "name": "Aryan Kumar",
  "email": "aryan.kumar@campus.edu",
  "role": "User",
  "initials": "AK",
  "department": "Computer Science",
  "rollNo": "2021CS001",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Error Response (401 Unauthorized):**
```json
{
  "message": "Invalid email or password"
}
```

---

### POST /api/auth/register
Register a new user account.

**Request Body:**
```json
{
  "firstName": "string",
  "lastName": "string",
  "email": "string",
  "password": "string",
  "rollNo": "string" | null,
  "department": "string" | null,
  "role": "User" | "Admin"
}
```

**Success Response (200 OK):**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "name": "John Doe",
  "email": "john.doe@campus.edu",
  "role": "User",
  "initials": "JD",
  "department": "Computer Science",
  "rollNo": "2021CS002",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Error Response (400 Bad Request):**
```json
{
  "message": "Email already exists"
}
```

---

## Complaints API

### GET /api/complaints
Retrieve all complaints.

**Headers:**
```
Authorization: Bearer <token>
```

**Success Response (200 OK):**
```json
[
  {
    "id": "CMP-2024-047",
    "title": "Wi-Fi not working in Block C dormitory — 3rd floor",
    "description": "Internet connectivity in Block C...",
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
    "comments": [
      {
        "id": "c1",
        "author": "System",
        "role": "System",
        "text": "Status changed from Open → In Progress",
        "timestamp": "2024-02-19T09:14:00Z",
        "initials": "SY",
        "complaintId": "CMP-2024-047"
      }
    ]
  }
]
```

---

### GET /api/complaints/{id}
Retrieve a specific complaint by ID.

**Parameters:**
- `id` (path): Complaint ID (e.g., "CMP-2024-047")

**Headers:**
```
Authorization: Bearer <token>
```

**Success Response (200 OK):**
```json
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
```

**Error Response (404 Not Found):**
```json
{
  "message": "Complaint not found"
}
```

---

### POST /api/complaints
Create a new complaint.

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "title": "string",
  "description": "string",
  "category": "ITInfrastructure" | "Facilities" | "Academic" | "Hostel" | "Security" | "Other",
  "priority": "Low" | "Medium" | "High",
  "location": "string" | null
}
```

**Success Response (201 Created):**
```json
{
  "id": "CMP-2024-052",
  "title": "Broken projector in Lecture Hall 5",
  "description": "The projector is not turning on...",
  "category": "ITInfrastructure",
  "priority": "High",
  "status": "Open",
  "location": "Lecture Hall 5",
  "raisedBy": "Aryan Kumar",
  "raisedByInitials": "AK",
  "assignedTo": null,
  "createdAt": "2024-02-21T10:30:00Z",
  "updatedAt": "2024-02-21T10:30:00Z",
  "attachments": null,
  "comments": []
}
```

---

### PUT /api/complaints/{id}/status
Update complaint status (Admin only).

**Parameters:**
- `id` (path): Complaint ID

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "status": "Open" | "InProgress" | "Resolved",
  "adminName": "string"
}
```

**Success Response (204 No Content)**

**Error Responses:**
- `401 Unauthorized`: Not authenticated
- `403 Forbidden`: Not an admin
- `404 Not Found`: Complaint not found

---

### POST /api/complaints/{id}/comments
Add a comment to a complaint.

**Parameters:**
- `id` (path): Complaint ID

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "text": "string",
  "author": "string",
  "role": "User" | "Admin" | "System",
  "initials": "string"
}
```

**Success Response (204 No Content)**

**Error Response (404 Not Found):**
```json
{
  "message": "Complaint not found"
}
```

---

### PUT /api/complaints/{id}/assign
Assign complaint to a staff member (Admin only).

**Parameters:**
- `id` (path): Complaint ID

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "assignedTo": "string"
}
```

**Success Response (204 No Content)**

**Error Responses:**
- `401 Unauthorized`: Not authenticated
- `403 Forbidden`: Not an admin
- `404 Not Found`: Complaint not found

---

### GET /api/complaints/stats
Get complaint statistics.

**Headers:**
```
Authorization: Bearer <token>
```

**Success Response (200 OK):**
```json
{
  "total": 5,
  "open": 2,
  "inProgress": 2,
  "resolved": 1
}
```

---

### GET /api/complaints/filter
Filter complaints by status, priority, and search term.

**Query Parameters:**
- `status` (optional): "open" | "inprogress" | "resolved" | "all"
- `priority` (optional): "low" | "medium" | "high" | "all"
- `search` (optional): Search term (searches in title, ID, and category)

**Headers:**
```
Authorization: Bearer <token>
```

**Example Request:**
```
GET /api/complaints/filter?status=open&priority=high&search=wifi
```

**Success Response (200 OK):**
```json
[
  {
    "id": "CMP-2024-047",
    "title": "Wi-Fi not working in Block C dormitory",
    "description": "Internet connectivity issue...",
    "category": "ITInfrastructure",
    "priority": "High",
    "status": "Open",
    ...
  }
]
```

---

## Error Handling

### Standard Error Response Format
```json
{
  "message": "Error description",
  "errors": {
    "field": ["Error message"]
  }
}
```

### Common Error Scenarios

#### 400 Bad Request
Invalid request data or validation errors.
```json
{
  "message": "Validation failed",
  "errors": {
    "email": ["Email is required"],
    "password": ["Password must be at least 6 characters"]
  }
}
```

#### 401 Unauthorized
Missing or invalid authentication token.
```json
{
  "message": "Unauthorized"
}
```

#### 403 Forbidden
Insufficient permissions (e.g., non-admin trying to access admin endpoint).
```json
{
  "message": "Forbidden"
}
```

#### 404 Not Found
Resource not found.
```json
{
  "message": "Complaint not found"
}
```

#### 500 Internal Server Error
Server error.
```json
{
  "message": "An error occurred while processing your request"
}
```

---

## Status Codes

| Code | Description |
|------|-------------|
| 200 | OK - Request successful |
| 201 | Created - Resource created successfully |
| 204 | No Content - Request successful, no content to return |
| 400 | Bad Request - Invalid request data |
| 401 | Unauthorized - Authentication required |
| 403 | Forbidden - Insufficient permissions |
| 404 | Not Found - Resource not found |
| 500 | Internal Server Error - Server error |

---

## Data Models

### User
```typescript
{
  id: string;
  name: string;
  email: string;
  role: "User" | "Admin";
  initials: string;
  department?: string;
  rollNo?: string;
  createdAt: Date;
  updatedAt: Date;
}
```

### Complaint
```typescript
{
  id: string;
  title: string;
  description: string;
  category: "ITInfrastructure" | "Facilities" | "Academic" | "Hostel" | "Security" | "Other";
  priority: "Low" | "Medium" | "High";
  status: "Open" | "InProgress" | "Resolved";
  location?: string;
  raisedBy: string;
  raisedByInitials: string;
  assignedTo?: string;
  createdAt: Date;
  updatedAt: Date;
  attachments?: number;
  comments: Comment[];
}
```

### Comment
```typescript
{
  id: string;
  author: string;
  role: "User" | "Admin" | "System";
  text: string;
  timestamp: Date;
  initials: string;
  complaintId: string;
}
```

---

## Rate Limiting

Currently, there are no rate limits implemented. For production, consider implementing rate limiting to prevent abuse.

---

## Pagination

Currently, all endpoints return complete datasets. For production with large datasets, implement pagination:

**Suggested Query Parameters:**
- `page`: Page number (default: 1)
- `pageSize`: Items per page (default: 20)

---

## Versioning

Current API version: v1

The API uses URL versioning. Future versions will be accessible at:
- v2: `/api/v2/...`
- v3: `/api/v3/...`

---

## CORS Configuration

The API is configured to accept requests from:
- `http://localhost:4200` (Angular development server)

To add more origins, update the CORS policy in `Program.cs`.

---

## Security Best Practices

1. **Always use HTTPS** in production
2. **Store JWT tokens securely** (HttpOnly cookies or secure storage)
3. **Implement token refresh** mechanism
4. **Use strong passwords** (minimum 8 characters, mixed case, numbers, symbols)
5. **Validate all inputs** on both client and server
6. **Implement rate limiting** to prevent brute force attacks
7. **Log security events** (failed logins, unauthorized access attempts)
8. **Keep dependencies updated** regularly

---

## Testing

### Using Swagger UI
1. Navigate to `https://localhost:5001/swagger`
2. Authenticate using the "Authorize" button
3. Test endpoints interactively

### Using Postman
1. Import `CampusTrack.postman_collection.json`
2. Run requests from the collection
3. Token is automatically saved after login

### Using cURL
```bash
# Login
TOKEN=$(curl -s -X POST https://localhost:5001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"aryan.kumar@campus.edu","password":"password","role":"User"}' \
  | jq -r '.token')

# Get complaints
curl -X GET https://localhost:5001/api/complaints \
  -H "Authorization: Bearer $TOKEN"
```

---

## Support

For issues or questions:
1. Check the logs in the console
2. Review the error response
3. Consult the README.md
4. Check the QUICKSTART.md guide

---

## Changelog

### Version 1.0.0 (2024-02-21)
- Initial release
- Authentication endpoints
- Complaint management
- Comment system
- Filtering and search
- Statistics endpoint
