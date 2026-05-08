# GIU Nexus — AI-Powered Career & Talent Platform

## Overview

GIU Nexus is a full-stack, AI-powered career platform designed to bridge the gap between university students and recruiters. The system enables students to discover relevant internship and job opportunities while allowing recruiters to efficiently identify and manage qualified candidates.

The platform extends beyond a traditional job board by integrating intelligent features such as automatic job classification, skill extraction, and personalized recommendations. The backend is designed with scalability, modularity, and security in mind, following a structured architecture suitable for real-world deployment.

---

## Key Features

### User Management

* User registration and authentication (JWT-based)
* Role-based access (student, recruiter, admin)
* Profile management and skill tracking

### Job Management

* Create, update, and manage job postings
* Categorization and filtering of jobs
* Recruiter-specific job management

### Applications System

* Students can apply to jobs
* Recruiters can review and manage applications
* Application status tracking (pending, shortlisted, rejected)

### AI-Powered Features

* Automatic job classification
* Skill extraction from user input
* Personalized job recommendations

---

## Team Members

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

## Backend Architecture

The backend follows a modular and scalable structure, separating concerns into models, controllers, routes, middleware, and services.

```id="q2kx7c"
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
│   ├── userController.js
│   ├── jobController.js
│   ├── applicationController.js
│   └── profileController.js
│
├── routes/
│   ├── authRoutes.js
│   ├── userRoutes.js
│   ├── jobRoutes.js
│   ├── applicationRoutes.js
│   └── profileRoutes.js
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

## Database Design

### User Schema

* name, email, password
* profilePicture (optional)
* bio
* skills (array)
* role (student, recruiter, admin)
* status (pending, approved, rejected)
* timestamps

---

### JobPost Schema

* title, company, description
* requirements (array)
* location
* type (full-time, part-time, internship)
* salary (optional)
* category (AI-generated)
* totalSlots
* status (open, closed)
* createdBy (User reference)
* timestamps

---

### Application Schema

* user (User reference)
* job (JobPost reference)
* coverLetter (optional)
* status (pending, shortlisted, rejected)
* appliedAt

---

## Relationships

* A User can apply to multiple jobs
* A JobPost is created by a recruiter
* An Application links a user to a job

---

## Authentication & Security

The system uses JWT (JSON Web Tokens) for authentication.

### Endpoints

* POST /api/auth/register
* POST /api/auth/login

### Protected Routes

Routes are secured using middleware:

```id="t9a1wc"
protect
```

Clients must include:

```id="9v1u6p"
Authorization: Bearer <token>
```

---

## Tech Stack

* Node.js
* Express.js
* MongoDB
* Mongoose
* JWT (Authentication)
* Git & GitHub

---

## Development Workflow

* Each team member works on a dedicated feature or module
* Changes are pushed via feature branches
* Pull Requests are reviewed before merging
* The main branch remains stable and production-ready

---

## Project Status

The backend currently includes:

* Complete database schema design
* Fully functional authentication system
* Secure route protection middleware
* Structured backend architecture ready for feature expansion
* Fully functional backend system

---

GIU Nexus is designed as a scalable foundation for a full AI-powered career platform, with ongoing development focused on enhancing intelligence, usability, and real-world applicability.
