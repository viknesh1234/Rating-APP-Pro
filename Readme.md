# Rating-APP-Pro

A full-stack web application to allow users to rate stores. Includes admin and store owner dashboards.

---

## Features

- User authentication (signup/login)
- Role-based access: system_admin, store_owner, normal_user
- Users can rate stores
- Store owners can view store ratings and analytics
- Admin can manage users, stores, and ratings
- Secure password hashing using bcrypt
- PostgreSQL as the database

---

## Tech Stack

- **Frontend:** React, Vite, TailwindCSS, Lucide Icons
- **Backend:** Node.js, Express, PostgreSQL
- **Authentication:** JWT tokens
- **Password Security:** bcrypt

---

## Project Structure
Rating-APP-Pro/
├── backend/
│ ├── routes/
│ ├── controllers/
│ ├── middleware/
│ ├── config/
│ └── package.json
├── frontend/
│ ├── src/
│ ├── public/
│ ├── package.json
│ └── .env
└── README.md


---

## Prerequisites

- Node.js v18+
- PostgreSQL
- npm or yarn

---

## Backend Setup

1. Navigate to backend:

```bash
cd backend
npm install

Create a .env file:

PORT=5000
DATABASE_URL=postgresql://username:password@localhost:5432/ratingdb
JWT_SECRET=your_secret_key

npm run dev

Usage

Navigate to frontend in browser

Login using admin or user credentials

Users can search and rate stores

Store owners can view their store ratings

Admin can view all ratings and manage users/stores

Notes

Make sure backend and frontend servers are running simultaneously

Use Postman or similar to test API endpoints

Passwords are hashed using bcrypt

Environment variables must start with REACT_APP_ for frontend

License

MIT License


---

I can also create a **more visual README** with screenshots for dashboards if you want.  

Do you want me to do that?

