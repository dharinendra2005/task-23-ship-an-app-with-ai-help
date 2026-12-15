# TaskFlow – Smart Personal Task Management System

## 1. Project Title

**TaskFlow – Smart Personal Task Management System**

---

## 2. Project Overview

TaskFlow is a full-stack personal productivity and task management web application built with **React**, **TypeScript**, **Tailwind CSS**, and **Supabase** (PostgreSQL + Authentication + Row Level Security). It enables users to register securely, manage personal tasks with priorities and deadlines, monitor completion metrics from a responsive dashboard, and search, filter, and sort their workload in real time.

---

## 3. Problem Statement

Individuals and students juggling multiple daily responsibilities often rely on scattered notes or static checklists that lack deadline tracking, priority separation, and secure multi-device persistence. Without visibility into overdue items and overall completion progress, important deadlines are easily missed.

---

## 4. Objectives

- Build a real, database-backed full-stack task management application with secure user accounts.
- Enforce strict per-user data isolation in PostgreSQL using Supabase Row Level Security (RLS).
- Provide an intuitive dashboard summarizing total, completed, pending, and overdue tasks plus completion progress.
- Support complete task CRUD operations with search, status/priority filtering, and deadline sorting.
- Validate core UI flows and business logic using automated unit and component integration tests.
- Prepare the codebase for clean version control on GitHub and production hosting on Vercel.

---

## 5. Features

### Authentication
- User registration with full name, email, and password confirmation validation.
- User login with email/password validation and descriptive error messages.
- Persistent session handling via Supabase Auth (`getSession` and `onAuthStateChange`).
- Protected `/dashboard` route that redirects unauthenticated visitors to `/login`.
- Secure logout with toast feedback.

### Dashboard
- Overview metric cards: **Total Tasks**, **Completed**, **Pending**, and **Overdue**.
- Real-time **Task Completion Progress** bar and percentage calculation.
- **Recent Tasks** widget displaying the latest 5 tasks with quick completion toggling.
- Responsive sidebar navigation with live count badges and mobile drawer support.

### Task Management
- Create tasks with title, description, priority (`high`, `medium`, `low`), and deadline (`due_date`).
- Edit existing tasks including status (`pending`, `completed`).
- Delete tasks with a confirmation dialog to prevent accidental loss.
- One-click completion toggle from both the Recent Tasks widget and the main task list.
- Real-time search across task titles and descriptions.
- Filter by status (`all`, `pending`, `completed`, `overdue`) and priority (`all`, `high`, `medium`, `low`).
- Sort by deadline (soonest/latest), priority (highest), or creation date (newest).

---

## 6. Technologies Used

| Layer | Technology |
| --- | --- |
| Frontend Framework | React 19 + TypeScript |
| Build Tool | Vite 6 |
| Styling | Tailwind CSS v4 + Lucide React Icons |
| Routing | React Router v7 |
| Backend & Auth | Supabase (`@supabase/supabase-js`) |
| Database | Supabase PostgreSQL with Row Level Security |
| Testing | Vitest + React Testing Library + jsdom |
| Linting | ESLint + TypeScript ESLint |
| Hosting Target | Vercel (with SPA rewrite rules in `vercel.json`) |

---

## 7. Application Architecture

```text
+-------------------------------------------------------------------+
|                        Browser / React SPA                        |
|  LandingPage  |  LoginPage  |  RegisterPage  |  DashboardPage     |
|                                                                   |
|  Hooks & State: useAuth (AuthContext), useTasks, useToast         |
|  Pure Logic:    src/utils/taskUtils.ts, src/utils/validation.ts   |
+---------------------------------+---------------------------------+
                                  | HTTPS / JWT (Anon Key + Session)
                                  v
+-------------------------------------------------------------------+
|                          Supabase Platform                        |
|  Supabase Auth (JWT)  --->  PostgreSQL (public.tasks + RLS)       |
|                              Policy: auth.uid() = user_id         |
+-------------------------------------------------------------------+
```

1. **Client Layer (`src/pages`, `src/components`)**: Handles routing, accessible modals, responsive layouts, form validation, and toast notifications.
2. **State & Data Hooks (`src/hooks`)**: `useAuth` manages Supabase authentication sessions; `useTasks` executes scoped CRUD operations against `public.tasks`.
3. **Database & Security (`supabase/`)**: PostgreSQL enforces schema constraints, auto-updates `updated_at` via trigger, and restricts every `SELECT`, `INSERT`, `UPDATE`, and `DELETE` operation to `auth.uid() = user_id`.

