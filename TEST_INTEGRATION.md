# CampusTrack Integration Test Guide

## Quick Test Checklist

### ✅ Backend Health Check

Open your browser and test these URLs:

1. **API Health Check**
   ```
   http://localhost:5173/api/complaints/stats
   ```
   Should return: `401 Unauthorized` (expected - needs authentication)

2. **Swagger UI**
   ```
   http://localhost:5173/swagger
   ```
   Should show: Interactive API documentation

### ✅ Frontend Health Check

1. **Home Page**
   ```
   http://localhost:4200
   ```
   Should redirect to: `/auth` (login page)

2. **Check Console**
   - Open browser DevTools (F12)
   - Check Console tab
   - Should see: No errors (or only warnings)

---

## 🧪 Full Integration Test

### Test 1: User Login Flow

1. **Navigate to:** http://localhost:4200
2. **Enter credentials:**
   - Email: `aryan.kumar@campus.edu`
   - Password: `password`
   - Role: `User`
3. **Click:** Sign In
4. **Expected Result:**
   - ✅ Toast notification: "Welcome back!"
   - ✅ Redirected to `/dashboard`
   - ✅ See list of complaints
   - ✅ See statistics (Total, Open, In Progress, Resolved)

**What's Happening Behind the Scenes:**
```
Frontend → POST http://localhost:5173/api/auth/login
Backend → Validates credentials
Backend → Generates JWT token
Backend → Returns user data + token
Frontend → Stores token in localStorage
Frontend → Redirects to dashboard
Frontend → GET http://localhost:5173/api/complaints (with token)
Backend → Returns complaints from database
Frontend → Displays complaints
```

---

### Test 2: View Complaint Details

1. **From dashboard:** Click on any complaint
2. **Expected Result:**
   - ✅ Redirected to `/complaint/{id}`
   - ✅ See full complaint details
   - ✅ See all comments
   - ✅ See comment form

**API Call:**
```
GET http://localhost:5173/api/complaints/{id}
Authorization: Bearer <token>
```

---

### Test 3: Add Comment

1. **On complaint detail page:** Type a comment
2. **Click:** Post Comment
3. **Expected Result:**
   - ✅ Toast notification: "Comment posted!"
   - ✅ Comment appears in the list
   - ✅ Comment saved to database

**API Call:**
```
POST http://localhost:5173/api/complaints/{id}/comments
Authorization: Bearer <token>
Body: { text, author, role, initials }
```

---

### Test 4: Create New Complaint

1. **From dashboard:** Click "New Complaint" button
2. **Fill in form:**
   - Category: Select any
   - Priority: Select any
   - Title: "Test Complaint"
   - Description: "This is a test"
   - Location: "Test Location"
3. **Click:** Submit
4. **Expected Result:**
   - ✅ Toast notification: "Complaint submitted successfully!"
   - ✅ Redirected to dashboard
   - ✅ New complaint appears in list

**API Call:**
```
POST http://localhost:5173/api/complaints
Authorization: Bearer <token>
Body: { title, description, category, priority, location }
```

---

### Test 5: Filter Complaints

1. **On dashboard:** Use filter dropdowns
2. **Try:**
   - Status: Open
   - Priority: High
   - Search: "wifi"
3. **Expected Result:**
   - ✅ List updates immediately
   - ✅ Only matching complaints shown
   - ✅ Statistics update

**Note:** Filtering happens on frontend (no API call)

---

### Test 6: Admin Login Flow

1. **Logout:** Click logout button
2. **Login as admin:**
   - Email: `admin@campus.edu`
   - Password: `admin123`
   - Role: `Admin`
3. **Expected Result:**
   - ✅ Redirected to `/admin` (admin dashboard)
   - ✅ See all complaints
   - ✅ See admin controls

---

### Test 7: Update Complaint Status (Admin Only)

1. **From admin dashboard:** Click on a complaint
2. **Change status:** Select "In Progress" or "Resolved"
3. **Click:** Save Changes
4. **Expected Result:**
   - ✅ Toast notification: "Changes saved successfully!"
   - ✅ System comment added
   - ✅ Status updated in database

**API Call:**
```
PUT http://localhost:5173/api/complaints/{id}/status
Authorization: Bearer <token>
Body: { status, adminName }
```

---

### Test 8: Assign Complaint (Admin Only)

1. **On complaint detail page:** Enter assignee name
2. **Click:** Save Changes
3. **Expected Result:**
   - ✅ Complaint assigned
   - ✅ Assignee name displayed

**API Call:**
```
PUT http://localhost:5173/api/complaints/{id}/assign
Authorization: Bearer <token>
Body: { assignedTo }
```

