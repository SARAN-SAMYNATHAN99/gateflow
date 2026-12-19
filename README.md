# GATEFLOW – Visitor Management System

**Smart Entry. Secure Premises.**

GateFlow is a full-stack MERN (MongoDB, Express.js, React, Node.js) Visitor Management System built for offices and organizations to digitally register visitors, generate unique pass IDs, manage check-in/check-out operations, and track visit history with real-time statistics.

---

## Tech Stack

### Frontend
- **React.js** (with Vite)
- **Tailwind CSS**
- **React Router DOM**
- **Axios**
- **Lucide React**

### Backend
- **Node.js** & **Express.js**
- **MongoDB** & **Mongoose**
- **JSON Web Tokens (JWT)**
- **bcrypt**

---

## Core Features

1. **Admin Authentication**
   - Secure email/password login backed by bcrypt password hashing and JWT tokens.
   - Protected dashboard and API endpoints preventing unauthorized access.
   - Admin initialization script (`npm run seed:admin`) using environment variables.

2. **Dashboard**
   - Live MongoDB statistics: Total Visitors Today, Currently Inside, and Checked Out Today.
   - Five most recent visitors table with quick detail inspection.

3. **Visitor Registration**
   - Captures Full Name, Phone Number, Email, Company, Person to Meet, Department, and Purpose of Visit.
   - Automatically generates a unique Visitor ID (`GF-YYYYMMDD-XXXX`).
   - Toast and inline confirmation with quick check-in action.

4. **Active Visitors (Check-In & Check-Out)**
   - View visitors currently inside (`CHECKED_IN`) and awaiting check-in (`REGISTERED`).
   - Records exact `checkInTime` and `checkOutTime` timestamps.
   - Strictly prevents invalid transitions (e.g., checking out before checking in, or double check-in/check-out).

5. **Visitor History**
   - Full visitor log table with search by Visitor Name or Visitor ID.
   - Filter by date and visitor status (`REGISTERED`, `CHECKED_IN`, `CHECKED_OUT`).
   - Detailed visitor modal view.

---

## Project Structure

```text
gateflow/
  client/
    src/
      components/
      context/
      layouts/
      pages/
      services/
      utils/
      App.jsx
      main.jsx
    .env.example
    package.json
  server/
    config/
    controllers/
    middleware/
    models/
    routes/
    scripts/
    .env.example
    package.json
    server.js
  .gitignore
  README.md
```

---

## Environment Configuration

### 1. Backend (`server/.env`)
Copy `server/.env.example` to `server/.env` and update the values:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/gateflow
JWT_SECRET=replace_with_a_strong_random_secret_key
ADMIN_EMAIL=admin@gateflow.local
ADMIN_PASSWORD=ChangeMe123!
```

### 2. Frontend (`client/.env`)
Copy `client/.env.example` to `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

---

## Getting Started (Local Setup)

Ensure **Node.js** and **MongoDB** are installed and MongoDB is running locally.

### 1. Install Dependencies

Install backend dependencies:
```bash
cd server
npm install
```

Install frontend dependencies:
```bash
cd ../client
npm install
```

### 2. Initialize the Admin Account

From the `server/` directory (after configuring `server/.env`):
```bash
npm run seed:admin
```

### 3. Start the Backend Server

From the `server/` directory:
```bash
npm run dev
```
*(Or `npm start` for production mode.)*

### 4. Start the Frontend Application

From the `client/` directory:
```bash
npm run dev
```

Open `http://localhost:5173` in your browser and sign in with the admin credentials configured in `server/.env`.

---

## API Endpoints

### Authentication
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/login` | Public | Authenticate admin and return JWT |
| `GET` | `/api/auth/me` | Protected | Get currently authenticated admin |

### Visitors (Protected - Admin Only)
| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/api/visitors` | Register a new visitor and generate unique `visitorId` |
| `GET` | `/api/visitors` | List visitors (supports `?search=`, `?status=`, `?date=YYYY-MM-DD`) |
| `GET` | `/api/visitors/:id` | Get visitor details by `_id` or `visitorId` |
| `POST` | `/api/visitors/:id/checkin` | Check in a `REGISTERED` visitor |
| `POST` | `/api/visitors/:id/checkout` | Check out a `CHECKED_IN` visitor |

### Dashboard (Protected - Admin Only)
| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/dashboard/stats` | Get today's counts (`totalVisitorsToday`, `currentlyInside`, `checkedOutToday`) |
| `GET` | `/api/dashboard/recent` | Get the 5 most recently registered visitors |
