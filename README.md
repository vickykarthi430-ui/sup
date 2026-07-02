# User Information Management System

A full-stack CRUD application for managing user records: login, create, view,
edit, and delete submissions. React (Vite) frontend, Express backend, Supabase
(PostgreSQL) database.

```
project/
├── backend/            Express API (Node.js + Supabase SDK)
│   ├── config/supabase.js
│   ├── middleware/      auth + error handling
│   ├── routes/          auth.js, users.js, submissions.js
│   ├── scripts/         hashPassword.js (bcrypt seed helper)
│   ├── server.js
│   ├── package.json
│   └── .env.example
├── frontend/            React + Vite SPA
│   └── src/
│       ├── components/  Layout, ProtectedRoute, SubmissionForm, ConfirmModal...
│       ├── pages/       Login, Dashboard, FormSubmission, ViewRecords
│       ├── services/    api.js, authService.js, submissionService.js
│       ├── context/     AuthContext.jsx
│       ├── App.jsx
│       └── main.jsx
├── database/
│   └── schema.sql       Supabase table definitions + seed data
└── README.md
```

---

## 1. Prerequisites

- Node.js 18+
- A free [Supabase](https://supabase.com) project
- npm

---

## 2. Set up Supabase

1. Create a new project at [supabase.com](https://supabase.com/dashboard).
2. Open **SQL Editor** → **New query**, paste the contents of
   [`database/schema.sql`](./database/schema.sql), and run it. This creates
   the `users` and `submissions` tables, enables Row Level Security with
   policies for the backend's usage pattern, and seeds:
   - one login user: `username: admin`, `password: Admin@123`
   - two sample submission records
3. Go to **Project Settings → API** and copy:
   - `Project URL` → `SUPABASE_URL`
   - `anon public` key → `SUPABASE_ANON_KEY`
4. (Recommended) Replace the plain-text seed password with a bcrypt hash —
   see [Password hashing](#password-hashing) below.

---

## 3. Run the backend locally

```bash
cd backend
npm install
cp .env.example .env
# edit .env and fill in SUPABASE_URL, SUPABASE_ANON_KEY, SESSION_SECRET
npm run dev        # nodemon, auto-restarts on changes
# or: npm start
```

The API starts on `http://localhost:5000`. Check `GET /api/health` to confirm
it's running.

### Environment variables (`backend/.env`)

| Variable            | Description                                              |
|---------------------|------------------------------------------------------------|
| `SUPABASE_URL`       | Your Supabase project URL                                 |
| `SUPABASE_ANON_KEY`  | Your Supabase anon/public API key                          |
| `PORT`               | Port the Express server listens on (default `5000`)        |
| `NODE_ENV`           | `development` or `production`                              |
| `CLIENT_ORIGIN`      | Comma-separated list of allowed frontend origins (CORS)    |
| `SESSION_SECRET`     | Random string used to sign login session tokens             |

---

## 4. Run the frontend locally

```bash
cd frontend
npm install
cp .env.example .env
# edit .env if your backend isn't on http://localhost:5000
npm run dev
```

Open `http://localhost:5173`. Log in with `admin` / `Admin@123` (or whatever
you seeded).

### Environment variables (`frontend/.env`)

| Variable              | Description                       |
|-----------------------|------------------------------------|
| `VITE_API_BASE_URL`   | Base URL of the backend API        |

---

## 5. Authentication model

- `POST /api/auth/login` checks the submitted `username`/`password` against
  the Supabase `users` table (bcrypt-hash aware, with a plain-text fallback
  for quick local testing).
- On success, the backend returns a compact **signed session token**
  (HMAC-SHA256 over a JSON payload, no external JWT dependency) with an
  8‑hour expiry.
- The frontend stores this token + basic user info in `localStorage` and
  sends it as `Authorization: Bearer <token>` on every request via an Axios
  interceptor.
- `middleware/requireAuth.js` verifies the token's signature and expiry on
  every `/api/submissions/*` and `/api/users` request, returning `401` if
  invalid — the frontend's Axios response interceptor catches `401`s, clears
  `localStorage`, and redirects to `/login`.
- `ProtectedRoute` also guards client-side routes so unauthenticated users
  are redirected before any protected page renders.

### Password hashing

The seed script inserts a plain-text password so the app works immediately.
For anything beyond local testing, generate a bcrypt hash and store that
instead:

```bash
cd backend
npm install
node scripts/hashPassword.js "YourNewPassword123"
```

Copy the printed hash and run in Supabase's SQL editor:

```sql
update public.users set password = '<paste hash here>' where username = 'admin';
```

The login route automatically detects bcrypt hashes (`$2a$`/`$2b$` prefix)
and verifies with `bcrypt.compare`.

---

## 6. API reference

Base path: `/api`

| Method | Endpoint             | Auth required | Description                          |
|--------|-----------------------|:---:|----------------------------------------|
| POST   | `/auth/login`          | –  | Validate credentials, return a session token |
| GET    | `/auth/me`             | ✅ | Verify the current token / get session user  |
| GET    | `/users`               | ✅ | List app users (optional endpoint)     |
| GET    | `/submissions`         | ✅ | List records (`?search=&page=&limit=`) |
| GET    | `/submissions/:id`     | ✅ | Get a single record                    |
| POST   | `/submissions`         | ✅ | Create a record                        |
| PUT    | `/submissions/:id`     | ✅ | Update a record                        |
| DELETE | `/submissions/:id`     | ✅ | Delete a record                        |

All responses are JSON of the shape `{ success, message?, data?, errors? }`.
Validation failures return `422` with a field-keyed `errors` object.

---

## 7. Deployment

### Supabase (database)
Already hosted once you complete [step 2](#2-set-up-supabase) — no further
action needed. Just make sure your production backend uses the same
`SUPABASE_URL` / `SUPABASE_ANON_KEY`.

### Backend → Render
1. Push this repo to GitHub.
2. In [Render](https://render.com), click **New → Web Service**, connect the
   repo, and set:
   - **Root Directory**: `backend`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - (A `backend/render.yaml` blueprint is included if you prefer
     **New → Blueprint**.)
3. Add environment variables in the Render dashboard: `SUPABASE_URL`,
   `SUPABASE_ANON_KEY`, `SESSION_SECRET`, `CLIENT_ORIGIN` (your Netlify URL,
   added after step below — you can update it later), `NODE_ENV=production`.
4. Deploy. Note the resulting URL, e.g. `https://uims-backend.onrender.com`.

### Frontend → Netlify
1. In [Netlify](https://app.netlify.com), click **Add new site → Import an
   existing project**, connect the repo, and set:
   - **Base directory**: `frontend`
   - **Build command**: `npm run build`
   - **Publish directory**: `frontend/dist`
   - (`frontend/netlify.toml` and `public/_redirects` already configure the
     SPA fallback so client-side routes like `/submissions` work on refresh.)
2. Add environment variable: `VITE_API_BASE_URL` = your Render backend URL
   (e.g. `https://uims-backend.onrender.com`).
3. Deploy. Note the resulting URL, e.g. `https://uims-app.netlify.app`.
4. Go back to Render and set `CLIENT_ORIGIN` to include that Netlify URL,
   then redeploy the backend so CORS allows it.

---

## 8. Tech stack summary

**Frontend:** React 18, React Router DOM, Axios, Bootstrap (grid/reset) with
a custom design system, Vite.

**Backend:** Node.js, Express.js, Supabase JS SDK, dotenv, cors, helmet,
morgan, express-rate-limit, bcryptjs.

**Database:** Supabase (PostgreSQL) with Row Level Security enabled.

---

## 9. Default login (after running `schema.sql`)

```
username: admin
password: Admin@123
```

Change or hash this before deploying anywhere real users can reach it.
"# sup" 
