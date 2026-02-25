# Job Posting Test Guide

## Issues Fixed

### 1. **Backend Issues**
- ✅ Added missing `/api/recruiter/stats` endpoint
- ✅ Added `getStats()` method in RecruiterService
- ✅ Fixed missing Map import in RecruiterService
- ✅ Proper validation error handling in GlobalExceptionHandler

### 2. **Frontend Issues**
- ✅ Fixed typo in api.js (was showing in context)
- ✅ Added form validation with error messages
- ✅ Added minimum date constraint for deadline (must be future date)
- ✅ Improved error handling in API interceptor
- ✅ Better validation error display from backend
- ✅ Success message on job creation

## Test Methods

### Method 1: Using HTTP Test File
1. Start backend: `cd backend && java -jar target/campus-placement-system-1.0.0.jar`
2. Open `backend/test-job-posting.http` in VS Code with REST Client extension
3. Execute requests one by one

### Method 2: Using Node.js Test Script
1. Start backend: `cd backend && java -jar target/campus-placement-system-1.0.0.jar`
2. Run test: `cd backend && node test-job-posting.js`

### Method 3: Using Frontend UI
1. Start backend: `cd backend && java -jar target/campus-placement-system-1.0.0.jar`
2. Start frontend: `cd frontend && npm start`
3. Login as recruiter
4. Navigate to Jobs tab
5. Click "Post New Job"
6. Fill the form with valid data

## Sample Job Data

```json
{
  "title": "Full Stack Developer",
  "description": "We are seeking a talented Full Stack Developer to join our dynamic team.",
  "companyName": "TechCorp Solutions",
  "location": "Mumbai, India",
  "salary": "10.5",
  "cgpaRequired": "7.0",
  "applicationDeadline": "2025-03-30",
  "jobType": "FULL_TIME",
  "experienceLevel": "ENTRY_LEVEL",
  "skills": "JavaScript, React, Node.js, MongoDB",
  "openings": 4
}
```

## Validation Rules

### Frontend Validation
- Title: 3-100 characters
- Description: 10-2000 characters
- Company Name: Required
- Location: Required
- Salary: Must be positive number
- CGPA: 0.0 - 10.0
- Openings: Minimum 1
- Skills: Required
- Deadline: Must be future date

### Backend Validation
- All fields validated with Jakarta Bean Validation
- @NotBlank for required strings
- @NotNull for required fields
- @Positive for salary
- @DecimalMin/@DecimalMax for CGPA
- @Future for deadline
- @Size for string lengths

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/recruiter/job | Create new job |
| GET | /api/recruiter/jobs | Get all recruiter jobs |
| GET | /api/recruiter/stats | Get recruiter statistics |
| GET | /api/recruiter/applicants/{jobId} | Get job applicants |
| PUT | /api/recruiter/application/{id} | Update application status |

## Expected Response

### Success Response
```json
{
  "success": true,
  "message": "Job created successfully",
  "data": {
    "id": 1,
    "title": "Full Stack Developer",
    "companyName": "TechCorp Solutions",
    ...
  },
  "timestamp": "2025-01-24T12:00:00"
}
```

### Error Response
```json
{
  "success": false,
  "message": "Validation failed",
  "data": {
    "title": "Title must be between 3 and 100 characters",
    "salary": "Salary must be positive"
  },
  "timestamp": "2025-01-24T12:00:00"
}
```

## Troubleshooting

### Backend not starting?
- Check if port 8081 is available
- Verify database connection in application.properties
- Check Java version (requires Java 17+)

### Frontend errors?
- Clear browser cache and localStorage
- Check if backend is running
- Verify token is valid
- Check browser console for errors

### Validation errors?
- Ensure deadline is future date
- Check CGPA is between 0-10
- Verify all required fields are filled
- Check field length constraints
