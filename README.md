# Master Jii Academy — Website & LMS

**Master Jii Academy** — *Excel with Excellence*

Production website for [masterjii.com](https://masterjii.com) with an integrated **Learning Management System (LMS)** added as a separate module. The public marketing site (Home, About, Classes, Contact) is unchanged; all LMS features live under `/lms`.

---

## Project structure

```
masterjii/
├── src/                    # React frontend (Vite + TypeScript + Tailwind)
│   ├── pages/              # Public website pages (unchanged)
│   ├── components/         # Public site components (unchanged)
│   └── lms/                # LMS module (new — isolated from public site)
│       ├── api/            # API client
│       ├── components/     # LMS layout, auth shell
│       ├── context/        # Auth state
│       ├── pages/          # Student & admin pages
│       └── LmsApp.tsx      # LMS router
├── server/                 # LMS backend (Express + SQLite)
│   ├── src/
│   │   ├── routes/         # auth, student, admin, payments, files
│   │   ├── db.js           # Schema & connection
│   │   └── index.js
│   ├── data/               # SQLite database (created at runtime)
│   └── uploads/            # Course videos, PDFs, resources
└── dist/                   # Production build output
```

---

## Features

### Public website (existing — preserved)
- Home, About, Classes, Contact
- Original design, routing, and behaviour unchanged

### LMS (new module at `/#/lms/...`)

| Area | Features |
|------|----------|
| **Student auth** | Register, login, forgot/reset password, JWT sessions |
| **Student dashboard** | Purchased courses, progress tracking, lesson viewer |
| **Course catalog** | Browse published courses, buy/enroll |
| **Payments** | Razorpay integration + dev mock mode when keys unset |
| **Admin panel** | Students, courses, modules, lessons, uploads, payments |

### Roles
- **Student** — access only enrolled courses
- **Admin** — full platform management

---

## Quick start

### Prerequisites
- Node.js 18+
- npm

### 1. Install dependencies

```bash
# Frontend
npm install

# Backend
cd server && npm install && cd ..
```

### 2. Configure backend

```bash
cp server/.env.example server/.env
```

Edit `server/.env` — at minimum set a strong `JWT_SECRET`. For live payments, add Razorpay keys from [dashboard.razorpay.com](https://dashboard.razorpay.com).

### 3. Seed database (admin + sample course)

```bash
npm run seed
```

Default admin:
- **Email:** `admin@masterjii.com`
- **Password:** `Admin@123`

Change these in `server/.env` before seeding on a fresh database.

### 4. Run development

**Terminal 1 — API:**
```bash
npm run dev:api
```

**Terminal 2 — Frontend:**
```bash
npm run dev
```

Or both together:
```bash
npm run dev:all
```

- Website: http://localhost:5173
- LMS login: http://localhost:5173/#/lms/login
- Admin: http://localhost:5173/#/lms/admin
- API health: http://localhost:3001/api/health

---

## LMS URLs

| URL | Description |
|-----|-------------|
| `/#/lms/login` | Student / admin login |
| `/#/lms/register` | Student registration |
| `/#/lms/forgot-password` | Password reset request |
| `/#/lms/dashboard` | Student dashboard |
| `/#/lms/catalog` | Browse courses |
| `/#/lms/checkout/:courseId` | Purchase course |
| `/#/lms/admin` | Admin overview |
| `/#/lms/admin/students` | Manage students |
| `/#/lms/admin/courses` | Manage courses & content |
| `/#/lms/admin/payments` | Payments & enrollments |

The public navbar does **not** link to LMS pages by design — share LMS URLs directly or add links later without changing existing pages.

---

## API overview

Base URL: `http://localhost:3001/api` (proxied as `/api` in dev)

| Endpoint | Description |
|----------|-------------|
| `POST /auth/register` | Student signup |
| `POST /auth/login` | Login |
| `POST /auth/forgot-password` | Request reset token |
| `POST /auth/reset-password` | Set new password |
| `GET /auth/me` | Current user |
| `GET /student/catalog` | Published courses |
| `GET /student/my-courses` | Enrolled courses |
| `GET /student/courses/:id` | Course content (if enrolled) |
| `POST /payments/create-order` | Start checkout |
| `POST /payments/verify` | Confirm payment & enroll |
| `GET /admin/*` | Admin CRUD (requires admin role) |

Authenticated requests: `Authorization: Bearer <token>`

---

## Payments

1. Set `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` in `server/.env`
2. Students use **Buy Now** on a course → Razorpay checkout
3. On success, enrollment is created automatically

**Development:** If Razorpay keys are empty, checkout uses **mock payment** — click Pay and the order is verified without real charges.

---

## Production build

```bash
npm run build
```

Serve `dist/` with your web server. Run the API separately (e.g. PM2, Docker) and proxy `/api` to the Node server.

```bash
cd server && npm start
```

Ensure `server/data/` and `server/uploads/` are writable and persisted.

---

## Database entities

- `users` — students & admins
- `courses` — title, price, published flag
- `modules` — course sections
- `lessons` — video, PDF, notes, resources
- `enrollments` — student ↔ course
- `lesson_progress` — completion tracking
- `orders` — payment history

---

## Security notes

- Change `JWT_SECRET` and admin password before production
- Use HTTPS in production
- Store Razorpay secrets only on the server
- Uploaded files require authentication (enrolled students or admin)

---

## Tech stack

| Layer | Stack |
|-------|--------|
| Frontend | React 19, TypeScript, Vite, Tailwind CSS, React Router |
| Backend | Node.js, Express 5, SQLite (better-sqlite3) |
| Auth | JWT, bcrypt |
| Payments | Razorpay |
| Uploads | Multer |

---

## License

Private — Master Jii Academy
