# Taskler 🎯 — Deep AI Goal & Micro-Execution Roadmap Engine

**Taskler** is an intelligent web application designed to bridge the gap between ambitious long-term visions and minute daily reality. Whether your goal is losing 10kg, cracking a high-stakes competitive examination, landing a top-tier software engineering role, or mastering a new language, Taskler deep-dives into your goals and architects a dedicated, feasible, and psychologically resilient roadmap.

---

## 🚀 Key Features

### 1. 🧠 AI Deep Goal Intake & Deconstruction
- **Multi-Phase Architecture**: Translates long-term goals into distinct strategic stages (e.g. *Phase 1: Habit Baseline & Metabolic Reset*, *Phase 2: Progressive Overload & Caloric Deficit*, *Phase 3: Consolidation & Maintenance*).
- **Weekly Checkpoints**: Explicit milestones and AI coaching principles for every single week of the journey.
- **Granular Micro-Steps**: Breaks down each daily task into low-friction, 3-5 minute physical sub-actions (e.g., *"1. Fill 1L water bottle", "2. 5-minute dynamic joint warm-up", "3. Log baseline in tracker"*).
- **Keystone Habit Identification**: Flags the #1 non-negotiable daily action that drives 80% of momentum.

### 2. ⚡ Daily Focus Execution Engine
- **Micro-Step Interactive Checklist**: Click through individual sub-steps with instant visual feedback and completion tracking.
- **Integrated Focus & Pomodoro Timer**: Preset 15m, 25m, and 45m focus blocks with celebration confetti upon task completion.
- **One-Click Progress Synchronization**: Automatically updates goal velocity, streaks, and completion percentages.

### 3. 🤖 Adaptive AI Coach & Dynamic Re-balancer
Life isn't linear. Rather than letting missed days trigger guilt and habit collapse, Taskler's AI Coach dynamically adjusts:
- **Missed Days / Behind Schedule**: Re-balances the upcoming calendar without unrealistic double-cramming.
- **Time Crunch**: Condenses today's schedule into a micro-keystone action when you only have 15-30 minutes.
- **Burnout Protection**: Dials back intensity for 72 hours to safeguard long-term consistency.

### 4. 📊 Analytics & Habit Fidelity
- Real-time roadmap completion percentage.
- Total deliberate focus hours invested.
- Keystone habit adherence rate.
- Phase-by-phase progress bars.

---

## 🛠️ Architecture & Tech Stack

| Component | Technology | Rationale |
| :--- | :--- | :--- |
| **Frontend** | React 19 + TypeScript + Vite | Ultra-fast HMR, type safety, instant response time |
| **Styling** | Tailwind CSS v4 + Lucide Icons | Sleek, modern dark-mode aesthetic with custom animations |
| **Backend** | Node.js + Express REST API | Lightweight, modular API handling roadmaps, checkins & rebalancing |
| **Database** | SQLite via `sql.js` (WebAssembly) | Full ACID SQL persistence directly to `.data/taskler.sqlite` with zero C++ native compiler requirements |
| **AI Engine** | Google Gemini 2.5 Flash + Heuristic Generator | Generates rich custom plans via Gemini API with built-in realistic fallback generator for instant offline usage |

---

## 🏁 Quick Start Guide

### Prerequisites
- Node.js (v18+)
- npm (v9+)

### Installation & Running

1. **Install Dependencies** (from project root):
   ```bash
   npm install
   ```

2. **Launch Both Frontend and Backend Concurrently**:
   ```bash
   npm run dev
   ```

   - **Frontend UI**: `http://localhost:5173`
   - **Backend API**: `http://localhost:3001/api`

---

## ⚙️ AI Configuration (Gemini API)

Taskler works **100% out of the box** without any API key using its built-in behavioral heuristic generator for fitness, exams, career, and custom skills.

To unlock Gemini-powered custom generation for arbitrary or niche goals:
1. Open Taskler at `http://localhost:5173`.
2. Click the **Settings (⚙️)** icon in the top navigation bar.
3. Paste your **Google Gemini API Key** and click **Save Configuration**.
4. The key is securely persisted in your local SQLite database.

---

## 📂 Project Structure

```
taskler/
├── package.json           # Root scripts (concurrently dev & build)
├── README.md              # Documentation
├── server/                # Express + SQLite Backend
│   ├── package.json
│   ├── src/
│   │   ├── db.js          # SQLite Wasm database, schema & query helpers
│   │   ├── aiService.js   # Gemini 2.5 Flash caller & heuristic roadmap generator
│   │   └── index.js       # REST endpoints (goals, tasks, rebalance, settings)
│   └── .data/             # Persistent SQLite database storage (auto-created)
└── client/                # React + Vite Frontend
    ├── package.json
    ├── vite.config.ts     # Vite setup with Tailwind and /api proxy
    └── src/
        ├── types.ts       # TypeScript interfaces
        ├── api.ts         # REST API client
        ├── App.tsx        # Main application state & tab routing
        └── components/
            ├── Navbar.tsx            # Goal selector, tabs, streak flame
            ├── GoalWizardModal.tsx   # Multi-step intake with blueprints & AI loading
            ├── TodayFocusView.tsx    # Daily execution, micro-steps, Pomodoro timer
            ├── RoadmapTreeView.tsx   # Hierarchical Phase -> Week -> Task drilldown
            ├── AICoachModal.tsx      # Dynamic schedule re-balancer
            ├── SettingsModal.tsx     # Gemini API key configuration
            └── GoalAnalyticsView.tsx # Progress charts & habit fidelity
```
