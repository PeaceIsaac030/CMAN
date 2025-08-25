# SDA Church Management System - Backend API

A complete RESTful API backend for managing SDA Church operations including members, departments, attendance, financial records, events, visitors, and announcements.

## 🚀 Features

- **Authentication & Authorization** - JWT-based with role management (admin, pastor, member)
- **Member Management** - CRUD operations for church members with family relationships
- **Department Management** - Organize members into church departments with positions
- **Attendance Tracking** - Record and analyze attendance across different services
- **Financial Management** - Track tithes, offerings, and expenses with detailed reporting
- **Event Management** - Create events and manage participant registration
- **Visitor Tracking** - Record visitors and manage follow-ups
- **Announcements** - Manage church announcements with priority levels

## 🛠 Tech Stack

- **Node.js** with Express.js
- **MySQL** database
- **Knex.js** for database queries
- **JWT** for authentication
- **bcryptjs** for password hashing
- **CORS** enabled for React frontend

## 📁 Project Structure

```
sda-church-backend/
├── database/
│   └── connection.js          # Database connection configuration
├── middleware/
│   └── auth.js               # Authentication middleware
├── models/
│   ├── User.js               # User model with authentication
│   ├── Member.js             # Church member model
│   ├── Department.js         # Department model
│   ├── Attendance.js         # Attendance tracking model
│   ├── Financial.js          # Financial records model
│   ├── Event.js              # Events model
│   ├── Visitor.js            # Visitors model
│   └── Announcement.js       # Announcements model
├── routes/
│   ├── auth.js               # Authentication routes
│   ├── users.js              # User management routes
│   ├── members.js            # Member management routes
│   ├── departments.js        # Department routes
│   ├── attendance.js         # Attendance routes
│   ├── financial.js          # Financial routes
│   ├── events.js             # Event routes
│   ├── visitors.js           # Visitor routes
│   └── announcements.js      # Announcement routes
├── .env                      # Environment variables
├── package.json              # Dependencies and scripts
├── server.js                 # Main server file
├── test-connection.js        # Database connection test
└── README.md                 # This file
```

## 🏁 Quick Start

### 1. Clone and Install Dependencies

```bash
# Copy all the files into your WebStorm project
npm install
```

### 2. Environment Setup

Create a `.env` file in the root directory (already provided):

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=sda_church_management
PORT=5000
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
NODE_ENV=development
```

### 3. Database Setup

Make sure your MySQL server is running and the `sda_church_management` database exists with the required tables.

### 4. Test Database Connection

```bash
npm run test
# or
node test-connection.js
```

### 5. Start the Server

```bash
# Development mode with auto-restart
npm run dev

# Production mode
npm start
# or
node server.js
```

The server will start at `http://localhost:5000`

## 📡 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/me` - Get current user info
- `PUT /api/auth/change-password` - Change password

### Users
- `GET /api/users` - Get all users (Admin only)
- `GET /api/users/:id` - Get user by ID
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user (Admin only)
- `GET /api/users/role/:role` - Get users by role (Admin only)

### Members
- `GET /api/members` - Get all members
- `GET /api/members/:id` - Get member by ID
- `POST /api/members` - Create new member (Pastor/Admin)
- `PUT /api/members/:id` - Update member (Pastor/Admin)
- `DELETE /api/members/:id` - Delete member (Pastor/Admin)
- `GET /api/members/search?q=name` - Search members
- `GET /api/members/stats` - Get member statistics
- `GET /api/members/status/:status` - Get members by status
- `GET /api/members/family/:familyId` - Get family members

### Departments
- `GET /api/departments` - Get all departments
- `GET /api/departments/:id` - Get department by ID
- `POST /api/departments` - Create department (Pastor/Admin)
- `PUT /api/departments/:id` - Update department (Pastor/Admin)
- `DELETE /api/departments/:id` - Delete department (Pastor/Admin)
- `POST /api/departments/:id/members` - Add member to department
- `DELETE /api/departments/:id/members/:memberId` - Remove member from department

### Attendance
- `GET /api/attendance` - Get all attendance records
- `GET /api/attendance/:id` - Get attendance by ID
- `POST /api/attendance` - Create attendance record
- `POST /api/attendance/bulk` - Bulk create attendance records
- `PUT /api/attendance/:id` - Update attendance record
- `DELETE /api