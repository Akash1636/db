# Frontend-Backend Integration Guide

## What Was Changed

The frontend now connects to the SQLite database through the Flask API instead of using localStorage.

### New Files Created:
1. **api-client.js** - Handles all API requests to the backend
2. **dashboard-api.js** - Dashboard-specific API integration

### Modified Files:
1. **index.html** - Added api-client.js script
2. **dashboard.html** - Added api-client.js and dashboard-api.js scripts
3. **script.js** - Updated login/register to use backend API

## How to Use

### 1. Start the Backend API
```bash
python api.py
```
The API will run on http://localhost:5001

### 2. Initialize Database (First Time Only)
```bash
python setup_db.py
```
This creates:
- Default admin account (username: admin, password: admin123)
- Database tables for users, courses, enrollments, audit_logs

### 3. Open Frontend
Open `index.html` in your browser or use:
```bash
python -m http.server 8000
```
Then visit: http://localhost:8000

## Features Now Using Database

### Authentication
- Admin login via `/api/login`
- Student login via `/api/login`
- Student registration via `/api/register`
- JWT token authentication

### Courses
- View all courses via `/api/courses`
- Create course via `/api/courses` (POST)
- Update course via `/api/courses/{id}` (PUT)
- Delete course via `/api/courses/{id}` (DELETE)

### Enrollments
- Enroll in course via `/api/enroll`
- View student enrollments via `/api/enrollments/{username}`

### Database Tables
- **users** - Student/admin accounts with bcrypt passwords
- **courses** - Course catalog
- **enrollments** - Student course enrollments
- **audit_logs** - Security audit trail

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| /api/login | POST | User login |
| /api/register | POST | Create student account |
| /api/courses | GET | Get all courses |
| /api/courses | POST | Create course (admin) |
| /api/courses/{id} | PUT | Update course (admin) |
| /api/courses/{id} | DELETE | Delete course (admin) |
| /api/enroll | POST | Enroll in course |
| /api/enrollments/{username} | GET | Get student enrollments |
| /api/stats | GET | System statistics |
| /api/user/profile | GET | User profile |

## Testing

1. Login as admin: username=admin, password=admin123
2. Create courses through the dashboard
3. Create student accounts
4. Login as student and enroll in courses
5. View enrollments in student dashboard

## Troubleshooting

**CORS errors**: Make sure Flask-CORS is installed and api.py is running

**Connection refused**: Ensure api.py is running on port 5001

**Token invalid**: Clear browser localStorage and login again
