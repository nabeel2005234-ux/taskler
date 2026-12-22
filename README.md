# Taskler — Deep AI Goal & Micro-Execution Roadmap Engine

## Live Demo

- **Production URL:** [https://taskler-gold.vercel.app](https://taskler-gold.vercel.app)
- **API Health Check:** [https://taskler-gold.vercel.app/api/health](https://taskler-gold.vercel.app/api/health)
- **Full Project Report:** [PROJECT_REPORT.md](./PROJECT_REPORT.md)

**Taskler** is a full-stack web application designed to bridge the gap between ambitious long-term goals and daily execution. Whether your goal is losing weight, preparing for a competitive exam, landing a software engineering role, or learning a new skill, Taskler breaks it into phased roadmaps, weekly checkpoints, and low-friction daily micro-steps—paired with an adaptive AI Coach and a 24/7 Bio-Med Health AI assistant.

---

## Key Features

### 1. AI Deep Goal Intake & Deconstruction
- **Multi-Phase Architecture**: Translates long-term goals into strategic stages with clear focus areas and rationales.
- **Weekly Checkpoints**: Explicit milestones and coaching advice for every week of the journey.
- **Granular Micro-Steps**: Breaks each daily task into low-friction, 3–5 minute sub-actions.
- **Keystone Habit Identification**: Highlights the high-leverage daily action that drives momentum.

### 2. Daily Focus Execution Engine
- **Interactive Micro-Step Checklist**: Track individual sub-steps with instant visual feedback.
- **Integrated Focus & Pomodoro Timer**: Preset 15m, 25m, and 45m focus blocks with celebration confetti on completion.
- **Real-Time Progress Sync**: Updates goal velocity, streaks, and completion percentages automatically.

### 3. Adaptive AI Coach & Dynamic Re-balancer
- **Missed Days / Behind Schedule**: Re-balances upcoming tasks without unrealistic double-cramming.
- **Time Crunch**: Condenses today's plan into a quick keystone action when time is limited.
- **Burnout Protection**: Scales back intensity to safeguard consistency.

### 4. 24/7 Bio-Med Health AI Assistant & Analytics
- Embedded and drawer-accessible health Q&A with emergency red-flag triage and 1-click conversion of recommendations into tracked habits.
- Real-time roadmap completion percentage, deliberate focus hours, keystone habit fidelity, and phase-by-phase progress bars.

---

## Tech Stack & Architecture

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend (`client/`)** | React 19 + TypeScript + Vite + Tailwind CSS v4 + Three.js / R3F | Fast SPA UI, 3D Taskler Band experience, animations, Lucide icons |
| **Serverless Entry (`api/`)** | Vercel Serverless Function (`api/index.js`) | Exports the Express API app for `/api/*` routes on Vercel |
| **Backend (`server/`)** | Node.js + Express REST API | Authentication, goals, tasks, rebalancing, settings, and health chat |
| **Database** | SQLite via `sql.js` (WebAssembly) | Local persistence to `server/.data/taskler.sqlite` (ephemeral `/tmp` on Vercel serverless) |
| **AI Engine** | Google Gemini 2.5 Flash + Heuristic Fallback | Live generative plans/chat when `GEMINI_API_KEY` is configured; built-in offline engines otherwise |

---

## Project Structure

```text
taskler/
├── api/
│   └── index.js                # Vercel serverless function entrypoint (re-exports Express app)
├── server/                     # Express + sql.js backend API
│   ├── package.json
│   └── src/
│       ├── index.js            # REST endpoints (auth, goals, tasks, rebalance, settings, health-chat)
│       ├── db.js               # SQLite Wasm database schema, migrations & helpers
│       ├── auth.js             # Password hashing & bearer session management
│       ├── aiService.js        # Gemini 2.5 Flash + heuristic roadmap generator & rebalancer
│       ├── healthBotService.js # Emergency triage + Gemini / offline health knowledge engine
│       └── culinary100Data.js  # Specialized blueprint data
├── client/                     # React + TypeScript + Vite frontend
│   ├── package.json
│   ├── vite.config.ts          # Vite configuration with Tailwind CSS v4 & /api proxy
│   ├── public/                 # Static images, icons, and 3D model (taskler-band.glb)
│   └── src/
│       ├── types.ts            # Shared TypeScript interfaces
│       ├── api.ts              # REST API client
│       ├── App.tsx             # Application state, auth & routing
│       └── components/         # Views, 3D experience, modals & Health AI chatbot
├── .env.example                # Environment variable template
├── vercel.json                 # Vercel build, function bundling & SPA/API rewrites
├── package.json                # Root scripts & shared backend dependencies
├── PROJECT_REPORT.md           # Detailed project architecture & academic report
└── README.md                   # Project overview & setup guide
```

---

## Local Setup

### Prerequisites
- Node.js v18+
- npm v9+

### Steps

1. **Clone the repository**
   ```bash
   git clone https://github.com/nabeel2005234-ux/taskler.git
   cd taskler
   ```

2. **Install dependencies** (root, server, and client)
   ```bash
   npm install
   npm install --prefix server
   npm install --prefix client
   ```

3. **Configure environment variables** *(optional)*
   Copy `.env.example` to `.env` and fill in values if desired:
   ```bash
   cp .env.example .env
   ```
   - `PORT` *(optional, default `3001`)* — port for the local Express API server.
   - `GEMINI_API_KEY` *(optional)* — Google Gemini API key for live AI-generated roadmaps and health chat responses. Taskler works out of the box without a key using its built-in heuristic engines, and a key can also be added from the in-app **Settings** modal.

4. **Start frontend and backend concurrently**
   ```bash
   npm run dev
   ```
   - **Frontend UI:** `http://localhost:5173`
   - **Backend API:** `http://localhost:3001/api`

5. **Production build check**
   ```bash
   npm run build --prefix client
   ```

---

## Deployment (Vercel)

Taskler is configured for Vercel via `vercel.json`:
- Builds `client/` into `client/dist` (`npm install --prefix client && npm run build --prefix client`).
- Routes `/api/*` requests to `api/index.js` with `server/**` and `node_modules/sql.js/**` bundled.
- Serves the Vite SPA for all other non-asset routes.
- Optional Vercel environment variable: `GEMINI_API_KEY`.

For full architectural details, database schema, and API documentation, see [PROJECT_REPORT.md](./PROJECT_REPORT.md).
