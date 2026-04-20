# Internee Management System - Complete Implementation Guide

## 🎯 Project Overview

A comprehensive internship management system with three separate portals:
- **Internee Portal**: For interns to log daily activities, submit reports, check attendance
- **Coach Portal**: For coaches to assign tasks, evaluate internees, monitor burnout
- **University Portal**: For administrators to approve certificates, view statistics, manage CLOs

## ✅ Fully Implemented Features

### 1. **Authentication & Authorization** ✅
- User registration with role selection (INTERNEE, COACH, UNIVERSITY)
- JWT-based login (7-day token expiration)
- Token validation middleware
- Role-based access control

### 2. **Internee Features** ✅
- **Daily Logs**: Record daily activities with mood tracking (GOOD/OK/BAD)
- **Task Management**: View assigned tasks, update status (TODO/IN_PROGRESS/DONE)
- **Attendance Tracking**: GPS-simulated check-in system
- **Weekly Reports**: Submit accomplishments, blockers, next steps
- **Coach Rating**: Anonymous 1-5 star ratings of coaches

### 3. **Coach Features** ✅
- **Internee Management**: View all internees with detailed stats
- **Task Assignment**: Create and assign tasks to internees
- **Daily Log Review**: View internee logs and provide feedback
- **Performance Evaluation**: Monthly evaluation submission (1-5 scale)
- **Burnout Monitoring**: Real-time burnout alert system
- **Internee Statistics**: Attendance %, task completion, evaluations

### 4. **University Features** ✅
- **Attendance Reports**: Aggregate attendance data
- **Evaluation Reviews**: View and filter all evaluations
- **Certificate Management**: Approve and issue completion certificates
- **CLO/PLO Management**: Define and manage learning outcomes
- **Coach Ratings Reports**: View coach performance metrics
- **Burnout Alerts**: Monitor all burnout signals across cohort

### 5. **Database & ORM** ✅
- **Prisma ORM**: Type-safe database access
- **13 Data Models**: With proper relationships and constraints
- **Automatic Migrations**: Database automatically syncs with schema
- **Indexes & Constraints**: Performance optimized queries

### 6. **Business Logic** ✅
- **Burnout Detection**: AI-like algorithm analyzing mood and attendance
- **Health Score**: Weighted calculation (Attendance 30%, Completion 30%, Evaluation 25%, Burnout 15%)
- **Automatic Timestamps**: createdAt, updatedAt on all records
- **Data Integrity**: Cascade deletes, unique constraints

## 🚀 Quick Start

### Prerequisites
- Node.js v20+ (npm 10+)
- MySQL 8.0+
- Windows/Mac/Linux

### 1. Install Dependencies

```bash
# Backend
cd backend
npm install

# Frontend
cd ..
npm install
```

### 2. Setup Database

```bash
# Create .env file with database URL
# DATABASE_URL="mysql://root:@localhost:3306/internee_db"

# Apply Prisma migrations
cd backend
npx prisma generate
npx prisma db push
```

### 3. Seed Sample Data

```bash
cd backend
node seed.js
```

This creates 3 test users:
- **Internee**: ahmed@example.com (password: `password123`)
- **Coach**: coach@example.com (password: `password123`)
- **University**: university@example.com (password: `password123`)

### 4. Start Servers

```bash
# Terminal 1 - Backend
cd backend
node server.js
# Server runs on http://localhost:5000

# Terminal 2 - Frontend  
cd ..
npm run dev
# Frontend runs on http://localhost:5173
```

## 📚 API Endpoints (40+)

### Authentication
```
POST   /api/auth/register              - Create new user
POST   /api/auth/login                 - Login and get JWT token
GET    /api/auth/me                    - Get current user profile
```

### Internee Endpoints
```
POST   /api/internee/logs              - Create/update daily log
GET    /api/internee/logs              - Get all logs (with date filter)
POST   /api/internee/logs/:id/feedback - Add coach feedback

GET    /api/internee/tasks             - Get assigned tasks
PUT    /api/internee/tasks/:id/status  - Update task status

POST   /api/internee/attendance/check-in   - Record attendance
GET    /api/internee/attendance            - Get attendance records

POST   /api/internee/reports/weekly    - Submit weekly report
GET    /api/internee/reports/weekly    - Get all reports

POST   /api/internee/coach/rate        - Rate your coach
```

### Coach Endpoints
```
GET    /api/coach/internees            - List all internees
GET    /api/coach/internees/:id        - Get internee details
GET    /api/coach/internees/:id/stats  - Get internee statistics

POST   /api/coach/tasks                - Assign task
GET    /api/coach/tasks                - Get tasks assigned by you

GET    /api/coach/internees/:id/logs   - Review internee logs
POST   /api/coach/logs/:id/feedback    - Submit feedback on log

POST   /api/coach/evaluations          - Submit evaluation
GET    /api/coach/evaluations          - Get your evaluations

GET    /api/coach/alerts/burnout       - View burnout alerts

POST   /api/coach/internees/:id/complete - Mark internship complete
```

