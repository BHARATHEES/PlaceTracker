# PlaceTrack

PlaceTrack is a full-stack placement management application for managing student placement activities. It provides separate workflows for students and administrators, including company drives, applications, interview rounds, preparation tracking, profiles, and application status management.

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Environment Configuration](#environment-configuration)
- [Installation](#installation)
- [Running the Application](#running-the-application)
- [Administrator Setup](#administrator-setup)
- [API Overview](#api-overview)
- [Security](#security)
- [Available Scripts](#available-scripts)
- [Development Approach](#development-approach)
- [Troubleshooting](#troubleshooting)

## Features

### Student portal

- Register and log in with role-based authentication
- View active company drives and eligibility requirements
- Search companies and view company details
- Submit applications against eligible placement drives
- Track application status and maintain one application per company
- Schedule, update, and remove personal interview rounds
- Add and track preparation topics and progress
- Update profile information and skills
- Change account password

### Administrator portal

- Create, update, and deactivate company drives
- Configure CGPA, department, pass-out year, and application deadlines
- View all applications with company, student, status, and department filters
- Update application statuses
- View registered students and placement-related information
- Update administrator profile and password

## Tech Stack

### Frontend

- React 18
- Vite 8
- React Router 7
- Axios
- Bootstrap 5

### Backend

- Node.js
- Express 4
- MongoDB and Mongoose 8
- JSON Web Tokens
- bcryptjs
- express-validator

## Project Structure

```text
placetrack/
├── client/
│   ├── src/
│   │   ├── api/             # Axios client and API modules
│   │   ├── components/      # Shared and layout components
│   │   ├── context/         # Authentication context
│   │   ├── pages/           # Student and administrator pages
│   │   ├── App.jsx          # Application routes
│   │   └── main.jsx         # React entry point
│   ├── index.html
│   └── vite.config.js
├── server/
│   ├── scripts/             # Administrative setup scripts
│   └── src/
│       ├── config/          # MongoDB connection
│       ├── middleware/      # Authentication and error handling
│       ├── models/          # Mongoose models
│       ├── routes/          # Authentication and domain routes
│       ├── utils/           # Password and token utilities
│       └── index.js         # Express entry point
├── package.json             # Workspace scripts
└── README.md
```

## Data Models

PlaceTrack uses the following core data models:

- **User** — students and administrators, profile details, skills, and account state
- **Company** — placement drive details, eligibility, deadline, and active state
- **Application** — student-to-company application and placement status
- **Interview** — interview rounds, schedule, venue or mode, and notes
- **Preparation** — student skill-preparation status

## Prerequisites

- Node.js 18 or newer
- npm
- MongoDB running locally or a MongoDB Atlas connection string

## Environment Configuration

Copy the server environment template:

```powershell
Copy-Item server\.env.example server\.env
```

Update `server/.env` with environment-specific values:

```dotenv
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/placetrack
JWT_SECRET=replace-with-a-long-random-secret
CLIENT_URL=http://localhost:5173
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=change-this-password
ADMIN_NAME=Administrator
```

### Environment variables

| Variable | Description | Required |
| --- | --- | --- |
| `PORT` | Express server port | No; defaults to `5000` |
| `MONGO_URI` | MongoDB connection string | Yes |
| `JWT_SECRET` | Secret used to sign session JWTs | Yes in production |
| `CLIENT_URL` | Allowed Vite frontend origin | Yes for browser CORS |
| `ADMIN_EMAIL` | Email permitted to register or seed as administrator | Yes for admin setup |
| `ADMIN_PASSWORD` | Password used by the admin seed script | No; seed fallback exists |
| `ADMIN_NAME` | Name used when creating the seed administrator | No |

An optional frontend environment file can be created at `client/.env`:

```dotenv
VITE_API_URL=http://localhost:5000/api
```

## Installation

Install all workspace dependencies from the repository root:

```powershell
npm install
```

To install each workspace separately:

```powershell
cd server
npm install

cd ../client
npm install
```

## Running the Application

Start MongoDB first, configure `server/.env`, and then run both servers in separate terminals.

### Backend

```powershell
npm run dev:server
```

The API and health endpoint are available at:

- API: `http://localhost:5000/api`
- Health check: `http://localhost:5000/health`

### Frontend

```powershell
npm run dev:client
```

Open `http://localhost:5173` in the browser.

## Administrator Setup

The admin account can be created by running the seed script:

```powershell
npm run seed:admin --workspace=server
```

The script reads `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `ADMIN_NAME` from `server/.env`. After the first login, change the seed password through the administrator Settings page.

Public admin registration is restricted to the email specified in `ADMIN_EMAIL`.

## API Overview

### Authentication

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Register a student or authorized administrator |
| `POST` | `/api/auth/login` | Public | Log in and set the session cookie |
| `POST` | `/api/auth/logout` | Authenticated | Clear the session cookie |
| `GET` | `/api/auth/me` | Authenticated | Get the current user |
| `POST` | `/api/auth/change-password` | Authenticated | Change the current password |

### Student routes

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET / PUT` | `/api/students/me` | Read or update the student profile |
| `GET` | `/api/students/companies` | List active company drives |
| `GET` | `/api/students/companies/:id` | Get company details |
| `POST / GET` | `/api/students/applications` | Submit or list applications |
| `GET` | `/api/students/applications/:id` | Get an application |
| `GET / POST` | `/api/students/applications/:id/interviews` | List or create interview rounds |
| `GET / POST / PUT / DELETE` | `/api/students/preparation` and `/api/students/preparation/:id` | Manage preparation entries |

### Administrator routes

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET / PUT` | `/api/admin/me` | Read or update the administrator profile |
| `GET / POST` | `/api/admin/companies` | List or create placement drives |
| `GET / PUT / DELETE` | `/api/admin/companies/:id` | Read, update, or deactivate a drive |
| `GET / PATCH` | `/api/admin/applications` and `/api/admin/applications/:id/status` | Filter applications or change status |
| `GET` | `/api/admin/students` | List registered students |

## Security

- Passwords are hashed with bcryptjs
- Authentication uses a signed JWT stored in an HttpOnly cookie
- Protected API routes verify authentication and role permissions
- CORS is restricted to the configured frontend origin
- Server-side validation checks request bodies and route data
- Password hashes are excluded from normal API responses
- Each student can submit only one application for a company
- Public administrator registration is limited to `ADMIN_EMAIL`

Use a strong `JWT_SECRET` and change default credentials before deploying PlaceTrack.

## Available Scripts

Run scripts from the repository root:

| Command | Purpose |
| --- | --- |
| `npm run dev:server` | Start the backend with nodemon |
| `npm run dev:client` | Start the Vite development server |
| `npm run seed:admin --workspace=server` | Create or promote the configured administrator |
| `npm run build --workspace=client` | Create a production frontend build |
| `npm start --workspace=server` | Start the backend with Node.js |

## Development Approach

This project was developed with the assistance of AI development tools:

- **Code0** was used to develop the frontend and establish the server-to-client connection.
- **Claude Code** was used to develop the backend.

AI assistance was used for implementation and code generation; project behavior and integration should be reviewed and tested before production deployment.

## Troubleshooting

- Confirm MongoDB is running and `MONGO_URI` is valid.
- Ensure `server/.env` exists and `JWT_SECRET` is configured.
- Confirm `CLIENT_URL` matches the browser URL used for the frontend.
- If cookies are not sent, verify `VITE_API_URL`, `withCredentials`, CORS credentials, and matching local origins.
- If an administrator cannot log in, verify `ADMIN_EMAIL` and run the admin seed script.
- If registration fails for a student, provide a student ID, department, CGPA from `0` to `10`, and a valid pass-out year.

# CodeZero Development Activity Report

**Project:** PlaceTrack – Student Placement Management System

**Technology:** MERN Stack

### Activity 1 – Application Structure Understanding
- **Objective:** Understand the overall project architecture.
- **CodeZero Usage:** Used repository exploration and code graph features to understand the frontend, backend and their relationships.
- **Independent Verification:** Checked the actual project folders and dependencies.
- **Outcome:** Established a clear understanding of the project architecture.

### Activity 2 – Backend API Development
- **Objective:** Develop and integrate backend APIs.
- **CodeZero Usage:** Used repository context and feature mapping to understand the API implementation and related modules.
- **Independent Verification:** Tested API endpoints and verified database operations.
- **Outcome:** Implemented and verified the required backend functionality.

### Activity 3 – Frontend Component Development
- **Objective:** Develop and integrate React components.
- **CodeZero Usage:** Explored component relationships and traced frontend-to-backend functionality.
- **Independent Verification:** Checked page navigation, forms and API responses.
- **Outcome:** Integrated the frontend with the backend.

### Activity 4 – Debugging and Refactoring
- **Objective:** Identify and resolve application errors.
- **CodeZero Usage:** Used code context and dependency information to identify affected files.
- **Independent Verification:** Reproduced errors before and after changes.
- **Outcome:** Verified fixes and improved maintainability.

### Activity 5 – Final Code Review
- **Objective:** Review the application before submission.
- **CodeZero Usage:** Inspected repository changes, Git history and implementation relationships.
- **Independent Verification:** Ran functional tests and reviewed the final code changes.
- **Outcome:** Completed a structured review of the application.

*Note: Update each activity to reflect the exact CodeZero features used and actual results obtained during development.*
