# GIU Nexus — AI-Powered Career & Talent Platform

## Overview

GIU Nexus is a full-stack web application designed to connect university students with internship and job opportunities while helping recruiters efficiently discover suitable candidates. The platform integrates AI-powered features such as automatic job classification, skill extraction, and personalized job recommendations.

This repository contains the **Milestone 1 implementation**, focusing on repository setup, Git collaboration workflow, and database schema design using Mongoose.

---

## Objectives

* Design and implement core database schemas using Mongoose
* Practice collaborative development using Git and GitHub
* Establish a clean and scalable project structure

---

## Team Members

| Name              | ID       | Tutorial |
| ----------------- | -------- | -------- |
| Adam Yasser       | 16001052 | T4       |
| Omayr Elkady      | 16002756 | T4       |
| Masa Bassem       | 16007640 | T4       |
| Gizelle Mohamed   | 16002790 | T4       |
| Hania Baher       | 16007635 | T4       |
| Joumana Hozayen   | 16002190 | T4       |
| Omar Ogaiz        | 16002864 | T9       |
| Omar Hesham       | 16001772 | T15      |
| Youssef Hisham    | 16003630 | T20      |
| Youssef Abdelatif | 16001394 | T20      |

---

## Implemented Schemas

### User Schema

* name, email, password
* profilePicture (optional)
* bio
* skills (array of strings)
* role (jobSeeker, recruiter, admin)
* status (pending, approved, rejected)
* createdAt

---

### JobPost Schema

* title, company, description
* requirements (array of strings)
* location
* type (full-time, part-time, internship)
* salary (optional)
* category (AI-assigned)
* totalSlots
* status (open, closed)
* createdBy (User reference)
* createdAt

---

### Application Schema

* user (User reference)
* job (JobPost reference)
* coverLetter (optional)
* status (pending, shortlisted, rejected)
* appliedAt

---

## Relationships

* A User can apply to multiple JobPosts
* A JobPost is created by a User (recruiter)
* An Application connects a User with a JobPost

---

## Tech Stack

* Node.js
* MongoDB
* Mongoose
* Git & GitHub

---

## Project Structure

```
giu-nexus/
│
├── backend/
│   ├── models/
│   │   ├── User.js
│   │   ├── JobPost.js
│   │   └── Application.js
│   │
│   ├── config/
│   │   └── db.js
│   │
│   ├── app.js
│   └── server.js
│
├── .gitignore
├── .env.example
├── package.json
├── README.md
```

---

## Setup Instructions

1. Clone the repository
2. Install dependencies:

   ```
   npm install
   ```
3. (Optional for later milestones) create `.env` file:

   ```
   MONGO_URI=your_connection_string
   PORT=5000
   ```

---

## Git Workflow

* Each team member works on a separate feature branch
* Changes are submitted via Pull Requests
* At least one teammate reviews each PR before merging
* All work is merged into the main branch

---
