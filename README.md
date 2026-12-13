# CareerPath AI

**CareerPath AI** is an AI-powered career guide for students and developers. Tell it about your skills or GitHub profile, and it builds a personalized learning roadmap, evaluates your PDF resume, shows your skill gaps, and matches you with suitable tech jobs.

---

## What It Can Do

- **Two Ways to Start:** Connect your **GitHub username** (auto-scans your repos and coding languages) or fill out a **3-step profile form** (Interests, Degree, Stream, Semester, and CGPA).
- **Interactive Career Roadmap:** View your learning path as a clickable visual flowchart (Pending, In Progress, Completed) with docs, video links, and practice tasks for every skill.
- **Learning Roadmap & Skill Radar:** Track your progress module-by-module and compare your current skills against your target job on a radar chart.
- **PDF Resume Evaluator:** Upload your `.pdf` resume to get a score out of 100, ATS check, missing skills, and improved bullet-point suggestions.
- **Job Opportunities:** See jobs you are **Ready Now** for, **Stretch** roles to aim for next, and salary/compensation ranges.
- **Built-in AI Chatbot:** Ask questions anytime about DSA, projects, interviews, resumes, or what to learn next.

---

## How the App Flows

1. **Welcome Page:** Introduces CareerPath AI with a **"Let's Move Forward for Career"** button.
2. **Setup / Calibration Page:** Choose **Connect GitHub** or **Build Custom Profile** and watch the live skill scanner build your plan.
3. **Main Dashboard:** Your full workspace with Skills & Academics, Interactive Roadmap, Learning Modules, PDF Resume Audit, Job Matches, and AI Mentor Chat.

---

## Folder Structure

```text
├── frontend/        # React + TypeScript + Tailwind UI (Vite)
├── prisma/          # PostgreSQL database schema and SQL migration
├── src/             # Express + TypeScript backend APIs & AI services
├── tests/           # Backend unit tests
└── .env.example     # Sample environment variables
```

---

## Tech Used

- **Frontend:** React, TypeScript, Tailwind CSS, React Flow (`@xyflow/react`), Recharts, `pdfjs-dist`
- **Backend:** Node.js, Express, TypeScript, Zod, JWT, Multer, `unpdf`, OpenAI-compatible LLM SDK
- **Database:** PostgreSQL + Prisma ORM

---

## How to Run Locally

### Option 1: Run the Frontend (Quick Preview)

You can try the full UI (including PDF resume parsing and the AI Q&A bot) with just the frontend:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

---

### Option 2: Run Full Stack (Backend + PostgreSQL + Frontend)

**Requirements:** Node.js 20+ and PostgreSQL 13+

1. **Set up environment variables** in the root folder:
   ```bash
   cp .env.example .env
   ```
   Open `.env` and fill in your `DATABASE_URL`, `JWT_SECRET`, `LLM_API_KEY` (and optional `GITHUB_TOKEN`).

2. **Start the database & backend** (from the root folder):
   ```bash
   npm install
   npx prisma generate
   npx prisma migrate deploy
   npm run dev
   ```
   The backend runs on `http://localhost:4000`.

3. **Start the frontend** (in a second terminal):
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   The app runs on `http://localhost:5173` and automatically connects `/api` requests to port `4000`.

---

## Useful Commands

```bash
# Check backend TypeScript & run tests (from root)
npm run typecheck
npm test

# Check frontend TypeScript & build production bundle (from frontend/)
npm run typecheck
npm run build
```