### University Endpoints
```
GET    /api/university/internees                    - List all internees

GET    /api/university/attendance/report            - Detailed attendance report
GET    /api/university/attendance/summary           - Attendance summary by internee

GET    /api/university/evaluations                  - List all evaluations
GET    /api/university/evaluations/summary          - Evaluation averages

GET    /api/university/certificates/pending        - Pending certificates
POST   /api/university/certificates/:id/approve    - Approve certificate
GET    /api/university/certificates                - Issued certificates

GET    /api/university/alerts/burnout              - All burnout alerts

GET    /api/university/clos                        - List CLOs
POST   /api/university/clos                        - Create new CLO

GET    /api/university/coach-ratings               - All coach ratings
GET    /api/university/coach-ratings/summary       - Coach rating summary
```

## 🗄️ Database Schema

### Core Models
- **User** - All users (internees, coaches, university admins)
- **Task** - Work assignments with status tracking
- **DailyLog** - Daily mood/activity entries with coach feedback
- **Attendance** - GPS-tracked attendance records
- **Evaluation** - Monthly performance evaluations
- **WeeklyReport** - Accomplishments, blockers, next steps

### Additional Models
- **CVRecord** - CV uploads with AI scoring
- **BurnoutSignal** - Burnout detection alerts
- **Certificate** - Internship completion certificates
- **CoachRating** - Anonymous coach feedback
- **Notification** - System notifications
- **CLO** - Course Learning Outcomes

## 🔐 Security Features

- **Password Hashing**: bcrypt with 10 salt rounds
- **JWT Tokens**: 7-day expiration
- **Input Validation**: Required field checks
- **CORS**: Enabled for cross-origin requests
- **Protected Routes**: Token verification on guarded endpoints

## 🎨 Frontend Integration (Next Steps)

The frontend is currently using mock/simulated data. To connect to the backend:

1. **Update API Calls**: Replace Zustand store calls with API calls in `/src/lib/api.ts`
2. **Use Tokens**: Store JWT tokens from login response
3. **Add Interceptors**: Include token in all authenticated requests
4. **Real-time Updates**: Implement Socket.io listeners (prepared but not yet integrated)

Example:
```typescript
// Before (mock)
const logs = data.store.getDailyLogs(userId);

// After (real API)
const response = await fetch('http://localhost:5000/api/internee/logs', {
  headers: { Authorization: `Bearer ${token}` }
});
const logs = await response.json();
```

## 📊 Testing Workflow

1. **Login as Internee**: Navigate to signup/login page
   - Create account or use: ahmed@example.com / password123

2. **Submit Daily Log**: Go to Internee → Day Logs
   - Fill mood and description
   - POST to `/api/internee/logs`

3. **Check Tasks**: View assigned tasks
   - GET from `/api/internee/tasks`
   - Update status via `/api/internee/tasks/:id/status`

4. **Coach Workflow**: Login as coach
   - Assign tasks to internees
   - Review logs and provide feedback
   - Submit monthly evaluations

5. **University Review**: Login as university admin
   - Approve completed certificates
   - Review attendance and evaluation metrics
   - Manage learning outcomes

## 🚨 Known Limitations & Next Steps

### Not Yet Implemented
- [ ] Socket.io real-time notifications
- [ ] Cron jobs for automated tasks
- [ ] CV file uploads (Cloudinary integration)
- [ ] AI-powered CV ranking
- [ ] Advanced filtering and search
- [ ] Pagination for large datasets
- [ ] Email notifications
- [ ] Frontend API integration

### Recommended Improvements
1. **Move JWT secret to .env**
2. **Restrict CORS to frontend domain**
3. **Add rate limiting**
4. **Implement request logging**
5. **Add API documentation (Swagger)**
6. **Set up automated testing**
7. **Create deployment docs**

## 📝 Environment Setup

Create `.env` file in backend folder:
```
DATABASE_URL="mysql://root:@localhost:3306/internee_db"
JWT_SECRET="your-secret-key-here"
PORT=5000
NODE_ENV=development
```

## 🐛 Troubleshooting

### "Database error" on signup
- Verify MySQL is running
- Check DATABASE_URL in .env
- Run `npx prisma db push` to create tables

### "Invalid token" errors
- Ensure JWT_SECRET matches between login response and protected routes
- Check token hasn't expired (7 days)
- Verify Authorization header format: `Bearer <token>`

### Prisma client not found
- Run `npx prisma generate` again
- Clear `node_modules` and reinstall if needed

## 📞 Support & Contact

For feature requests or issues:
1. Check implementation summary in session memory
2. Review database schema in prisma/schema.prisma
3. Check controller logic in src/controllers/

---

**Status**: Core features implemented ✅ | Real-time features pending ⏳ | Frontend integration needed 📱

Last Updated: April 16, 2026
