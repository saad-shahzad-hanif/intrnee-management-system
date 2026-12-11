# 🌉 InternBridge

### AI-Powered Internship Management System
[![Demo video]](https://drive.google.com/file/d/1GejiOdYtysSCx1zFyEU7wLpdRt-Qf0zn/view?usp=sharing)

> **Bridging Interns, Companies and Universities through AI.**

![React](https://img.shields.io/badge/Frontend-React%2018-61DAFB?logo=react&logoColor=white)
![Node](https://img.shields.io/badge/Backend-Node.js%20%2B%20Express-339933?logo=node.js&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/Database-PostgreSQL-4169E1?logo=postgresql&logoColor=white)
![Prisma](https://img.shields.io/badge/ORM-Prisma-2D3748?logo=prisma&logoColor=white)
![n8n](https://img.shields.io/badge/Automation-n8n-EA4B71)
![Gemini](https://img.shields.io/badge/AI-Google%20Gemini-4285F4?logo=google&logoColor=white)
![Status](https://img.shields.io/badge/Status-Final%20Year%20Project-0F6E56)

A Final Year Project (FYP) by Software Engineering students at **The Superior University Lahore, Faisalabad Campus** · Session 2022–2026 · FYP ID: `SUF-BSSE-F22-D-02`

---

## 📖 Table of Contents

1. [What is InternBridge?](#-what-is-internbridge)
2. [The Problem We Solve](#-the-problem-we-solve)
3. [The Three Portals](#-the-three-portals)
4. [Six Unique Features](#-six-unique-features)
5. [How the System Works](#-how-the-system-works)
6. [Tech Stack](#-tech-stack)
7. [Project Structure](#-project-structure)
8. [Run It on Your Computer](#-run-it-on-your-computer)
9. [Environment Variables](#-environment-variables)
10. [Setting Up the AI Automation (n8n)](#-setting-up-the-ai-automation-n8n)
11. [Deployment Guide](#-deployment-guide)
12. [API Overview](#-api-overview)
13. [Database Overview](#-database-overview)
14. [Testing](#-testing)
15. [Troubleshooting](#-troubleshooting)
16. [UN Sustainable Development Goals](#-un-sustainable-development-goals)
17. [Future Improvements](#-future-improvements)
18. [Team](#-team)

---

## 🎯 What is InternBridge?

InternBridge is a **web application that manages a university internship from start to finish.**

Think of it as one shared workspace where three people meet:

| Person | Who they are | What they get |
|---|---|---|
| 🎓 **Internee** | The student doing the internship | A simple place to check in, write logs, see tasks, and get a certificate |
| 🏢 **Industry Coach** | The professional supervising the student at the software house | Tools to assign tasks, review work, and evaluate the intern |
| 🏛️ **University Supervisor** | The faculty member watching over all students | One dashboard showing how every intern is doing |

Instead of WhatsApp messages, paper forms and spreadsheets, everything happens in one place, and **AI quietly does the boring and difficult parts** (scoring CVs, spotting stressed students, sending emails).

---

## 😟 The Problem We Solve

We lived this problem ourselves during our own internship at a software house in Faisalabad.

- ❌ Attendance was written on paper — **anyone could fake it**
- ❌ Tasks were given verbally — **no record, no link to what the degree requires**
- ❌ Nobody noticed when a student was **stressed or burning out**
- ❌ Coaches screened 20+ CVs **by hand**
- ❌ Certificates and reports were typed **manually**, weeks after the internship ended
- ❌ The university had **no real-time view** of its students

**InternBridge fixes every one of these.**

---

## 👥 The Three Portals

After logging in, each user lands on their own dashboard based on their role.

### 🎓 Internee Portal
- Check in with **GPS attendance**
- Write a **daily log** with a mood indicator
- Manage tasks on a **Kanban board** (To Do → In Progress → Done)
- Upload a **CV** and receive an AI score
- Rate their coach **anonymously**
- **Download their PDF certificate**

### 🏢 Industry Coach Portal
- See an **AI-ranked list of CVs**
- **Assign tasks** and tag them with learning outcomes (CLO/PLO)
- Read daily logs and **give feedback**
- Submit **monthly evaluations**
- **Mark the internship complete**

### 🏛️ University Supervisor Portal
- **Cohort dashboard** showing every intern at a glance
- **CLO/PLO achievement matrix**
- **Burnout alerts** sent by the AI
- Review 360° evaluations and **approve certificates**
- **Export data to CSV** for HEC reporting

---

## ⭐ Six Unique Features

These are the things that make InternBridge different from platforms like Handshake or Internshala.

### 1. 📍 GPS-Forced Attendance
An internee can only check in if they are **within 200 metres** of the company office. The browser reads the student's location and the **Haversine formula** calculates the real distance between two GPS points. If you are 201 metres away, the button simply won't work.

### 2. 🎯 CLO/PLO Task Mapping
Every task a coach assigns can be tagged to the university's **Course Learning Outcomes (CLOs)** and **Program Learning Outcomes (PLOs)**. The university can finally *prove* that an internship contributed to the degree.

### 3. 🤖 AI Burnout Detector
Every **Sunday at 11 PM**, the system collects each intern's logs for the week and asks **Google Gemini** to analyse them for stress and disengagement. It returns a burnout score from 0 to 10. If the score is **7 or higher**, the supervisor is emailed automatically.

### 4. 📄 AI CV Ranking
When a student uploads a CV, **Gemini scores it from 0 to 100** and gives strengths, improvements, and a recommendation. Coaches see a ranked shortlist instead of reading every CV.

### 5. ⭐ 360° Evaluation & Health Score
Three people evaluate the internship: the **coach (40%)**, the **university (35%)** and the **internee (25%, anonymous)**. These combine into a single **Internship Health Score from 0 to 100**.

### 6. 🏆 Auto-Generated PDF Certificate
Once both the coach and the university approve, the internee can download a professional **A4 PDF certificate** with their name, company, learning outcomes and final score. No paperwork.

---

## 🔄 How the System Works

```
                        ┌──────────────────────────┐
                        │   Users (3 portals)      │
                        │ Internee · Coach · Univ. │
                        └────────────┬─────────────┘
                                     │  HTTPS
                                     ▼
                        ┌──────────────────────────┐
                        │  FRONTEND  (Vercel)      │
                        │  React 18 + Tailwind     │
                        └────────────┬─────────────┘
                                     │  REST API + JWT
                                     ▼
                        ┌──────────────────────────┐
                        │  BACKEND  (Render)       │
                        │  Node.js + Express       │
                        └───────┬──────────┬───────┘
                                │          │ webhooks
                     Prisma ORM │          ▼
                                │   ┌──────────────────────┐
                                │   │  n8n  (Railway)      │
                                │   │  AI workflows        │
                                │   └─────────┬────────────┘
                                ▼             │ prompts
                  ┌──────────────────┐        ▼
                  │ PostgreSQL       │   ┌──────────────┐
                  │ (Supabase)       │   │ Google Gemini│
                  └──────────────────┘   └──────────────┘
```

**In plain words:**
1. A user opens the website (served by **Vercel**).
2. The website talks to the **backend on Render** using a secure token (JWT).
3. The backend reads and writes data in the **PostgreSQL database on Supabase**.
4. For AI tasks, the backend pings **n8n on Railway**, which asks **Gemini** to think, then sends the answer back to the backend.

> 💡 **Why n8n?** It keeps the AI logic *separate* from the main app. If the AI is slow or down, attendance, logs, tasks and evaluations still work normally.

### The three n8n automations

| Workflow | Trigger | What it does |
|---|---|---|
| 📧 **Onboarding Email** | A new internee registers | Sends a welcome email to the intern and a notification to the coach |
| 📄 **CV AI Ranking** | An internee uploads a CV | Gemini scores the CV and the score is saved to the database |
| 🧠 **Burnout Detector** | Every Sunday, 11 PM | Gemini analyses weekly logs and emails the supervisor if risk is high |

---

## 🛠️ Tech Stack

| Layer | Technology | Why we chose it |
|---|---|---|
| **Frontend** | React 18, Vite, Tailwind CSS | Fast, component-based, easy to style |
| **Backend** | Node.js, Express.js | JavaScript on both sides keeps things simple |
| **Real-time** | Socket.io | Dashboards update instantly without refreshing |
| **Database** | PostgreSQL (Supabase) | Our data is highly relational |
| **ORM** | Prisma | Write JavaScript instead of raw SQL |
| **Auth** | JWT + bcrypt | Secure login and role-based access |
| **Automation** | n8n | Visual workflows for AI and email |
| **AI** | Google Gemini | Free tier, strong at structured JSON output |
| **PDF** | jsPDF | Certificate generation in the browser |
| **Hosting** | Vercel · Render · Railway | Free tiers, auto-deploy from GitHub |

---

## 📁 Project Structure

```
intrnee management system/
│
├── backend/                      ← Node.js + Express API
│   ├── prisma/
│   │   └── schema.prisma         ← Database blueprint (all tables)
│   ├── src/
│   │   ├── server.js             ← Starts the server
│   │   ├── controllers/          ← Business logic (auth, internee, coach...)
│   │   ├── routes/               ← URL endpoints
│   │   │   ├── authRoutes.js
│   │   │   ├── interneeRoutes.js
│   │   │   ├── coachRoutes.js
│   │   │   ├── universityRoutes.js
│   │   │   └── n8nRoutes.js      ← Talks to n8n workflows
│   │   ├── middleware/           ← JWT and role checks
│   │   └── prisma/client.js      ← Database connection
│   └── package.json
│
├── src/                          ← React frontend
│   ├── lib/api.ts                ← Axios setup (reads VITE_API_BASE_URL)
│   ├── pages/                    ← One page per screen
│   └── components/               ← Reusable UI pieces
│
├── n8n-workflows/                ← Importable workflow JSON files
├── index.html
├── vite.config.ts
├── vercel.json
└── README.md
```

---

## 💻 Run It on Your Computer

### What you need first
- **Node.js 18 or newer** → check with `node -v`
- **Git**
- A **PostgreSQL database** (a free [Supabase](https://supabase.com) project works perfectly)

### Step 1 — Get the code
```bash
git clone <your-repository-url>
cd "intrnee management system"
```

### Step 2 — Set up the backend
```bash
cd backend
npm install
```

Create a file called `.env` inside the `backend` folder (see [Environment Variables](#-environment-variables) below), then:

```bash
npx prisma generate        # creates the database client
npx prisma db push         # creates all the tables in your database
npm run dev                # starts the server on http://localhost:5000
```

Open **http://localhost:5000/health** in your browser. You should see:
```json
{ "status": "Server is running" }
```
✅ The backend is alive.

### Step 3 — Set up the frontend
Open a **second terminal**:
```bash
cd "intrnee management system"
npm install
npm run dev                # starts the site on http://localhost:5173
```

### Step 4 — Try it
Open **http://localhost:5173**, register an account for each of the three roles, and explore.

### Step 5 — Set the company location (for GPS attendance)
Open `src/pages/InterneeAttendancePage.tsx` and change these two constants to your company's real coordinates (right-click your office on Google Maps → copy the numbers):

```ts
const COMPANY_LAT = 31.5204;   // ← replace
const COMPANY_LNG = 74.3587;   // ← replace
```

---

## 🔐 Environment Variables

### Backend → `backend/.env` (locally) or the Render dashboard (live)

```env
# Database (from Supabase → Project Settings → Database)
DATABASE_URL="postgresql://USER:PASSWORD@HOST:6543/postgres?pgbouncer=true"

# Security
JWT_SECRET="put-a-long-random-string-here"

# Server
PORT=5000
NODE_ENV=development

# Frontend address (so CORS allows it)
FRONTEND_URL=http://localhost:5173

# n8n connection
N8N_WEBHOOK_BASE=https://your-n8n-service.up.railway.app
N8N_WEBHOOK_SECRET=internbridge-n8n-secret

# Who receives burnout alerts if no supervisor is found
FALLBACK_SUPERVISOR_EMAIL=you@example.com
```

### Frontend → Vercel dashboard (or `.env.local`)

```env
VITE_API_BASE_URL=https://your-backend.onrender.com/api
```

> ⚠️ **Never commit your `.env` file to GitHub.** It contains passwords and secrets. Make sure `.env` is listed in `.gitignore`.

---

## 🤖 Setting Up the AI Automation (n8n)

This is the part that gives InternBridge its "AI" label. Follow these steps once.

### 1. Get a free Gemini API key
Go to **[aistudio.google.com](https://aistudio.google.com)** → *Get API key* → create one.

### 2. Host n8n
Deploy the official `n8nio/n8n` Docker image on **Railway**. Copy the public URL Railway gives you — this is your `N8N_WEBHOOK_BASE`.

### 3. Import the three workflows
In n8n: **Workflows → ⋯ menu → Import from file**, then import:
- `Onboarding Email`
- `CV AI Ranking`
- `Burnout Detector (Weekly)`

### 4. Add your credentials
| Credential | Where to get it | Used by |
|---|---|---|
| **Google Gemini** | API key from step 1 | CV ranking, Burnout detector |
| **SMTP (Gmail)** | Gmail **App Password** (not your normal password) | All email nodes |

**Gmail SMTP settings:** host `smtp.gmail.com`, port `465`, SSL on, user = your Gmail, password = 16-character App Password. *(You must turn on 2-Step Verification in your Google account before App Passwords appear.)*

### 5. Point the workflows at your backend
In the **CV Ranking** and **Burnout** workflows, replace `YOUR_BACKEND_URL` with your Render backend URL in each HTTP Request node. Use the same secret in the `x-n8n-secret` header as your `N8N_WEBHOOK_SECRET`.

### 6. Switch each workflow to **Active** ✅
The top-right toggle must be green. Inactive workflows ignore all requests.

### 7. Test it
Send a test request to the onboarding webhook (use [hoppscotch.io](https://hoppscotch.io)):

```
POST  https://your-n8n.up.railway.app/webhook-test/onboarding
```
```json
{
  "interneeName": "Test User",
  "interneeEmail": "you@example.com",
  "companyName": "TechSoft",
  "coachName": "Sir Usman",
  "coachEmail": "you@example.com",
  "startDate": "May 2026"
}
```
If an email lands in your inbox, the whole chain works.

---

## 🚀 Deployment Guide

Three services, each with one job. **Do them in this order.**

### 1️⃣ Database → Supabase
Create a project, copy the **connection string**, and use it as `DATABASE_URL`.

### 2️⃣ Backend → Render
- New **Web Service** → connect your GitHub repo
- **Root directory:** `backend`
- **Build command:** `npm install && npx prisma generate`
- **Start command:** `node src/server.js`
- Add every variable from the [backend list](#backend--backendenv-locally-or-the-render-dashboard-live)
- Test: open `https://your-backend.onrender.com/health`

### 3️⃣ n8n → Railway
Covered in [the n8n section](#-setting-up-the-ai-automation-n8n).

### 4️⃣ Frontend → Vercel
- Import the repo
- **Root Directory:** `intrnee management system` *(the folder that holds `package.json` and `vite.config.ts`)*
- Framework: **Vite** (auto-detected)
- Add `VITE_API_BASE_URL` = `https://your-backend.onrender.com/api`
- Deploy

### 5️⃣ Connect them
Go back to Render and set `FRONTEND_URL` to your new Vercel address. Every `git push` to `main` now redeploys automatically.

> ℹ️ **Why not put the backend on Vercel too?** Vercel runs short-lived functions. Our Express server needs to stay running to hold database connections and serve Socket.io, so it lives on Render.

---

## 🔌 API Overview

All routes start with `/api`. Protected routes need the header `Authorization: Bearer <token>`.

| Area | Base path | Examples |
|---|---|---|
| Health check | `/health` | Is the server alive? |
| Authentication | `/api/auth` | Register, login, get current user, list coaches |
| Internee | `/api/internee` | Attendance, daily logs, tasks, CV upload, certificate |
| Coach | `/api/coach` | Assign tasks, review logs, evaluate interns |
| University | `/api/university` | Cohort dashboard, CLO matrix, approvals, CSV export |
| n8n (internal) | `/api/n8n` | Receives AI results. Protected by the `x-n8n-secret` header |

**How login works, step by step:**
1. User sends email + password to `/api/auth/login`
2. Backend checks the password against the **bcrypt hash** in the database
3. Backend creates a **JWT** containing the user's id and role
4. Frontend saves the token and sends it with every later request
5. Middleware reads the token on each request and checks the role

---

## 🗄️ Database Overview

PostgreSQL, managed through **Prisma**. Every relationship below is a **foreign key**.

| Table | What it stores |
|---|---|
| `User` | Everyone — the `role` field is `INTERNEE`, `COACH` or `UNIVERSITY` |
| `Task` | Tasks assigned by a coach to an internee |
| `DailyLog` | Daily work log, mood, and coach feedback |
| `Attendance` | Check-ins with GPS coordinates and status |
| `Evaluation` | Monthly evaluations given by the coach |
| `WeeklyReport` | Weekly progress summaries |
| `CVRecord` | Uploaded CV details plus the AI score and reasoning |
| `BurnoutSignal` | Weekly AI burnout results and alert flag |
| `Certificate` | Completion certificates and who approved them |
| `CoachRating` | Anonymous ratings of coaches by internees |
| `Notification` | In-app notifications |
| `CLO` | Course Learning Outcomes that tasks can be tagged with |

**Main relationships**
- One `User` → many `DailyLog`, `Attendance`, `Task` (one-to-many)
- One `User` → one `CVRecord` (one-to-one)
- `Task` links a **coach** (creator) to an **internee** (assignee)

To explore the schema visually: `cd backend && npx prisma studio`

---

## 🧪 Testing

We ran **271 test cases** across eight categories:

| Category | Tests | Result |
|---|---|---|
| Use case testing | 89 | 88 passed |
| Equivalence partitioning | 22 | all passed |
| Boundary value analysis | 26 | all passed |
| Data flow testing | 3 | all passed |
| Unit testing (Jest) | 95 | all passed |
| Integration testing | 20 | all passed |
| Performance testing (JMeter) | 8 | all passed |
| Stress testing | 8 | 6 passed |
| **Total** | **271** | **98.9% pass rate** |

The one use-case failure (an empty AI response crashing a workflow) was fixed by adding a null-check.

---

## 🩺 Troubleshooting

These are real problems we hit while building this. If something breaks, start here.

<details>
<summary><b>❌ Railway/Render shows "502 Bad Gateway" or "Application failed to respond"</b></summary>

The server is crashing on startup. Check the **deploy logs**, then verify:
- `backend/package.json` has **no** Git conflict markers (`<<<<<<<`, `=======`, `>>>>>>>`)
- There is only **one** `server.js`, inside `backend/src/`
- The server listens on all interfaces:
  ```js
  app.listen(process.env.PORT || 5000, "0.0.0.0")
  ```
- The start command is `node src/server.js`
- `DATABASE_URL` and `JWT_SECRET` are set
</details>

<details>
<summary><b>❌ Login/register works locally but not on Vercel</b></summary>

- `VITE_API_BASE_URL` must be set in Vercel and **end with `/api`**
- Redeploy Vercel after adding the variable
- Your backend must allow the Vercel domain in **CORS**
- Open DevTools (F12) → Network tab and confirm requests go to your backend URL, not `localhost`
</details>

<details>
<summary><b>❌ Prisma error: "@prisma/client did not initialize"</b></summary>

Run `npx prisma generate`. On Render, make sure the build command includes it.
</details>

<details>
<summary><b>❌ Onboarding email is never sent</b></summary>

- Is the n8n workflow toggled **Active**?
- Is `N8N_WEBHOOK_BASE` set on the backend, with **no** trailing path?
- Does the SMTP credential work? (Gmail needs an **App Password**.)
- Check n8n → **Executions** to see exactly which node failed
</details>

<details>
<summary><b>❌ CV score stays at 50</b></summary>

50 is the placeholder. The real score arrives after n8n finishes. Wait ~30 seconds and refresh. If it never changes, open n8n **Executions** and look for a failed Gemini node (usually a bad API key or wrong model/endpoint).
</details>

<details>
<summary><b>❌ GPS check-in always fails</b></summary>

Update `COMPANY_LAT` and `COMPANY_LNG` to your real office coordinates, and allow location access in the browser.
</details>

---

## 🌍 UN Sustainable Development Goals

| Goal | How InternBridge contributes |
|---|---|
| **SDG 4 — Quality Education** | CLO/PLO mapping proves internships deliver measurable learning |
| **SDG 8 — Decent Work & Economic Growth** | Structured, accountable, and fair internship experiences |
| **SDG 9 — Industry, Innovation & Infrastructure** | AI and automation strengthen the university–industry bridge |

---

## 🔮 Future Improvements

- 📱 Native mobile app (React Native) with background GPS and push notifications
- 🏫 Multi-university support with separate supervisors per cohort
- 🌐 Urdu language support
- 📊 Deeper CLO analytics and cohort benchmarking
- 🎥 Video logs with speech-to-text analysis
- 🔗 Integration with the university's student information system
- 🛡️ Stronger anti-spoofing for GPS attendance

---

## 👨‍💻 Team

| Name | Registration No. |
|---|---|
| Muhammad Saad Shahzad *(Team Lead)* | SU74-BSSEM-F22-025 |
| Faiz Jillani | SU74-BSSEM-F22-001 |
| Muhammad Umar | SU74-BSSEM-F22-002 |
| Zohaib Shareef | SU74-BSSEM-F22-026 |

**Supervisor:** Mr. Waqas Tahir, Lecturer
**Department:** Software Engineering, Faculty of CS & IT
**University:** The Superior University Lahore, Faisalabad Campus

---

<p align="center">
  Built with ❤️ to make internships more honest, more visible, and more human.<br/>
  <b>InternBridge · Fall 2026</b>
</p>
