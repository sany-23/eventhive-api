# 🎉 EventHive API

A scalable, modular RESTful backend for managing community events, ticket reservations with real-time seat-count inventory, and role-based event organization built with **Express 5**, **TypeScript**, and **PostgreSQL** (`pg`).

## 🔗 Submission Links

- **Github Repo Link:** [https://github.com/sany-23/eventhive-api](https://github.com/sany-23/eventhive-api)
- **Live Deployment URL:** [https://eventhive-api-sage.vercel.app/](https://eventhive-api-sage.vercel.app/)
- **Interview Video Links:**
  - [Role-Based Authorization](https://drive.google.com/file/d/1gqPn5NzKedQ4ES-VvbHNm1FMw50FeEp-/view)
  - [Database Connection Pooling](https://drive.google.com/file/d/1BzmUIHJPbGey9voXPpH-PdbZhhgBBa3N/view)
---

## 🛠️ Technology Stack

- **Runtime:** Node.js (LTS 22.x / 24.x)
- **Language:** TypeScript (`strict: true`)
- **Framework:** Express.js 5.x (feature-based modular layered architecture: `route` → `controller` → `service`)
- **Database:** PostgreSQL using native `pg` (`Pool`) with parameterized raw SQL queries (no ORM)
- **Authentication:** `jsonwebtoken` (JWT) & `bcrypt` (10 salt rounds)
- **Validation:** `zod` via reusable request validation middleware
- **Error Handling:** Centralized error-handling middleware with custom `AppError` class
- **Logging:** Custom file-based request logger writing to `logger.txt`

---

## 📂 Project Structure

```text
eventhive-api/
├── package.json
├── package-lock.json
├── README.md
├── tsconfig.json
├── tsup.config.ts                  # tsup bundler configuration
├── vercel.json                     # Vercel serverless routing & build config
└── src/
    ├── app.ts                      # Express app & middleware pipeline
    ├── server.ts                   # Server bootstrap, DB init & Vercel export
    ├── config/
    │   └── index.ts                # Environment variables loader
    ├── db/
    │   └── index.ts                # PostgreSQL pool & schema initialization
    ├── middleware/
    │   ├── auth.ts                 # JWT verification & RBAC middleware
    │   ├── globalErrorHandler.ts   # Centralized 4-arg error handler
    │   ├── index.d.ts              # Express Request type augmentation
    │   ├── logger.ts               # File-based request logger
    │   └── validateRequest.ts      # Zod validation middleware
    ├── modules/
    │   ├── auth/
    │   │   ├── auth.controller.ts
    │   │   ├── auth.interface.ts
    │   │   ├── auth.route.ts
    │   │   ├── auth.service.ts
    │   │   └── auth.validation.ts
    │   ├── bookings/
    │   │   ├── booking.controller.ts
    │   │   ├── booking.interface.ts
    │   │   ├── booking.route.ts
    │   │   ├── booking.service.ts
    │   │   └── booking.validation.ts
    │   └── events/
    │       ├── event.controller.ts
    │       ├── event.interface.ts
    │       ├── event.route.ts
    │       ├── event.service.ts
    │       └── event.validation.ts
    ├── types/
    │   └── index.ts                # Role & booking status constants/types
    └── utils/
        ├── AppError.ts             # Custom operational error class
        └── sendResponse.ts         # Type-safe JSON response helper
```

---

## ⚙️ Setup Instructions

### 1. Clone the repository
```bash
git clone <your-repo-url>
cd eventhive-api
```

### 2. Install dependencies
```bash
npm install
```

### 3. Configure environment variables
Copy `.env.example` to `.env` and fill in your values:
```env
PORT=5000
DATABASE_URL="postgresql://username:password@localhost:5432/eventhive"
JWT_SECRET="replace-with-a-strong-random-secret"
JWT_EXPIRES_IN="7d"
```

### 4. Run the application
- **Development (watch mode):**
  ```bash
  npm run dev
  ```
- **Typecheck:**
  ```bash
  npm run typecheck
  ```
- **Build for production:**
  ```bash
  npm run build
  ```
- **Start production server:**
  ```bash
  npm start
  ```

The server automatically creates the required PostgreSQL tables (`users`, `events`, `bookings`) with all `CHECK`, `UNIQUE`, `NOT NULL`, and foreign key constraints on startup.

---

## 🗄️ Database Schema Overview

- **`users`**: `id`, `name`, `email` (unique), `password` (hashed, never returned), `role` (`attendee` | `organizer`, default `attendee`), `created_at`, `updated_at`
- **`events`**: `id`, `title`, `description`, `category`, `date`, `location`, `total_seats` (> 0), `available_seats` (0..`total_seats`), `price` (>= 0, `NUMERIC(12,2)`), `organizer_id` (FK → `users.id`), `created_at`, `updated_at`
- **`bookings`**: `id`, `event_id` (FK → `events.id` `ON DELETE CASCADE`), `attendee_id` (FK → `users.id`), `tickets_booked` (> 0), `total_price` (`NUMERIC(12,2)`), `status` (`confirmed` | `cancelled`, default `confirmed`), `created_at`, `updated_at`

---

## 🔐 Authentication Header

All protected endpoints accept the JWT in either format:
- `Authorization: Bearer <JWT_TOKEN>`
- `Authorization: <JWT_TOKEN>`

---

## 🌐 API Endpoints Reference

Base URL: `http://localhost:5000/api/v1`

### Health Check
- **`GET /`** — Public  
  Returns `200 OK` with `{ "success": true, "message": "EventHive API is running", "data": null }`.

---


- **Errors:** `400` invalid id / event already passed · `401` · `403` booking belongs to another user · `404` booking not found · `409` already cancelled
