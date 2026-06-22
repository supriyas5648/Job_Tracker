# Job Tracker

An intelligent job application tracking system that automatically scans emails, detects job applications, extracts company and role information, and organizes everything into a centralized dashboard.

## Overview

Applying for jobs across multiple platforms often leads to scattered information spread across emails from LinkedIn, Internshala, Naukri, Indeed, company career portals, and more.

Job Tracker automates this process by:

- Connecting with Gmail
- Scanning application-related emails
- Extracting company names and job roles
- Identifying the platform used to apply
- Storing application records in a database
- Displaying all applications in a unified dashboard

---

## Features

### Authentication

- Google OAuth Login
- Secure JWT Authentication
- User-specific application tracking

### Email Integration

- Gmail API Integration
- Daily automated email scanning
- Detection of job application emails

### Application Extraction

Extracts:

- Company Name
- Job Role
- Platform
- Application Date

Example:

```json
{
  "company": "Amazon",
  "role": "Software Development Engineer Intern",
  "platform": "LinkedIn"
}
```

### Dashboard

- Total Applications
- Applications by Platform
- Interview Count
- Rejection Count
- Offer Count
- Search and Filter

### AI-Powered Parsing (Upcoming)

- Smart email understanding
- Resume match scoring
- Auto status detection
- Interview tracking

---

## Tech Stack

### Frontend

- React.js
- React Router
- Axios
- Context API
- Tailwind CSS / CSS Modules

### Backend

- Node.js
- Express.js
- JWT Authentication

### Database

- MongoDB Atlas
- Mongoose

### External Services

- Gmail API
- Google OAuth
- OpenAI / Gemini (Future)

### Deployment

- Frontend: Vercel
- Backend: Render / Railway
- Database: MongoDB Atlas

---

## Project Structure

```text
job-tracker/

├── frontend/
│
├── backend/
│
├── docs/
│
├── README.md
└── .gitignore
```

### Frontend

```text
frontend/src

├── components/
├── pages/
├── services/
├── context/
├── routes/
└── assets/
```

### Backend

```text
backend/src

├── config/
├── models/
├── controllers/
├── routes/
├── middleware/
├── services/
├── jobs/
├── utils/
└── app.js
```

---

## Database Schema

### User

```js
{
  _id,
  name,
  email,
  googleId,
  refreshToken,
  createdAt
}
```

### Application

```js
{
  _id,
  userId,

  company,
  role,
  platform,

  appliedDate,

  gmailMessageId,

  status,

  createdAt
}
```

---

## API Endpoints

### Authentication

```http
POST /api/auth/google
GET  /api/auth/me
```

### Applications

```http
GET    /api/applications
GET    /api/applications/:id
POST   /api/applications
PATCH  /api/applications/:id
DELETE /api/applications/:id
```

### Gmail

```http
POST /api/gmail/connect
POST /api/gmail/scan
```

---

## Workflow

```text
User Login
      ↓
Google OAuth
      ↓
Store Refresh Token
      ↓
Daily Email Scan
      ↓
Detect Application Emails
      ↓
Extract Information
      ↓
Store in MongoDB
      ↓
Display on Dashboard
```

---

## Future Enhancements

### AI Email Parsing

Use LLMs to improve extraction accuracy.

### Resume Match Analysis

Calculate match score between resume and job description.

### Interview Pipeline Tracking

```text
Applied
   ↓
Online Assessment
   ↓
Technical Interview
   ↓
HR Round
   ↓
Offer
```

### Auto Status Detection

Automatically detect:

- Applied
- Interview
- Rejected
- Offer

based on email content.

### Daily Summary

Generate daily reports:

```text
Today's Applications

Amazon - SDE Intern
Adobe - Software Engineer
Walmart - Backend Intern
```

---

## Getting Started

### Clone Repository

```bash
git clone https://github.com/yourusername/job-tracker.git
```

### Frontend Setup

```bash
cd frontend

npm install

npm run dev
```

### Backend Setup

```bash
cd backend

npm install

npm run dev
```

### Environment Variables

Create a `.env` file inside backend.

```env
PORT=5000

MONGO_URI=

JWT_SECRET=

GOOGLE_CLIENT_ID=

GOOGLE_CLIENT_SECRET=

GOOGLE_REDIRECT_URI=
```

---

## MVP Goals

Phase 1

- User Authentication
- MongoDB Integration

Phase 2

- Gmail Access
- Email Scanning

Phase 3

- Application Extraction
- Dashboard

Phase 4

- AI Integration

---

## Author

Supriya Rai

Computer Science Undergraduate | Full Stack Developer | AWS Club Core Member
