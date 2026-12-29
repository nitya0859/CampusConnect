# CampusConnect — Smart Campus Hub

A manageable full-stack MERN project for a college FSD demonstration. Students can discover campus events, register, post lost/found reports, submit grievances and manage their profiles. Admin accounts can publish/delete events and update grievance statuses.

## Stack
- MongoDB + Mongoose
- Express + Node.js
- React + Vite
- React Router, Axios, Lucide React
- JWT authentication + bcrypt password hashing

## Requirements
- Node.js 18 or newer
- MongoDB Community Server running locally, or a MongoDB Atlas connection string

## Run locally

### 1. Backend
```bash
cd server
npm install
cp .env.example .env
```
Edit `.env` and set `MONGODB_URI` and a private `JWT_SECRET`.

```bash
npm run dev
```
API runs at `http://localhost:5000`.

### 2. Frontend (new terminal)
```bash
cd client
npm install
npm run dev
```
Open the URL printed by Vite, normally `http://localhost:5173`.

## Create an admin account
Registration intentionally creates student accounts only. To promote a trusted account, register normally, then use MongoDB Compass or mongosh:

```javascript
use campusconnect
db.users.updateOne(
  { email: "admin@college.edu" },
  { $set: { role: "admin" } }
)
```
Log out and log back in. The role is read from the database at login.

## API overview
| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Create student account |
| POST | `/api/auth/login` | Public | Login and receive JWT |
| GET | `/api/auth/me` | Signed in | Current user |
| GET | `/api/dashboard` | Signed in | Dashboard counts and activity |
| GET | `/api/events` | Signed in | List/search events |
| POST | `/api/events` | Admin | Create event |
| POST | `/api/events/:id/register` | Signed in | Register for event |
| DELETE | `/api/events/:id` | Admin | Delete event |
| GET | `/api/items` | Signed in | List lost/found reports |
| POST | `/api/items` | Signed in | Create report |
| PATCH | `/api/items/:id/claim` | Signed in | Mark item claimed |
| DELETE | `/api/items/:id` | Owner/Admin | Delete own report or admin delete |
| GET | `/api/grievances` | Signed in | List own grievances (admin sees all) |
| POST | `/api/grievances` | Signed in | Submit grievance |
| PATCH | `/api/grievances/:id` | Admin | Update grievance status |
| GET | `/api/profile` | Signed in | Get profile |
| PATCH | `/api/profile` | Signed in | Update profile |

## Notes / scope
- Event dates and registrations, lost/found reports and grievance statuses are persisted in MongoDB.
- Image upload, email notifications and live push notifications are intentionally excluded from the core version to keep setup reliable and explainable. They can be added as future enhancements.
- This is an academic demonstration, not a production-hardened deployment. Before public deployment, add rate limiting, stronger validation, audit logs, secure cookie-based token storage and automated tests.
