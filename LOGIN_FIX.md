# Login Issue - Debugging Guide

## Issue: 401 Unauthorized on Login

### What's Happening
The backend is returning 401 Unauthorized, which means:
- ✅ CORS is working (request reaches the server)
- ❌ Credentials are invalid or empty

### Possible Causes

1. **Empty Form Fields**
   - User clicking login without entering credentials
   - Form not properly bound

2. **Wrong Credentials**
   - Incorrect email or password
   - Typo in credentials

3. **Database Issue**
   - Users not seeded properly
   - Password hash mismatch

### Debugging Steps

#### Step 1: Check Browser Console

Open DevTools (F12) → Console Tab

Look for these logs:
```
Login attempt: { email: "...", password: "***", role: "user" }
```

**If email is empty:**
- User didn't enter credentials
- Use the default values or enter manually

**If email is correct:**
- Check the error response
- Look for error status and message

#### Step 2: Test with Default Credentials

The login form has default values:
- Email: `aryan.kumar@campus.edu`
- Password: `password`

**To use defaults:**
1. Leave fields empty
2. Click "Sign In"
3. Should use default values

**Or enter manually:**
1. Type: `aryan.kumar@campus.edu`
2. Type: `password`
3. Select Role: User
4. Click "Sign In"

#### Step 3: Test Backend Directly

Open PowerShell and run:
```powershell
$body = @{
    email = "aryan.kumar@campus.edu"
    password = "password"
    role = "User"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:5173/api/auth/login" -Method Post -Body $body -ContentType "application/json"
```

**Expected Response:**
```
id         : <guid>
name       : Aryan Kumar
email      : aryan.kumar@campus.edu
role       : user
initials   : AK
department : Computer Science
rollNo     : 2021CS001
token      : <jwt-token>
```

**If this works:**
- Backend is fine
- Issue is in frontend

**If this fails:**
- Database issue
- Need to reseed

#### Step 4: Check Database

The users should be in the database with these credentials:

| Email | Password | Role |
|-------|----------|------|
| aryan.kumar@campus.edu | password | User |
| admin@campus.edu | admin123 | Admin |
| priya.nair@campus.edu | password | User |
| rohan.mehta@campus.edu | password | User |

### Quick Fixes

#### Fix 1: Reseed Database

If users are missing or passwords are wrong:

1. **Stop backend**
2. **Delete database:**
   ```sql
   USE master;
   DROP DATABASE CampusTrackDB;
   ```
3. **Restart backend** (will recreate and reseed)

#### Fix 2: Clear Browser Cache

Sometimes old data causes issues:

1. Open DevTools (F12)
2. Application tab
3. Clear Storage → Clear site data
4. Refresh page

#### Fix 3: Use Swagger to Test

1. Open: http://localhost:5173/swagger
2. Expand: POST /api/auth/login
3. Click "Try it out"
4. Enter:
   ```json
   {
     "email": "aryan.kumar@campus.edu",
     "password": "password",
     "role": "User"
   }
   ```
5. Click "Execute"
6. Should return 200 OK with token

### Updated Code

I've added better logging to help debug:

**In `auth.service.ts`:**
- Logs login attempt with email and role
- Logs response from backend
- Logs detailed error information

**In `auth.component.ts`:**
- Validates email and password are not empty
- Trims whitespace
- Shows warning if fields are empty

### How to Use

1. **Open the app:** http://localhost:53458
2. **Open DevTools:** Press F12
3. **Go to Console tab**
4. **Try to login**
5. **Check console logs:**
   - See what's being sent
   - See what error is returned
   - Debug from there

### Common Error Messages

**"Invalid email or password"**
- Wrong credentials
- Try: aryan.kumar@campus.edu / password

**"Email already exists"**
- This is for registration, not login
- Use login instead

**401 Unauthorized**
- Credentials don't match database
- Check spelling
- Try default credentials

**Network Error**
- Backend not running
- Check: http://localhost:5173/swagger

### Test Credentials (Copy-Paste)

**User:**
```
aryan.kumar@campus.edu
password
```

**Admin:**
```
admin@campus.edu
admin123
```

### Still Not Working?

1. **Check backend logs** in the terminal
2. **Verify database** has users
3. **Test with Swagger** first
4. **Check browser console** for errors
5. **Try different browser** (Chrome/Edge)

### Success Indicators

✅ Console shows: "Login attempt: { email: 'aryan.kumar@campus.edu', ... }"
✅ Console shows: "Login response: { id: '...', name: 'Aryan Kumar', ... }"
✅ Toast notification: "Welcome back!"
✅ Redirected to dashboard
✅ Complaints load

### Need More Help?

Share the console logs:
1. Open DevTools (F12)
2. Console tab
3. Copy all red errors
4. Share for debugging

---

**The login should work with the test credentials provided!**
