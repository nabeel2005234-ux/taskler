# Taskler — Orbital Mission, AI Goal Roadmap & 24/7 Health Assistant Platform

## 1. Project Abstract & Problem Statement
Ambitious long-term goals—such as losing weight, cracking competitive examinations, landing a senior engineering role, or building financial reserves—frequently fail not from lack of motivation, but because of **execution friction**, unrealistic planning, and sudden life disruptions. In addition, users pursuing health and productivity goals need timely, structured guidance for everyday health queries, symptoms, sleep, nutrition, and recovery.

**Taskler** solves both challenges in a unified full-stack web application:
1. **AI Goal Deconstruction Engine**: Converts high-level desires into multi-phase strategic roadmaps, weekly checkpoints, and low-friction daily micro-steps with Keystone Habit prioritization.
2. **Adaptive Behavioral Coaching**: Dynamically rebalances schedules during missed days, time crunches, or burnout without guilt-driven double-cramming.
3. **24/7 Bio-Med Health AI Chatbot**: Integrated directly on the homepage (under the Commander/User Profile pod) and accessible across all tabs, answering health, symptom, diet, sleep, fitness, and stress queries—with priority emergency red-flag triage and 1-click conversion of health advice into tracked daily habits.
4. **Classic Spacecraft Futuristic UI**: Multi-tonal deep-space Bento command bridge built with React 19, TypeScript, Tailwind CSS v4, custom vector spacecraft branding, and SQLite (`sql.js`) persistence.

---

## 2. Technology Stack

| Layer | Technology | Version / Purpose |
| :--- | :--- | :--- |
| **Frontend Framework** | React + TypeScript | React `^19.2.8`, TypeScript `~6.0.2` |
| **Build Tool & Dev Server** | Vite | `^8.3.0` (HMR on port `5173`, `/api` proxy to port `3001`) |
| **Styling & Icons** | Tailwind CSS v4 + Lucide React | `@tailwindcss/vite ^4.3.3`, `lucide-react ^1.59.0` |
| **Visual Effects** | Canvas Confetti | `canvas-confetti ^1.9.4` for milestone completion feedback |
| **Backend Runtime** | Node.js + Express | `express ^4.21.2`, `cors ^2.8.5`, `dotenv ^16.4.7` (port `3001`) |
| **Database Engine** | SQLite via `sql.js` (WebAssembly) | `sql.js ^1.12.0` persisted to `server/.data/taskler.sqlite` |
| **AI Intelligence** | Google Gemini 2.5 Flash + Heuristic Engine | Cloud generative JSON responses when API key is set; built-in offline heuristic fallback |

---

## 3. System Architecture & Data Flow

```text
[React + Vite Client :5173]  --(/api proxy)-->  [Express REST API :3001]
        |                                               |
        |-- Orbital Command Bridge (HomePage)           |-- Goal & Task CRUD
        |-- Bio-Med Health AI Chatbot                   |-- AI Roadmap Architect (aiService.js)
        |-- Today Execution + Chronometer               |-- Bio-Med Health Engine (healthBotService.js)
        |-- Trajectory Tree & Telemetry Analytics       |-- SQLite Wasm Persistence (db.js -> .data/taskler.sqlite)
```

---

## 4. Database Schema (`server/src/db.js`)

The relational SQLite schema contains **7 core tables**:
1. `users` — Commander profile (`id`, `name`, `email`, `avatar_url`, `created_at`).
2. `goals` — Active/completed ambitions (`id`, `user_id`, `title`, `category`, `description`, `target_outcome`, `baseline`, `deadline_date`, `duration_weeks`, `daily_time_minutes`, `pacing`, `constraints`, `status`, `progress_percent`, `streak_days`, timestamps).
3. `phases` — Multi-week strategic stages (`id`, `goal_id`, `phase_number`, `title`, `focus`, `duration_weeks`, `rationale`, `order_index`).
4. `weeks` — Weekly target milestones and coaching tips (`id`, `phase_id`, `goal_id`, `week_number`, `title`, `target_milestone`, `advice`, `order_index`, `is_current`).
5. `daily_tasks` — Granular tasks with JSON `micro_steps`, `time_estimate_mins`, `is_keystone`, `status`, `notes`, and `completed_at`.
6. `checkins` — Energy/mood reflection check-in structure.
7. `settings` — Key-value storage (such as optional `gemini_api_key`).
8. `health_chat_messages` — Persistent health consultation history (`id`, `role`, `content`, `category`, `urgency`, `follow_up_questions`, `recommended_habit`, `created_at`).

---