---

## 8. Project Folder Structure

```text
Task_23_Ship_an_App_with_AI_Help/
├── public/
│   └── favicon.svg
├── screenshots/
│   └── .gitkeep
├── src/
│   ├── assets/
│   │   └── logo.svg
│   ├── components/
│   │   ├── ConfigBanner.tsx
│   │   ├── DeleteConfirmModal.tsx
│   │   ├── ProtectedRoute.tsx
│   │   ├── RecentTasks.tsx
│   │   ├── Sidebar.tsx
│   │   ├── StatsCards.tsx
│   │   ├── TaskCard.tsx
│   │   ├── TaskFilters.tsx
│   │   ├── TaskFormModal.tsx
│   │   ├── TaskList.tsx
│   │   └── ToastContainer.tsx
│   ├── hooks/
│   │   ├── useAuth.tsx
│   │   ├── useTasks.ts
│   │   └── useToast.tsx
│   ├── lib/
│   │   └── supabase.ts
│   ├── pages/
│   │   ├── DashboardPage.tsx
│   │   ├── LandingPage.tsx
│   │   ├── LoginPage.tsx
│   │   └── RegisterPage.tsx
│   ├── tests/
│   │   ├── auth.test.tsx
│   │   ├── dashboard.test.tsx
│   │   ├── setup.ts
│   │   ├── taskUtils.test.ts
│   │   └── useTasks.test.ts
│   ├── types/
│   │   ├── task.ts
│   │   └── toast.ts
│   ├── utils/
│   │   ├── taskUtils.ts
│   │   └── validation.ts
│   ├── App.tsx
│   ├── index.css
│   ├── main.tsx
│   └── vite-env.d.ts
├── supabase/
│   ├── migrations/
│   │   └── 20261215000001_create_tasks_table.sql
│   └── schema.sql
├── .env.example
├── .gitignore
├── AI_USAGE_AND_VERIFICATION.md
├── LINKEDIN_POST.md
├── README.md
├── eslint.config.js
├── index.html
├── package.json
├── tsconfig.app.json
├── tsconfig.json
├── tsconfig.node.json
├── vercel.json
├── vite.config.ts
└── vitest.config.ts
```

---

## 9. Database Schema

The complete SQL schema is located in [supabase/schema.sql](supabase/schema.sql) and [supabase/migrations/20261215000001_create_tasks_table.sql](supabase/migrations/20261215000001_create_tasks_table.sql).

### `public.tasks` Table

| Column | Type | Constraints |
| --- | --- | --- |
| `id` | `UUID` | `PRIMARY KEY DEFAULT gen_random_uuid()` |
| `user_id` | `UUID` | `NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE` |
| `title` | `TEXT` | `NOT NULL`, trimmed length 1–200 |
| `description` | `TEXT` | `NOT NULL DEFAULT ''`, max length 2000 |
| `priority` | `TEXT` | `NOT NULL DEFAULT 'medium'`, `CHECK (priority IN ('low', 'medium', 'high'))` |
| `status` | `TEXT` | `NOT NULL DEFAULT 'pending'`, `CHECK (status IN ('pending', 'completed'))` |
| `due_date` | `TIMESTAMPTZ` | Nullable |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT now()` |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT now()` (auto-updated via trigger) |

### Row Level Security (RLS)
RLS is enabled on `public.tasks` with four explicit policies (`SELECT`, `INSERT`, `UPDATE`, `DELETE`) enforcing `auth.uid() = user_id` so users can only view and mutate their own records.

---

## 10. Authentication Explanation

1. **Sign Up & Sign In**: `AuthProvider` (`src/hooks/useAuth.tsx`) calls `supabase.auth.signUp()` and `supabase.auth.signInWithPassword()`. Client-side validation in `src/utils/validation.ts` checks name, email format, password minimum length (6 characters), and password confirmation before making network requests.
2. **Session Persistence**: On startup, `AuthProvider` fetches the active session with `supabase.auth.getSession()` and subscribes to `supabase.auth.onAuthStateChange()` to keep React state synchronized across reloads and sign-outs.
3. **Route Protection**: `ProtectedRoute` (`src/components/ProtectedRoute.tsx`) blocks unauthenticated users from `/dashboard`, redirecting them to `/login`.
4. **Database Authorization**: Supabase attaches the authenticated user's JWT to every PostgreSQL request, allowing RLS policies (`auth.uid() = user_id`) to authorize row access server-side.

