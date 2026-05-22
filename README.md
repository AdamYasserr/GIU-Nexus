# GIU Nexus — AI-Powered Career & Talent Platform

## Overview

GIU Nexus is a full-stack, AI-powered career and talent platform designed to bridge the gap between university students and recruiters. The platform enables students to discover personalized internship and job opportunities while allowing recruiters and administrators to efficiently manage hiring workflows, applications, and talent pipelines.

The system extends beyond a traditional job board by integrating intelligent AI-driven features such as:
- automatic skill extraction
- job classification
- recommendation matching
- recruiter moderation
- application analytics

The platform follows a scalable MERN-stack architecture with modular backend services, secure authentication, role-based authorization, and responsive frontend interfaces suitable for real-world deployment.

---

# Features

## Authentication & Authorization

- JWT-based authentication
- Secure login & registration
- Role-based access control:
  - Student
  - Recruiter
  - Admin
- Protected routes using middleware
- Persistent authentication sessions

---

## Student Features

### Profile Management
- Edit profile
- Upload profile picture
- Add bio
- Skill extraction integration
- Skill tracking

### Job Discovery
- Browse jobs
- Search and filter jobs
- View detailed job pages
- Save/unsave jobs
- Recommended jobs system

### Applications
- Apply to jobs
- Track application status
- View application history
- Status updates:
  - Pending
  - Shortlisted
  - Accepted
  - Rejected

---

## Recruiter Features

### Recruiter Dashboard
- Recruiter analytics
- Applicant overview
- Job statistics
- Recruiter-only navigation

### Job Management
- Create jobs
- Edit jobs
- Delete jobs
- Manage job postings
- Filter recruiter jobs

### Applicant Management
- View applicants per job
- Review applications
- Accept/reject candidates
- Shortlist candidates
- Application status management

---

## Admin Features

### Admin Dashboard
- Platform analytics
- User statistics
- Recruiter statistics
- Job statistics
- Application statistics

### Recruiter Moderation
- Approve recruiters
- Reject recruiters
- Suspend recruiters
- Reactivate recruiters

### Platform Management
- Manage users
- Manage jobs
- Delete inappropriate jobs/users
- View platform activity

---

## AI-Powered Features

### Skill Extraction
- Extract skills from user input
- Automatically populate student profiles

### Job Classification
- AI-generated job categories

### Recommendation Engine
- Personalized recommended jobs
- Match percentage scoring
- Skills-based matching

---

# Team Members

| Name              | ID       | Tutorial |
| ----------------- | -------- | -------- |
| Adam Yasser       | 16001052 | T5       |
| Omayr Elkady      | 16002756 | T9       |
| Masa Bassem       | 16007640 | T4       |
| Gizelle Mohamed   | 16002790 | T4       |
| Hania Baher       | 16007635 | T4       |
| Joumana Hozayen   | 16002190 | T4       |
| Omar Ogaiz        | 16002864 | T9       |
| Omar Hesham       | 16001772 | T15      |
| Youssef Hisham    | 16003630 | T17      |
| Youssef Abdelatif | 16001394 | T20      |

---

# Tech Stack

## Frontend
- React.js
- Vite
- Tailwind CSS
- React Router
- Axios

## Backend
- Node.js
- Express.js
- MongoDB
- Mongoose

## Authentication & Security
- JWT Authentication
- Protected Routes
- Role-Based Middleware
- Secure Password Hashing

## AI & External Services
- HuggingFace Inference API
- Email Services (SMTP)

## Development Tools
- Git & GitHub
- Postman
- VS Code

---

# Backend Architecture

```text
server/
├── config/
│   └── db.js
│
├── models/
│   ├── User.js
│   ├── JobPost.js
│   └── Application.js
│
├── controllers/
│   ├── authController.js
│   ├── profileController.js
│   ├── jobController.js
│   ├── applicationController.js
│   ├── adminController.js
│   └── recruiterController.js
│
├── routes/
│   ├── authRoutes.js
│   ├── profileRoutes.js
│   ├── jobRoutes.js
│   ├── applicationRoutes.js
│   ├── adminRoutes.js
│   └── recruiterRoutes.js
│
├── middleware/
│   ├── auth.js
│   └── errorHandler.js
│
├── services/
│   ├── hfService.js
│   └── emailService.js
│
├── server.js
├── .env
├── .env.example
└── .gitignore
```

