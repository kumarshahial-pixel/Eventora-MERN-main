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

**Eventora** is a full-stack MERN (MongoDB, Express.js, React, Node.js) event discovery and ticket booking platform built with role-based access control, atomic seat reservation, two-factor Email OTP verification, PDF e-ticket generation, and real-time administrative analytics.

Users can browse events by category or price, select specific seats across tiered categories (`Premium`, `VIP`, `Regular`), verify their booking with a 6-digit Email OTP, track approval status (`Pending`, `Confirmed`, `Rejected`, `Cancelled`), and download PDF tickets. Admins can create, edit, and delete events, approve or reject booking requests, manually update payment status, and monitor live revenue analytics.

---

## 📸 Application Screenshots

> **Note:** All screenshots below were captured from the **local development environment** (`http://localhost:5173` frontend + `http://localhost:5000` backend). To view and interact with the live application, follow the [Installation & Local Setup](#️-installation--local-setup) instructions below.

### 1. Homepage & Hero Section
![Eventora Homepage](docs/screenshots/homepage.png)

### 2. All Events & Filters
![Eventora Events Page](docs/screenshots/events.png)

### 3. Login & Authentication
![Eventora Login Page](docs/screenshots/login.png)

### 4. Event Details Page
![Eventora Event Details](docs/screenshots/event-details.png)

### 5. Interactive Seat Selection & Booking Page
![Eventora Booking Page](docs/screenshots/booking.png)

### 6. User Dashboard
![Eventora User Dashboard](docs/screenshots/user-dashboard.png)

### 7. My Bookings Page
![Eventora My Bookings](docs/screenshots/my-bookings.png)

### 8. Admin Analytics & Management Dashboard
![Eventora Admin Dashboard](docs/screenshots/admin-dashboard.png)

### 9. Mobile Responsive Views
| Mobile Homepage (`390x844`) | Mobile Admin Dashboard (`390x844`) |
| :---: | :---: |
| ![Mobile Homepage](docs/screenshots/mobile-homepage.png) | ![Mobile Admin Dashboard](docs/screenshots/mobile-admin.png) |

---

## ✨ Key Features

### 🔐 Authentication & Security
- **JWT Authentication & Bcrypt Hashing**: Passwords hashed with `bcryptjs`; stateless JWT tokens verified via `protect` middleware.
- **2FA Email OTP Verification**: Mandatory 6-digit OTP (generated via `crypto.randomInt`) for account activation, password resets, and event ticket booking.
- **Role-Based Access Control (RBAC)**: Strict `user` and `admin` permissions enforced on backend routes.
- **Security Hardening**: `helmet` HTTP headers, `express-rate-limit` on auth/OTP endpoints, CORS origin allowlisting, and input validation.

### 🎫 Booking Workflow
1. User browses events on the Homepage or User Dashboard and opens an Event Details page.
2. User selects an event date/time slot, chooses seats across `Premium`, `VIP`, or `Regular` tiers, and enters attendee details.
3. User clicks **Send OTP & Continue**, receives a 6-digit Email OTP, and verifies it to submit the booking (`pending` status, with seats atomically reserved to prevent overbooking or duplicate bookings).
4. Admin reviews the request in the Admin Dashboard and **Approves** (`Paid` or `Unpaid`) or **Rejects** (automatically restoring seats).
5. Upon confirmation, the user receives an automated confirmation email with an attached PDF e-ticket and can also download the PDF from **My Bookings**.

### 📊 Admin Functionality
- **Live Analytics**: Real-time KPIs for **Total Events**, **Pending Bookings**, **Confirmed Bookings**, **Total Revenue**, and **Paid Clients**.
- **Event CRUD**: Create, edit, and delete events with multi-day recurring slots and custom seat-type pricing.
- **Booking & Payment Controls**: Approve (`Paid` / `Unpaid`), Reject (restores reserved seats), and toggle payment status (`Mark as Paid` / `Mark as Not Paid`).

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

## 📡 API Documentation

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

### 4. Run Frontend & Backend Locally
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

## 📁 Project Structure

```text
Eventora-MERN-main/
├── client/                  # React + Vite + Tailwind CSS frontend
│   ├── src/
│   │   ├── components/      # Navbar, Footer
│   │   ├── context/         # AuthContext, ToastContext
│   │   ├── pages/           # Home, EventDetail, BookingPage, UserDashboard, AdminDashboard, etc.
│   │   └── utils/           # Axios instance, slot formatters
│   ├── vercel.json          # Vercel SPA routing config
│   └── .env.example
├── docs/
│   └── screenshots/         # Local development screenshots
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
├── render.yaml              # Render backend deployment blueprint
└── README.md
```

---

## 🔮 Future Improvements
- Live cloud deployment on Render (backend) + Vercel (frontend) with MongoDB Atlas.
- Real-time seat lock updates via WebSockets (`Socket.io`).
- QR code ticket check-in scanner for event organizers at venue gates.
- Automated unit and integration test suite with Jest & Supertest.

---

## 👨‍💻 About the Developer

- **Name**: Shahil Kumar
- **Role**: Full-Stack MERN Stack Developer
- **GitHub**: [https://github.com/kumarshahial-pixel](https://github.com/kumarshahial-pixel)
- **Email**: [kumarshahial@gmail.com](mailto:kumarshahial@gmail.com)
- **Mobile**: 7482933897

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).