## 5. Backend REST API Endpoints (`server/src/index.js`)

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Server health & timestamp check |
| `GET` | `/api/user` | Fetch Commander profile & aggregate completion statistics |
| `PUT` | `/api/user` | Update user name, email, or avatar URL |
| `GET` | `/api/goals` | List all goals with task counts and completion percentages |
| `GET` | `/api/goals/:id` | Fetch full goal hierarchy (`phases`, `weeks`, `tasks`) |
| `POST` | `/api/goals` | Create a goal and generate AI / heuristic phased roadmap |
| `POST` | `/api/goals/:id/tasks` | Inject a custom timed task / Keystone habit into an active goal |
| `PATCH` | `/api/tasks/:id` | Update task completion status & recalculate goal progress/streak |
| `DELETE` | `/api/goals/:id` | Delete a goal and cascade-remove phases, weeks, and tasks |
| `POST` | `/api/goals/:id/rebalance` | Dynamic AI Coach schedule adjustment (`behind`, `time_crunch`, `overwhelmed`) |
| `GET` / `POST` | `/api/settings` | Check or store optional Google Gemini API key |
| `GET` / `POST` / `DELETE` | `/api/health-chat` | Fetch, submit queries to, or reset the 24/7 Health AI Chatbot |

---

## 6. Key Modules & Features

### Frontend (`client/src/`)
- **`App.tsx`**: Central state coordinator (user profile, active goal, roadmap details, synchronized health chat history, tab routing, and modal controls).
- **`components/SpacecraftLogo.tsx`**: Custom SVG classic spacecraft emblem with orbital ring, delta wings, cockpit canopy, and ion thruster glow.
- **`components/Navbar.tsx`**: Floating orbital dock with `Bridge`, `Today`, `Trajectory`, and `Telemetry` views, `Health AI`, `AI Coach`, streak pill, `+ New Mission`, profile, and settings.
- **`components/HomePage.tsx`**: Broader two-column Bento layout (`max-w-[1600px]`):
  - *Left Column*: Primary Mission Cockpit (circular velocity ring + next keystone action), Quick Task Command Injector, Today's Priority Stream, and Focus Engine Pomodoro Pod.
  - *Right Column*: Commander Verified Profile Pod + embedded **Bio-Med Health AI Chatbot** directly underneath.
  - *Bottom Sector*: 6 pre-calibrated **Goals & Orbital Mission Blueprints** (Fitness, Exam, Career, AI Engineering, Finance, Custom Moonshot).
- **`components/HealthChatbot.tsx`**: Provides both `HomepageHealthChatbotPod` (inline on the homepage) and `HealthChatbot` (floating drawer across all views), featuring emergency triage badges, clickable follow-up prompts, and 1-click `+ Add to Goal` habit insertion.
- **`components/TodayFocusView.tsx`**: Focused daily execution workspace with interactive micro-step checklists and Pomodoro timer.
- **`components/RoadmapTreeView.tsx`**: Expandable `Phase -> Week -> Daily Task` architectural drilldown with `All` / `Pending` / `Keystones` filters.
- **`components/GoalAnalyticsView.tsx`**: Completion percentage, deliberate focus hours, streak, keystone fidelity, phase meters, and goal lifecycle management.
- **`components/GoalWizardModal.tsx`, `AICoachModal.tsx`, `SettingsModal.tsx`**: Frosted-glass intake wizard, adaptive schedule rebalancer, and Gemini API configuration modals.

### Backend (`server/src/`)
- **`index.js`**: Express REST API server and transactional SQLite orchestration.
- **`db.js`**: `sql.js` WebAssembly SQLite initialization, debounced disk persistence, and sanitized parameter helpers.
- **`aiService.js`**: Gemini 2.5 Flash structured JSON roadmap synthesis + multi-domain offline behavioral heuristic fallback + schedule rebalancer.
- **`healthBotService.js`**: Priority emergency red-flag detector + Gemini 2.5 Flash health consultation + comprehensive offline wellness knowledge base (headaches, respiratory/fever, digestion, back/joint pain, sleep, stress/anxiety, weight/nutrition, heart/BP, blood sugar, fatigue/vitamins, skin/allergies, eye strain, and fitness hydration).

---

## 7. How to Run Locally (Faculty Demo Setup)

### Prerequisites
- **Node.js** v18+ and **npm** v9+

### Steps
1. Extract the source archive `taskler-source.zip`.
2. Install dependencies for root, server, and client:
   ```bash
   npm install
   npm install --prefix server
   npm install --prefix client
   ```
3. Start both backend (`:3001`) and frontend (`:5173`) servers:
   ```bash
   npm run dev
   ```
4. Open `http://localhost:5173/` in any modern web browser.
5. *(Optional)* Click the **Settings** gear icon in the navbar to add a Google Gemini API key for live generative roadmaps and LLM health responses (works completely offline without a key via built-in engines).