---

# Frontend Architecture

```text
client/
├── src/
│   ├── api/
│   ├── components/
│   │   ├── admin/
│   │   ├── recruiter/
│   │   ├── jobs/
│   │   └── common/
│   │
│   ├── layouts/
│   ├── pages/
│   ├── services/
│   ├── context/
│   ├── hooks/
│   └── utils/
│
├── public/
├── vite.config.js
└── package.json
```

---

# Database Design

## User Schema

### Fields
- name
- email
- password
- profilePicture
- bio
- skills[]
- role
  - student
  - recruiter
  - admin
- status
  - pending
  - approved
  - rejected
  - suspended
- timestamps

---

## JobPost Schema

### Fields
- title
- company
- description
- location
- employmentType
- salary
- category
- requiredSkills[]
- experienceLevel
- applicationDeadline
- status
- createdBy
- timestamps

---

## Application Schema

### Fields
- user
- job
- coverLetter
- status
  - pending
  - shortlisted
  - accepted
  - rejected
- appliedAt

---

# Relationships

- A recruiter can create multiple jobs
- A student can apply to multiple jobs
- A job can have multiple applications
- Applications link users to jobs
- Admins moderate recruiters and platform activity

---

# Authentication & Security

The system uses JWT authentication.

## Auth Endpoints

```http
POST /api/auth/register
POST /api/auth/login
```

---

## Protected Middleware

```javascript
protect
authorize(...)
```

---

## Authorization Header

```http
Authorization: Bearer <token>
```

---

# API Modules

## Auth APIs
- Register
- Login
- JWT verification

## Profile APIs
- Get profile
- Edit profile
- Extract skills

## Job APIs
- Create jobs
- Edit jobs
- Delete jobs
- Browse jobs
- Recommendations

## Applications APIs
- Apply to jobs
- Get applicants
- Update application statuses

## Admin APIs
- Dashboard analytics
- Recruiter moderation
- User management
- Job management

---

# Environment Variables

Create:

```text
server/.env
```

Example:

```env
PORT=5050

MONGO_URI=your_mongodb_connection_string

JWT_SECRET=your_jwt_secret
JWT_EXPIRE=7d

HF_API_TOKEN=your_huggingface_token
HF_INFERENCE_TOKEN=your_huggingface_inference_token

EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_email_app_password

CLIENT_URL=http://localhost:5175
```

---

# Installation & Setup

## Clone Repository

```bash
git clone <repository-url>
```

---

## Install Backend Dependencies

```bash
cd server
npm install
```

---

## Install Frontend Dependencies

```bash
cd client
npm install
```

---

## Start Backend

```bash
cd server
npm run dev
```

---

## Start Frontend

```bash
cd client
npm run dev
```

---

# Development Workflow

- Each team member works on dedicated feature branches
- Features are merged into integration branches
- Pull requests are reviewed before merging
- Main branch remains stable and production-ready

---

# Current Project Status

## Completed Systems

### Core Platform
- Authentication system
- Role-based authorization
- Student workflows
- Recruiter workflows
- Admin system

### AI Features
- Skill extraction
- Job classification
- Recommendations system

### Recruiter Features
- Recruiter dashboard
- Job CRUD management
- Applicant management

### Admin Features
- Recruiter moderation
- Platform analytics
- User/job management

### UI/UX
- Responsive layouts
- Loading states
- Empty states
- Dashboard systems
- Analytics cards

---

# Future Improvements

- Real-time notifications
- Resume parsing
- Interview scheduling
- Chat system
- Advanced AI recommendations
- Deployment pipeline
- Analytics reporting

---

# Project Vision

GIU Nexus is designed as a scalable AI-powered recruitment ecosystem that streamlines communication between students, recruiters, and administrators while leveraging intelligent recommendation and skill analysis systems to improve hiring efficiency and talent discovery.
