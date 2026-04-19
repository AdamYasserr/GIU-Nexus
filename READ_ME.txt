GIU Nexus — AI-Powered Career & Talent Platform

Overview GIU Nexus is a full-stack web application designed to help
university students discover internships and job opportunities while
enabling recruiters to efficiently find qualified candidates.

Unlike traditional job boards, GIU Nexus integrates AI capabilities
powered by the Hugging Face Inference API to automate skill extraction,
job classification, and personalized job recommendations.

The platform connects students, recruiters, and administrators in a
single system that streamlines the hiring process and improves job
matching accuracy.

Project Objectives - Build a full-stack MERN application from scratch. -
Practice MongoDB schema design using Mongoose. - Apply Git collaboration
workflows including branching, pull requests, and code reviews. -
Integrate third‑party AI APIs (Hugging Face) into a Node.js backend. -
Develop a real-world system delivered through structured milestones.

Technology Stack Frontend: - React.js - HTML5 - CSS3 - JavaScript

Backend: - Node.js - Express.js

Database: - MongoDB - Mongoose

AI Integration: - Hugging Face Inference API - Zero-Shot
Classification - Named Entity Recognition (NER) - Sentence Embeddings

Version Control: - Git - GitHub

User Roles

Job Seeker (Student) Students can: - Create and manage profiles - Write
a bio describing their background - Automatically extract skills using
AI - Browse and filter job listings - Apply for jobs - Track application
status

Recruiter Recruiters can: - Post new job opportunities - Edit or delete
job listings - View applicants for each job - Update application
statuses

AI automatically categorizes job postings into technical fields such
as: - Frontend - Backend - AI/ML - DevOps - Data Engineering

Admin Admins manage the platform by: - Approving or rejecting recruiter
registrations - Removing inappropriate job listings - Viewing
platform-wide analytics - Monitoring system activity

Core Features

Smart Job Classification When recruiters create job postings, AI
automatically classifies the job into a relevant technical category.

AI Skill Extraction Student profile bios are processed using a Named
Entity Recognition (NER) model to detect technologies and skills.

Personalized Job Recommendations The system uses sentence embeddings to
calculate similarity between student skills and job requirements,
ranking the most relevant jobs for each user.

Application Tracking Students apply to jobs and track application
status: Pending → Shortlisted → Rejected

Recruiter Dashboard Recruiters can: - View their job postings - Track
number of applicants - Review candidate profiles

Admin Panel Admins can: - Manage recruiter approvals - Control job
listings - View system statistics

Database Design

User Schema Stores all platform users (students, recruiters, admins).
Fields: - name - email (unique) - password (hashed) - profilePicture
(optional) - bio - skills (array of strings extracted by AI) - role
(jobSeeker, recruiter, admin) - status (pending, approved, rejected —
for recruiters) - createdAt

JobPost Schema Represents job opportunities posted by recruiters.
Fields: - title - company - description - requirements (array) -
location - type (full-time / part-time / internship) - salary
(optional) - category (AI-generated) - totalSlots - status (open /
closed) - createdBy (Recruiter reference) - createdAt

Application Schema Tracks job applications from students. Fields: -
applicant (User reference) - job (JobPost reference) - coverLetter
(optional) - status (pending / shortlisted / rejected) - appliedAt

Constraint: A student cannot apply to the same job more than once.

Project Milestones

Milestone 1 - Git repository setup - Git collaboration workflow - Design
and implement database schemas

Milestone 2 - Backend development - Authentication and role-based
access - CRUD operations - Hugging Face API integration

Milestone 3 - Frontend React application - UI for students, recruiters,
and admins - Integration with backend APIs

Repository Setup 1. Clone the repository git clone
https://github.com/your-repo/ginu-nexus.git

2.  Install dependencies npm install

3.  Start the development server npm run dev

Git Workflow - Each member works on a separate feature branch - Use Pull
Requests for merging changes - Request at least one teammate review
before merging - All commits must be meaningful contributions
