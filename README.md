<div align="center">

# 🎟️ Eventora — Full-Stack Event Booking Platform

**Discover live experiences, reserve seats with 2FA Email OTP verification, and manage events & bookings from a modern SaaS Admin Dashboard.**

[![MongoDB](https://img.shields.io/badge/MongoDB-4EA94B?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Express.js](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![React](https://img.shields.io/badge/React_18-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![JWT](https://img.shields.io/badge/JWT-Auth-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white)](https://jwt.io/)

</div>

---

## 📖 Project Overview

**Eventora** is a production-ready MERN stack event discovery and ticket booking platform designed with role-based access control, atomic seat reservation, two-factor Email OTP verification, PDF e-ticket generation, and real-time administrative analytics.

Users can browse events by category or price, select specific seats across tiered categories (`Premium`, `VIP`, `Regular`), verify their booking with a 6-digit Email OTP, track approval status (`Pending`, `Confirmed`, `Rejected`, `Cancelled`), and download PDF tickets. Admins can create/edit/delete events, approve or reject booking requests, manually update payment status, and monitor live revenue analytics.

---

## ✨ Key Features

### 🔐 Authentication & Security
- **JWT Authentication & Bcrypt Hashing**: Passwords hashed with `bcryptjs`; stateless JWT tokens verified via `protect` middleware.
- **2FA Email OTP Verification**: Mandatory 6-digit OTP (generated via `crypto.randomInt`) for account activation, password resets, and event ticket booking.
- **Role-Based Access Control (RBAC)**: Strict `user` and `admin` permissions enforced on backend routes.
- **Security Hardening**: `helmet` HTTP headers, `express-rate-limit` on auth/OTP endpoints, CORS origin allowlisting, and input validation.

### 🎫 User Experience & Booking Flow
- **Event Discovery**: Search by title, venue, category, or description; filter by category pills and Free/Paid toggle.
- **Interactive Seat Map & Multi-Slot Scheduling**: Choose event date/time slots and select individual or group seats across `Premium`, `VIP`, and `Regular` tiers.
- **Anti-Overbooking & Duplicate Prevention**: Atomic seat reservation in MongoDB prevents double-booking and overbooking under concurrent requests.
- **Booking Lifecycle**: Bookings enter `Pending` for organizer review, move to `Confirmed` or `Rejected`, and support full or partial seat cancellation with automatic seat restoration.
- **PDF E-Tickets & Email Notifications**: Automated confirmation and cancellation emails via Nodemailer with downloadable `pdfkit` e-ticket PDFs.

### 📊 Admin Dashboard & Analytics
- **Live Analytics**: Real-time KPIs for **Total Events**, **Pending Bookings**, **Confirmed Bookings**, **Total Revenue**, and **Paid Clients**.
- **Event Management**: Create, edit, and delete events with multi-day recurring slots and custom seat-type pricing.
- **Booking & Payment Controls**: Approve (`Paid` / `Unpaid`), Reject (automatically restores seats), and toggle payment status (`Mark as Paid` / `Mark as Not Paid`).

---

## 🛠️ Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, Vite, React Router v6, Tailwind CSS, Axios, React Icons |
| **Backend** | Node.js, Express.js, Mongoose, JWT (`jsonwebtoken`), `bcryptjs`, `helmet`, `express-rate-limit` |
| **Database** | MongoDB (Local or MongoDB Atlas) |
| **Email & Media** | Nodemailer (Gmail SMTP + Dev Console Fallback), `pdfkit`, `qrcode`, `multer` |

---

## 🏗️ System Architecture

```text
React (Vite + Tailwind CSS)
   │  Axios (JWT Bearer Interceptor)
   ▼
Express.js REST API (Helmet + CORS + Rate Limiter)
   ├── /api/auth      ──► authController      ──► User & OTP Models
   ├── /api/events    ──► eventController     ──► Event Model (Slots & SeatTypes)
   └── /api/bookings  ──► bookingController   ──► Booking Model + Nodemailer + PDFKit
                                 │
                                 ▼
                             MongoDB
```

---

## 🗄️ Database Structure

- **User**: `name`, `email` (unique), `phone`, `profileImage`, `password` (bcrypt), `role` (`user` | `admin`), `isVerified`, `isDeleted`, `deletedAt`
- **Event**: `title`, `description`, `date`, `endDate`, `startTime`, `endTime`, `repeatEveryDays`, `slots[]`, `location`, `category`, `totalSeats`, `availableSeats`, `ticketPrice`, `seatTypes[]`, `image`, `createdBy`
- **Booking**: `userId`, `eventId`, `slotDate`, `selectedSeat`, `selectedSeats[]`, `attendees[]`, `seatTypeDetails[]`, `status` (`pending` | `confirmed` | `rejected` | `cancelled`), `seatsReserved`, `paymentStatus` (`paid` | `not_paid`), `paymentMethod`, `amount`, `bookedAt`
- **OTP**: `email`, `otp`, `action` (`account_verification` | `event_booking` | `password_reset`), `createdAt` (TTL: 300s)

---

## 📡 API Endpoints

### Auth (`/api/auth`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/register` | Public | Register user & send account verification OTP |
| `POST` | `/verify-otp` | Public | Verify account OTP & return JWT |
| `POST` | `/login` | Public | Authenticate user & return JWT |
| `GET` | `/me` | Private | Get current authenticated user profile |
| `POST` | `/forgot-password` | Public | Send password reset OTP |
| `POST` | `/reset-password` | Public | Reset password with verified OTP |
| `PATCH` | `/change-password` | Private | Change password for logged-in user |

### Events (`/api/events`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | Public | List events (supports `search`, `category`, `priceType`) |
| `GET` | `/:id` | Public | Get single event details |
| `POST` | `/` | Admin | Create new event with slots & seat types |
| `PUT` | `/:id` | Admin | Update event details & recalculate seat capacity |
| `DELETE` | `/:id` | Admin | Delete an event |

### Bookings (`/api/bookings`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/send-otp` | Private | Send 6-digit booking verification OTP |
| `POST` | `/` | Private | Verify OTP & submit booking request (`pending`) |
| `GET` | `/my` | Private | Get user's bookings (or all bookings for Admin) |
| `GET` | `/analytics` | Admin | Get live revenue, events, and booking analytics |
| `PUT` | `/:id/confirm` | Admin | Approve pending booking & send ticket PDF email |
| `PUT` | `/:id/reject` | Admin | Reject booking & restore reserved seats |
| `PUT` | `/:id/payment` | Admin | Manually update `paymentStatus` (`paid` / `not_paid`) |
| `GET` | `/:id/ticket` | Private | Download PDF e-ticket for confirmed booking |
| `DELETE` | `/:id` | Private | Cancel booking & restore reserved seats |

---

## ⚙️ Installation & Local Setup

### Prerequisites
- [Node.js](https://nodejs.org/) (v18+ recommended)
- [MongoDB](https://www.mongodb.com/) (local instance or MongoDB Atlas)

### 1. Clone the Repository
```bash
git clone https://github.com/kumarshahial-pixel/Eventora-MERN-main.git
cd Eventora-MERN-main
```

### 2. Configure Environment Variables
Copy `server/.env.example` to `server/.env` and update with your values:
```env
MONGO_URI=mongodb://localhost:27017/eventora
JWT_SECRET=your_super_secret_jwt_key
PORT=5000
CLIENT_URL=http://localhost:5173
EMAIL_USER=your_gmail@gmail.com
EMAIL_PASS=your_16_char_gmail_app_password
EMAIL_FROM_NAME=Eventora
UPI_ID=eventora@upi
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
GOOGLE_CLIENT_ID=
```
> **Note**: In local development, if `EMAIL_USER` and `EMAIL_PASS` are left blank, Eventora logs OTPs to the server console and displays a development hint so you can test all OTP flows immediately. For real emails, generate a 16-character **Google App Password** with 2-Step Verification enabled.

Optionally create `client/.env` from `client/.env.example`:
```env
VITE_API_URL=http://localhost:5000/api
VITE_GOOGLE_CLIENT_ID=
```

### 3. Install Dependencies & Seed Database
```bash
npm install
npm run install:all
npm run seed --prefix server
```

### 4. Run Locally
```bash
npm run dev
```
- **Frontend**: `http://localhost:5173`
- **Backend API**: `http://localhost:5000`
- **Health Check**: `http://localhost:5000/api/health`

**Seeded Demo Accounts**:
- **Admin**: `admin@eventora.com` / `password123`
- **User**: `user@eventora.com` / `password123`

---

## 🚀 Deployment Guide

1. **Database**: Create a free M0 cluster on [MongoDB Atlas](https://www.mongodb.com/cloud/atlas), whitelist access, and copy your `MONGO_URI`.
2. **Backend (Render / Railway)**:
   - Root directory: `server`
   - Build command: `npm install --legacy-peer-deps`
   - Start command: `npm start`
   - Add all `server/.env` variables (`NODE_ENV=production`, `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`, `EMAIL_USER`, `EMAIL_PASS`).
3. **Frontend (Vercel / Netlify)**:
   - Root directory: `client`
   - Build command: `npm run build`
   - Output directory: `dist`
   - Set `VITE_API_URL` to your deployed backend URL (e.g., `https://your-api.onrender.com/api`).

---

## 📁 Project Structure

```text
Eventora-MERN-main/
├── client/                  # React + Vite + Tailwind CSS frontend
│   ├── src/
│   │   ├── components/      # Navbar, Footer
│   │   ├── context/         # AuthContext, ToastContext
│   │   ├── pages/           # Home, EventDetail, BookingPage, UserDashboard, AdminDashboard, etc.
│   │   └── utils/           # Axios instance, slot formatters
│   └── .env.example
├── server/                  # Node.js + Express + MongoDB backend
│   ├── controllers/         # authController, eventController, bookingController
│   ├── middleware/          # JWT protect/admin, Multer upload
│   ├── models/              # User, Event, Booking, OTP
│   ├── routes/              # auth, events, bookings
│   ├── utils/               # email, eventSlots, seatTypes, ticketPdf, paymentGateway
│   ├── seed.js              # Database seeder
│   ├── server.js            # Express app entry point
│   └── .env.example
├── .gitignore
├── Eventora_Postman_Collection.json
├── LICENSE
├── package.json
└── README.md
```

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).
