# Nurse Self-Care Tracker

> **You carry everyone. This is for you.**

A warm, mobile-first daily companion for nurses — built for shift workers, rotating schedules, and the emotional weight of clinical care. Not a sterile checklist. A personal sanctuary in the browser.

**Live repo:** [github.com/edelessa/nurse-self-care-tracker](https://github.com/edelessa/nurse-self-care-tracker)

---

## Table of Contents

- [What This App Is](#what-this-app-is)
- [What's Implemented](#whats-implemented)
- [How It Works](#how-it-works)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [API Reference](#api-reference)
- [Design](#design)
- [Roadmap & TODO](#roadmap--todo)

---

## What This App Is

Most wellness apps feel designed for gym-goers or corporate HR. This one is built for the texture of nursing:

- The moral weight of patient loss
- 12-hour shifts on your feet
- The guilt of struggling when you're "supposed to be the strong one"
- Rotating shifts that destroy sleep and social life

The tone is warm, human, and non-judgmental. It celebrates small wins — never guilt-trips.

**Target users:** Nurses at Mayo Clinic, Olmsted Medical, Rochester hospitals, night-shift workers, travel nurses, nursing students, and any healthcare worker in high-stress roles.

---

## What's Implemented

### Authentication (PostgreSQL + Express)

| Feature | Status | Notes |
|---------|--------|-------|
| User registration | ✅ Done | Username, email, password |
| User login | ✅ Done | Email **or** username + password |
| JWT sessions | ✅ Done | 7-day token, stored in browser |
| Password hashing | ✅ Done | bcrypt (10 rounds) |
| Welcome email on register | ✅ Done | Sends username, email, password |
| Sign-in notification email | ✅ Done | Sent on each login |
| Log out | ✅ Done | Header button |
| Protected routes | ✅ Done | Must sign in before app access |

### Onboarding

| Feature | Status | Notes |
|---------|--------|-------|
| "Your why" prompt | ✅ Done | Shown on Hard Day Mode |
| Display name | ✅ Done | Pre-filled from username |
| One-time flow | ✅ Done | Runs after first registration |

### Core Wellness Features

| Feature | Route | Status | Notes |
|---------|-------|--------|-------|
| **Shift Check-In** | `/check-in` | ✅ Done | Energy slider (1–10), feeling word, optional carry-over from last shift |
| **Burnout Pulse** | `/burnout` | ✅ Done | 5 questions → weather metaphor (stormy / cloudy / partly sunny / clear) |
| **Micro Self-Care Menu** | `/self-care` | ✅ Done | 5 / 15 / 30+ minute suggestions |
| **Gratitude & Wins Log** | `/journal` | ✅ Done | Categories: patient moment, colleague, personal win, human moment |
| **Sleep & Recovery** | `/sleep` | ✅ Done | Hours, shift type, recovery score + Recharts trend |
| **Hard Day Mode** | `/hard-day` | ✅ Done | Compassionate message, 5-step grounding, vent space (not saved) |
| **Monthly Summary** | `/summary` | ✅ Done | Stats, energy chart, PDF export via jsPDF |

### UI & UX

| Feature | Status | Notes |
|---------|--------|-------|
| Mobile-first layout | ✅ Done | Bottom navigation |
| Dark mode | ✅ Done | Toggle in header (night-shift friendly) |
| Streak tracking | ✅ Done | Quiet acknowledgment, not gamified |
| Gentle animations | ✅ Done | Framer Motion |
| Design system | ✅ Done | Dusty rose, sage, ivory, soft slate |

### Data & Privacy (Current State)

| Data | Where Stored |
|------|--------------|
| User accounts (username, email, password hash) | **PostgreSQL** |
| JWT auth token | Browser `localStorage` (`nurse-auth`) |
| Wellness logs (check-ins, journal, sleep, etc.) | Browser `localStorage` (`nurse-self-care-storage`) |
| Hard Day vent text | **Not saved** — cleared on release |

> **Important:** Wellness data is currently **per-device only**. Logging in on a new browser does not sync your check-ins or journal yet. See [Roadmap](#roadmap--todo).

---

## How It Works

### Application Flow

```
Register / Login
      ↓
  Onboarding (your "why")
      ↓
  Home Dashboard
      ↓
  Feature pages (check-in, journal, sleep, etc.)
```

### Architecture

```
┌─────────────────────────────────────────────────────────┐
│                     Browser (React)                      │
│  ┌─────────────┐  ┌──────────────┐  ┌─────────────────┐ │
│  │ Auth Store  │  │  App Store   │  │  React Router   │ │
│  │ (Zustand)   │  │  (Zustand)   │  │  (client routes)│ │
│  └──────┬──────┘  └──────┬───────┘  └─────────────────┘ │
│         │ localStorage    │ localStorage                  │
└─────────┼─────────────────┼───────────────────────────────┘
          │ JWT Bearer      │ (wellness data stays local)
          ▼                 │
┌─────────────────────────────────────────────────────────┐
│              Express API  (port 3001)                    │
│  POST /api/auth/register  ·  login  ·  GET /me          │
└──────────────────────────┬──────────────────────────────┘
                           │
                           ▼
                  ┌─────────────────┐
                  │   PostgreSQL    │
                  │   users table   │
                  └─────────────────┘
```

### Request Flow (Registration Example)

1. User submits username, email, password on `/register`
2. Frontend calls `POST /api/auth/register` (proxied by Vite in dev)
3. Server validates input, hashes password with bcrypt
4. User row inserted into PostgreSQL `users` table
5. Welcome email sent via Nodemailer (or printed to console in dev)
6. JWT returned to frontend → stored in `localStorage`
7. User redirected to onboarding, then the main app

### Auth Gate Logic (`App.tsx`)

1. **Not authenticated** → only `/login` and `/register` accessible
2. **Authenticated, onboarding incomplete** → only `/onboarding`
3. **Authenticated + onboarded** → full app with bottom nav

### Streak Logic

- Incremented when user saves a check-in on a new calendar day
- Continues if yesterday had a check-in; resets if a day was skipped
- Displayed quietly in header — no badges or points yet

---

## Tech Stack

### Frontend

| Package | Purpose |
|---------|---------|
| React 19 | UI framework |
| TypeScript | Type safety |
| Vite 6 | Dev server & build |
| Tailwind CSS | Styling |
| Zustand | Global state + persistence |
| React Router 7 | Client-side routing |
| Framer Motion | Animations |
| Recharts | Sleep & mood charts |
| jsPDF | Monthly PDF export |

### Backend

| Package | Purpose |
|---------|---------|
| Express | HTTP API |
| PostgreSQL (`pg`) | User database |
| bcryptjs | Password hashing |
| jsonwebtoken | JWT auth |
| Nodemailer | Email (register + login notifications) |
| cors | Cross-origin for dev |
| dotenv | Environment config |

---

## Project Structure

```
nurse-self-care-tracker/
├── src/
│   ├── components/       # Layout, Card
│   ├── pages/            # One page per feature + auth
│   ├── store/
│   │   ├── useAppStore.ts    # Wellness data (localStorage)
│   │   └── useAuthStore.ts   # Auth state (localStorage + API)
│   ├── lib/api.ts        # Fetch wrapper for auth endpoints
│   ├── types/            # TypeScript interfaces
│   └── data/constants.ts # Questions, self-care menu, copy
├── server/
│   ├── index.js          # Express app + auth routes
│   ├── db.js             # PostgreSQL pool + table init
│   ├── email.js          # Nodemailer templates
│   ├── schema.sql        # DB schema (for Postico)
│   └── .env.example      # Server env template
├── public/
├── index.html
├── vite.config.ts        # Dev proxy: /api → localhost:3001
└── package.json
```

---

## Getting Started

### Prerequisites

- **Node.js 18+**
- **PostgreSQL** (Homebrew, Postgres.app, or Docker)
- **Postico** (optional — GUI for Postgres)

### 1. Clone & install

```bash
git clone https://github.com/edelessa/nurse-self-care-tracker.git
cd nurse-self-care-tracker
npm install
npm install --prefix server
```

### 2. Create the database

```bash
createdb nurse_self_care
# or in psql / Postico:
# CREATE DATABASE nurse_self_care;
```

**Postico connection (macOS Homebrew):**

| Field | Value |
|-------|-------|
| Host | `localhost` |
| Port | `5432` |
| User | your Mac username (e.g. `edel`) |
| Password | usually blank |
| Database | `nurse_self_care` |

Run `server/schema.sql` in Postico, or let the server auto-create tables on start.

### 3. Configure server environment

```bash
cp server/.env.example server/.env
```

Edit `server/.env`:

```env
DATABASE_URL=postgresql://YOUR_MAC_USERNAME@localhost:5432/nurse_self_care
JWT_SECRET=change-this-to-a-long-random-string
APP_URL=http://localhost:5173
```

### 4. Run (two terminals)

**Terminal 1 — API:**
```bash
npm run dev:server
```
Expected: `API running on http://localhost:3001`

**Terminal 2 — Frontend:**
```bash
npm run dev
```
Open http://localhost:5173

### 5. Production build

```bash
npm run build
npm run start --prefix server
# Serve dist/ with any static host (Vercel, Netlify, etc.)
```

---

## Environment Variables

### Server (`server/.env`)

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `JWT_SECRET` | Yes | Secret for signing JWTs |
| `APP_URL` | Yes | Frontend URL (for CORS + emails) |
| `PORT` | No | API port (default: `3001`) |
| `EMAIL_FROM` | No | Sender address for emails |
| `SMTP_HOST` | No | e.g. `smtp.gmail.com` |
| `SMTP_PORT` | No | e.g. `587` |
| `SMTP_USER` | No | Email username |
| `SMTP_PASS` | No | App password |

Without SMTP configured, emails print to the **server terminal** (fine for local dev).

---

## API Reference

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/api/health` | No | Health check |
| `POST` | `/api/auth/register` | No | Create account |
| `POST` | `/api/auth/login` | No | Sign in |
| `GET` | `/api/auth/me` | Bearer JWT | Get current user |

### Register body
```json
{ "username": "nurse_jane", "email": "jane@example.com", "password": "secret123" }
```

### Login body
```json
{ "login": "jane@example.com", "password": "secret123" }
```
(`login` accepts email or username)

---

## Design

| Element | Direction |
|---------|-----------|
| Palette | Dusty rose, sage green, warm ivory, soft slate |
| Headings | Cormorant Garamond (serif, journal feel) |
| UI text | Source Sans 3 |
| Animations | Slow, breathing-paced (Framer Motion) |
| Dark mode | Essential for night-shift nurses |
| Layout | Mobile-first, bottom tab navigation |

---

## Roadmap & TODO

### Phase 1 — Data & Auth (High Priority)

- [ ] **Sync wellness data to PostgreSQL per user** — check-ins, journal, sleep, burnout pulses should follow the account, not stay on one device
- [ ] **Password reset flow** — forgot password email + token
- [ ] **Change password** — in-app settings
- [ ] **Stop emailing plaintext passwords** — send welcome email without password; use reset link instead (security)
- [ ] **Email verification** — confirm email before full access
- [ ] **Session refresh** — silent token renewal before 7-day expiry

### Phase 2 — Core Feature Polish

- [ ] **Richer self-care content** — guided breathing timer, audio body scan, stretch animations
- [ ] **Burnout mood landscape visual** — illustrated weather scene instead of emoji only
- [ ] **Shift pattern detection** — "3 nights in a row" alerts with tailored recovery tips
- [ ] **Hard Day Mode** — optional anonymous peer support wall (moderated, no PHI)
- [ ] **Gratitude log search & filters** — find entries by category or date
- [ ] **Export / import JSON backup** — move data between devices without full backend sync

### Phase 3 — Streaks & Reflection

- [ ] **Monthly reflection summary** — auto-generated narrative ("Your month in moods, wins, and growth")
- [ ] **Seasonal badges** — subtle, elegant acknowledgments (not infantilizing)
- [ ] **Weekly email digest** — optional, opt-in summary
- [ ] **Improved PDF report** — charts, weather history, top gratitude entries

### Phase 4 — Premium & Monetization

- [ ] **Free tier** — shift check-in, micro self-care, basic log (current scope)
- [ ] **Premium ($4.99/mo or $39/yr)** — full burnout pulse, sleep tracker, hard day mode, monthly report, themes
- [ ] **Unit license ($99–$299/yr)** — hospital buys access for whole team
- [ ] **Stripe integration** — subscription billing
- [ ] **Premium feature gating** — `isPremium` flag exists in store, not wired yet

### Phase 5 — Deployment & DevOps

- [ ] **Deploy frontend to Vercel**
- [ ] **Deploy API** — Railway, Render, or Fly.io
- [ ] **Managed PostgreSQL** — Neon, Supabase, or Railway Postgres
- [ ] **Production SMTP** — SendGrid, Resend, or AWS SES
- [ ] **CI/CD** — GitHub Actions for lint, build, test
- [ ] **Environment-specific configs** — dev / staging / prod

### Phase 6 — Mobile & Accessibility

- [ ] **PWA support** — installable on phone, offline check-in queue
- [ ] **Push notifications** — gentle shift check-in reminders (opt-in)
- [ ] **WCAG accessibility audit** — screen reader, contrast, keyboard nav
- [ ] **Haptic feedback** — on mobile for check-in completion

### Phase 7 — Rochester Launch & Community

- [ ] **Rochester-specific content** — local trail suggestions, hospital shift tips
- [ ] **Landing page** — marketing site separate from app
- [ ] **Privacy policy & terms** — required before public launch
- [ ] **HIPAA awareness review** — ensure no PHI is collected; document data handling for hospital buyers

---

## Known Limitations

1. **Wellness data is local-only** — clearing browser data loses check-ins and journal entries
2. **No password reset** — users cannot recover accounts yet
3. **Welcome email includes plaintext password** — acceptable for MVP, not production-ready
4. **No tests** — unit or integration tests not yet written
5. **Single `users` table** — no wellness tables in Postgres yet

---

## Git Tips (macOS)

If `git push` crashes with a `_curl_global_trace` error, use Apple Git:

```bash
/usr/bin/git push
```

Or add to `~/.zshrc`:

```bash
export DYLD_LIBRARY_PATH="/opt/homebrew/opt/curl/lib:$DYLD_LIBRARY_PATH"
```

---

## License

Private project — all rights reserved unless otherwise specified.

---

*Built with care for the people who care for everyone else.*
