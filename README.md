# StaffFlow - Staff Management System MVP

StaffFlow is a modern, lightweight, and responsive Staff Management System designed for client demonstrations. It features a separated frontend (React + Vite + Tailwind CSS) and backend (Node.js + Express + Prisma), and uses SQLite by default for zero-configuration local execution.

---

## 🚀 Key Features

* **Dual-Role Dashboards**: Adaptive interface depending on whether you sign in as an **Admin** or a **Staff Member**.
* **Staff & Department CRUD**: Full profiles directory, status tracking, filters, and department configurations.
* **Attendance System**: Staff check-in interface and administrative daily attendance mark sheets.
* **Leave Management**: Leave requests application form for employees with real-time approval actions for admins.
* **Workload Task Board**: A Kanban-style task tracker organized by priorities and status.
* **Payroll & Payments**: Adjustment of basic salary, bonuses, and deductions, integrated with a **simulated Razorpay Payment Flow** (no real money or gateway credentials required).
* **Activity Logs**: System audits and activity timelines displayed on the admin dashboard.

---

## 🛠️ Tech Stack

* **Frontend**: React (v19) + TypeScript + Vite + Tailwind CSS (v4) + React Router + Axios + Recharts
* **Backend**: Node.js + Express + TypeScript
* **Database & ORM**: SQLite (default for demo simplicity) + Prisma ORM

---

## 🏁 Quick Start Guide

Follow these steps to run the repository locally on your machine.

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed (v18+ recommended).

### Step 1: Install Dependencies
Open your terminal in the root of the project and run:

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### Step 2: Initialize the Database (SQLite)
From the `backend` directory, run the database migrations. This will automatically create the database file (`dev.db`) and run the seeding script to populate it with client-ready mock data:

```bash
# Inside /backend folder
npx prisma migrate dev --name init
```

### Step 3: Run the Servers
Start both the backend server and the frontend client in separate terminal windows:

* **Start Backend Server** (Runs on port `5000`):
  ```bash
  # Inside /backend folder
  npm run dev
  ```

* **Start Frontend Client** (Runs on port `5173`):
  ```bash
  # Inside /frontend folder
  npm run dev
  ```

Once both are running, open your web browser and navigate to **[http://localhost:5173](http://localhost:5173)**.

---

## 🔑 Demo Login Credentials

Use the pre-filled credentials card at the bottom of the sign-in screen, or copy these details:

| Role | Email Address | Password | Privileges |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@company.com` | `Admin@123` | Full access to directories, payroll processing, and task assignments. |
| **Staff Member** | `john.doe@company.com` | `Staff@123` | Personalized dashboard, attendance logs, leave requests, and payslips. |

---

## ⚙️ Switching to PostgreSQL (Optional)

Prisma is configured to make switching back to a PostgreSQL database extremely simple. If you wish to deploy this to production using PostgreSQL:

1. Open `backend/prisma/schema.prisma` and edit the datasource configuration:
   ```prisma
   datasource db {
     provider = "postgresql"
     url      = env("DATABASE_URL")
   }
   ```
2. Open `backend/.env` and update the connection URL with your local credentials:
   ```env
   DATABASE_URL="postgresql://username:password@localhost:5432/staff_db?schema=public"
   ```
3. Regenerate the client and run the migrations:
   ```bash
   npx prisma generate
   npx prisma migrate dev --name init
   ```