---

## 11. Installation Instructions

```bash
# 1. Clone the repository
git clone <your-github-repo-url>
cd Task_23_Ship_an_App_with_AI_Help

# 2. Install dependencies
npm install
```

---

## 12. Environment Variable Configuration

1. Create a Supabase project at [https://supabase.com](https://supabase.com).
2. Open **SQL Editor** in your Supabase dashboard and execute [supabase/schema.sql](supabase/schema.sql) to create `public.tasks`, indexes, the `updated_at` trigger, and RLS policies.
3. Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

4. Fill in your project credentials from **Supabase Project Settings -> API**:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

> **Security Note:** `.env` is listed in `.gitignore`. Never commit `.env` or expose your Supabase `service_role` key in frontend code.

---

## 13. How to Run Locally

```bash
# Start the Vite development server
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

To preview the production bundle locally:

```bash
npm run build
npm run preview
```

---

## 14. How to Execute Tests

```bash
# Run the complete Vitest + React Testing Library test suite once
npm test

# Run ESLint across all TypeScript/TSX files
npm run lint

# Type-check and build the production bundle
npm run build
```

---

## 15. Deployment Instructions (Vercel)

1. Push this repository to GitHub (`task-23-ship-an-app-with-ai-help`).
2. Import the repository into [Vercel](https://vercel.com/new) (Framework Preset: **Vite**).
3. Add the environment variables in Vercel **Project Settings -> Environment Variables**:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Deploy the project. `vercel.json` is preconfigured to rewrite SPA routes to `/index.html`.
5. In Supabase **Authentication -> URL Configuration**, set:
   - **Site URL**: `https://<your-vercel-domain>.vercel.app`
   - **Redirect URLs**: `https://<your-vercel-domain>.vercel.app/**`
6. Open the deployed URL in a private/incognito browser window and verify registration, login, task CRUD, and logout.

---

## 16. Live Application URL

*Pending external deployment authorization — connect your Supabase project and deploy via Vercel using Section 15 above, then update this section with the verified live `.vercel.app` URL.*

---

## 17. GitHub Repository URL

*Pending GitHub remote repository creation — run the GitHub publish commands provided in the final report (target repository name: `task-23-ship-an-app-with-ai-help`), then update this section with the verified URL.*

---

## 18. Screenshots

Place verified desktop and mobile screenshots of the deployed application inside the `screenshots/` directory (for example: `landing.png`, `login.png`, `dashboard-desktop.png`, `dashboard-mobile.png`) and link them here once captured from your live deployment.

---

## 19. Challenges Faced

1. **TypeScript Asset & Vite Env Typing**: Running `tsc -b` initially failed on `.svg`, `.css`, and `import.meta.env` references until `src/vite-env.d.ts` (`/// <reference types="vite/client" />`) was added.
2. **Accurate Overdue Date Handling**: Selecting a calendar date like "today" (`YYYY-MM-DD`) would prematurely flag tasks as overdue if interpreted at midnight UTC. Converting date-picker inputs to local end-of-day (`23:59:59.999`) via `dateInputToIso()` keeps today's tasks pending until the end of the day.
3. **Graceful Unconfigured State**: Reading missing Supabase keys at module load time can crash the entire React app. `src/lib/supabase.ts` exports `isSupabaseConfigured` and initializes the client safely while surfacing a helpful `ConfigBanner` on auth pages.
4. **ESLint Fast-Refresh Warnings**: Exporting both provider components and custom hooks from `useAuth.tsx` and `useToast.tsx` triggered `react-refresh/only-export-components` warnings, resolved cleanly during lint verification.

---

## 20. What I Learned

- Designing a normalized PostgreSQL schema with `CHECK` constraints, triggers, and strict Row Level Security (`auth.uid() = user_id`).
- Structuring a modular React + TypeScript codebase separating pure utility functions (`taskUtils.ts`, `validation.ts`) from data-fetching hooks (`useTasks.ts`) and UI components.
- Writing deterministic unit and React Testing Library integration tests using Vitest and mocked Supabase boundaries.
- Managing environment variables, SPA routing configuration (`vercel.json`), and production authentication redirect URLs securely.