---

### Test 9: User Registration

1. **Logout and go to login page**
2. **Click:** Register tab
3. **Fill in form:**
   - First Name: "Test"
   - Last Name: "User"
   - Email: "test.user@campus.edu"
   - Password: "password123"
   - Roll No: "2024CS999"
   - Department: "Computer Science"
   - Role: User
4. **Click:** Create Account
5. **Expected Result:**
   - ✅ Toast notification: "Account created!"
   - ✅ Switched to login tab
   - ✅ Can login with new credentials

**API Call:**
```
POST http://localhost:5173/api/auth/register
Body: { firstName, lastName, email, password, rollNo, department, role }
```

---

### Test 10: Session Persistence

1. **Login as user**
2. **Refresh the page (F5)**
3. **Expected Result:**
   - ✅ Still logged in
   - ✅ Dashboard still shows
   - ✅ Token still valid

**What's Happening:**
- Token loaded from localStorage
- User data loaded from localStorage
- No need to login again

---

## 🔍 Debugging Tips

### Check Browser Console

**Open DevTools (F12) → Console Tab**

Look for:
- ❌ Red errors (fix these)
- ⚠️ Yellow warnings (usually okay)
- 🔵 Blue info messages (normal)

### Check Network Tab

**Open DevTools (F12) → Network Tab**

For each API call, check:
- **Status Code:**
  - 200 = Success
  - 201 = Created
  - 204 = No Content (success)
  - 401 = Unauthorized (check token)
  - 404 = Not Found
  - 500 = Server Error

- **Request Headers:**
  - Should include: `Authorization: Bearer <token>`

- **Response:**
  - Should return expected data

### Common Issues

#### Issue: "401 Unauthorized"
**Cause:** Token missing or invalid
**Solution:**
1. Logout and login again
2. Clear localStorage
3. Check token in DevTools → Application → Local Storage

#### Issue: "CORS Error"
**Cause:** Backend CORS not configured
**Solution:**
1. Check backend is running
2. Verify CORS policy in Program.cs
3. Restart backend

#### Issue: "Network Error"
**Cause:** Backend not running
**Solution:**
1. Check backend process
2. Navigate to: http://localhost:5173/swagger
3. If not loading, restart backend

#### Issue: Complaints Not Loading
**Cause:** Database empty or connection issue
**Solution:**
1. Check backend logs
2. Verify database connection
3. Check if data was seeded

---

## 📊 Expected API Responses

### Login Response
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "name": "Aryan Kumar",
  "email": "aryan.kumar@campus.edu",
  "role": "user",
  "initials": "AK",
  "department": "Computer Science",
  "rollNo": "2021CS001",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### Get Complaints Response
```json
[
  {
    "id": "CMP-2024-047",
    "title": "Wi-Fi not working in Block C dormitory",
    "description": "Internet connectivity issue...",
    "category": "IT Infrastructure",
    "priority": "high",
    "status": "in-progress",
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

### Stats Response
```json
{
  "total": 5,
  "open": 2,
  "inProgress": 2,
  "resolved": 1
}
```

---

## ✅ Success Criteria

All tests should pass with:
- ✅ No console errors
- ✅ All API calls return 200/201/204
- ✅ Data displays correctly
- ✅ Toast notifications appear
- ✅ Navigation works smoothly
- ✅ Session persists on refresh

---

## 🎯 Performance Benchmarks

### Expected Response Times
- Login: < 500ms
- Get Complaints: < 300ms
- Create Complaint: < 400ms
- Add Comment: < 300ms
- Update Status: < 300ms

### Page Load Times
- Initial Load: < 10s
- Route Navigation: < 500ms
- Data Refresh: < 300ms

---

## 📝 Test Results Template

Use this to track your testing:

```
[ ] Test 1: User Login Flow - PASS/FAIL
[ ] Test 2: View Complaint Details - PASS/FAIL
[ ] Test 3: Add Comment - PASS/FAIL
[ ] Test 4: Create New Complaint - PASS/FAIL
[ ] Test 5: Filter Complaints - PASS/FAIL
[ ] Test 6: Admin Login Flow - PASS/FAIL
[ ] Test 7: Update Complaint Status - PASS/FAIL
[ ] Test 8: Assign Complaint - PASS/FAIL
[ ] Test 9: User Registration - PASS/FAIL
[ ] Test 10: Session Persistence - PASS/FAIL

Overall Status: ___________
Notes: ___________________
```

---

## 🚀 Ready to Test!

Start with Test 1 and work your way through. Each test builds on the previous one.

Good luck! 🎉
