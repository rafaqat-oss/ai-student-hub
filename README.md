# 🎓 AI Student Hub

**Your AI-Powered University Companion** — an all-in-one learning platform where an AI tutor explains, quizzes, summarizes and plans with you across every course.

> **Study Smarter. Learn Faster. Achieve More.**

---

## ✨ Features

### Student
| Area | What's inside |
|---|---|
| **Dashboard** | Dynamic greeting, live stats (study time, tasks, streak, quiz average, AI quota), weekly chart, today's tasks, upcoming deadlines, AI recommendation card, quick actions |
| **AI Study Assistant** | 8 tutoring modes (Explain, Summarize, Simplify, Exam Prep, Examples, Step-by-Step, Brainstorm, Revision), subject/difficulty/response-style controls, streaming responses, stop generation, regenerate, copy, rename/delete/search conversations |
| **Homework Helper** | Question + image/PDF upload (validated ≤10 MB), step-by-step reasoning, academic-integrity notice, searchable history |
| **Quiz Generator** | MCQ / True-False / Short-Answer / Mixed, 3–10 questions, difficulty levels, timed taking UI with progress bar, graded results with explanations, weakness analysis, saved quizzes & attempt history |
| **Notes** | Folders, tags, favorites, search, Markdown editor with preview + toolbar, file uploads (PDF/TXT/MD/DOCX/images), six AI actions: Summarize, Key points, Explain, Generate questions, Generate quiz, Generate flashcards |
| **Flashcards** | 3D flip cards, spaced-review scheduling (known/review/unknown → due dates), Normal / Quick Review / Exam modes, AI deck generation, favorites, decks per course |
| **Study Planner** | Day / Week / Month views, task CRUD + reschedule, completion ring, AI plan generator (courses + exam date + hours/day → interleaved schedule) |
| **Assignments** | Priority (low→urgent), status flow, Today/Upcoming/Overdue/Completed filters, automatic deadline notifications |
| **Courses** | Color/icon per course, course dashboard with notes, assignments, cards, quiz performance, progress |
| **Progress Analytics** | Study-time charts, quiz trend, course performance, assignment completion, AI usage, 12-week consistency heatmap, AI-generated insights |
| **Notifications** | Center with read/unread, deadline reminders, quiz results, recommendations |
| **Profile & Settings** | Avatar upload, goals, light/dark/system themes, AI preferences, change password, sessions, plan management |
| **Command palette** | `Ctrl/⌘ + K` — search notes, courses, assignments, quizzes, flashcards, conversations + quick actions |

### Admin (RBAC: Student → Moderator → Admin → Super Admin)
Admin dashboard (user growth, AI usage, course popularity), user management (create/edit/deactivate/delete), course moderation, reported-content queue, system logs, AI usage & rate-limit analytics, subscription plan limits. **Role checks are enforced in the service layer on every mutation, not just hidden in the UI.**

### Platform
- Full **auth flow**: signup (validated), login, remember-me, Google (demo OAuth), forgot/reset password with codes, email verification step, 6-step onboarding wizard
- **Dark mode** (designed, not inverted) + `prefers-reduced-motion` support
- **AI safety**: daily request limits (Free 20 / Premium 200, admin-tunable), usage tracking, input sanitization, file-type/size validation
- Loading skeletons, empty states, error states and toasts everywhere; 404 + error boundary pages
- Responsive from 320 px to 1920 px (sidebar → collapsible → drawer + bottom nav)

---

## 🏗 Tech stack

| Layer | Technology |
|---|---|
| UI | React 18 + TypeScript, Vite, Tailwind CSS v4 |
| Motion | Framer Motion (respects reduced motion) |
| Charts | Recharts |
| Icons | Lucide React |
| State / "database" | Zustand with persistence (service layer mirrors the Supabase schema — see `DATABASE.md`) |
| AI | Provider abstraction in `src/lib/ai.ts` — OpenAI/Gemini-compatible endpoint via env vars, with a deterministic on-device engine as fallback so the app is fully functional without keys |

> **Architecture note:** this build targets a static-hosting sandbox, so the Next.js/Supabase *server* tier is represented by a clean service layer (`src/lib/store.ts` = data access + auth + RBAC, `src/lib/ai.ts` = AI provider). Every page talks only to these services, so swapping in `@supabase/supabase-js` calls and `/api/*` routes (contract in `API.md`) is a drop-in change. The complete PostgreSQL schema + RLS policies ship in `DATABASE.md`.

---

## 🚀 Getting started

```bash
npm install
npm run dev        # local development
npm run build      # production build (dist/)
npm run typecheck  # TypeScript check
```

### Demo accounts

| Role | Email | Password |
|---|---|---|
| Student | `demo@aistudenthub.com` | `demo1234` |
| Super Admin | `admin@aistudenthub.com` | `admin1234` |

Demo data (courses, notes, quizzes, flashcards, history, sessions) seeds automatically on first load and can be restored from **Settings → Demo data → Reset**.

---

## 🔑 Environment variables

Copy `.env.example` → `.env.local`. **All optional** — the app runs fully without them:

```bash
VITE_AI_API_KEY=        # enables the remote AI provider
VITE_AI_BASE_URL=       # OpenAI-compatible base URL (default https://api.openai.com/v1)
VITE_AI_MODEL=          # model name (default gpt-4o-mini)
```

For production Supabase deployment, additionally provide `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and keep `SUPABASE_SERVICE_ROLE_KEY` **server-side only** (see `DEPLOYMENT.md`).

---

## 📁 Project structure

```
src/
  lib/
    store.ts        # typed models, persistence, auth, RBAC, CRUD actions, seed data
    ai.ts           # AI provider abstraction + local engine (chat, quiz, summary, plans, insights)
    utils.ts        # dates, ids, validation, formatting
  components/
    ui.tsx          # buttons, inputs, modals, badges, tabs, skeletons, empty/error states
    layout.tsx      # shell: sidebar, header, notifications, command palette, toaster, mobile nav
    markdown.tsx    # XSS-safe markdown renderer with code-copy
  pages/            # Landing, Auth(+onboarding), Dashboard, Assistant, Homework, Quiz,
                    # Notes, Flashcards, Planner, Assignments, Courses, Analytics,
                    # ProfileSettings (profile+settings+history), Admin
docs
  DATABASE.md       # full Supabase PostgreSQL schema + RLS policies
  API.md            # REST/server-action contract, validation & error codes
  DEPLOYMENT.md     # Vercel + Supabase deployment guide
```

---

## 🧪 Testing notes

Manual test paths are exercised end-to-end in this build: signup → verify → onboard → every CRUD surface, AI flows incl. limit-reached errors, quiz scoring, admin RBAC (moderator cannot change roles or plan limits), dark mode, command palette, 404. To add automated tests, install Vitest and mirror the cases in `src/lib` (quiz scoring in `gradeShort`, validation helpers in `utils.ts`, RBAC guards in `store.ts`).

## 🛟 Troubleshooting

- **Blank page after update** — storage schema is versioned (`version: 3`); stale caches auto-migrate. Clear `aishub-store` in localStorage to fully reset.
- **AI responses feel instant** — you're on the on-device engine. Set `VITE_AI_API_KEY` to route to your provider (proxy via a server route in production).
- **Images missing** — the hero illustration is CDN-hosted; a designed gradient fallback renders if it's unreachable.
