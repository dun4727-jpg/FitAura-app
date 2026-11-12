# PulseFit

A premium, mobile-first workout planner: a dark training cockpit with a lime progress slab,
category-coded workout cards, a live session timer, a weekly programme, a 34-movement exercise
library and real progress analytics.

> Note on the brief: the reference image mentioned in the request did not arrive, so the written
> specification was treated as the visual reference. The design system built from it is documented
> in [plan.md](./plan.md).

## Stack

React 18 · TypeScript · Vite · Tailwind CSS · React Router · Recharts · Lucide

No server is required for the app itself; it is a static SPA.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # typecheck + production build into dist/
```

## What is actually functional

| Area | Behaviour |
| --- | --- |
| Dashboard | Greeting, fitness level, notification centre, today's progress (category, minutes, calories, completion %, ring), week rhythm, category tabs, workout cards |
| Active workout | Full-screen photography, live countdown, elapsed clock, rest phases, set counter, live calories, pause / resume / next / previous / skip / restart / finish |
| Completion | Writes a session + per-exercise progress rows, shows ring, calories, exercises, sets and a coaching note |
| Planner | Create, edit, delete sessions; day, category, duration, sets, reps, rest, goal, exercises, coach note; rest days |
| Library | 34 exercises across nine categories with search, category and difficulty filters, detail pages and "add to a plan" |
| Progress | Weekly/monthly filters, totals, activity bars, streak, weekly goal ring, weight trend with logging, category mix, recent sessions |
| Profile | Name, email, photo, age, height, weight, level, goal, preferred duration, units, reminders, notification toggles, demo reset |

Every mutation persists. Derived numbers (calories, streaks, totals, percentages) are computed from
the stored sessions — nothing on screen is hardcoded.

## Data

`src/types.ts` mirrors the requested entities: `users`, `exercises`, `workout_plans`,
`workout_sessions`, `workout_progress` (plus `weight_logs` for the weight trend).

Persistence is chosen in one place, `src/lib/repository.ts`:

- **Default** — `localAdapter` writes to `localStorage` under `pulsefit.db.v1`.
- **Supabase** — set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`, run
  [`supabase/schema.sql`](./supabase/schema.sql), and the same interface loads and upserts Postgres
  rows through PostgREST. The schema ships with row-level security policies scoped to `auth.uid()`.

There is no fake password box: authentication is the Supabase step above, and the prototype runs as a
single seeded athlete until those keys exist.

## Sample data

On first launch the store seeds a profile (Ava Bennett), the seven-day programme from the brief
(Monday Lower Body → Sunday Rest Day), 34 exercises and six weeks of realistic history — including a
partially finished session today, so the dashboard, streak and charts are alive immediately. Deleting
`localStorage` or using **Reset demo data** re-seeds.

## Project layout

```
src/
├─ components/   # nav, rings, cards, sheet, form primitives, week strip
├─ data/         # exercises, plans, sample history, seed factory
├─ hooks/        # useWorkoutEngine (timer + phase state machine)
├─ lib/          # metrics, utils/theme, repository + storage adapters
├─ pages/        # Dashboard, ActiveWorkout, WorkoutComplete, Planner,
│                # Library, ExerciseDetail, Progress, Profile
└─ store/        # AppContext (state, actions, persistence)
```

Photography lives in `public/images/` (stock athlete photography plus four generated exercise shots
for shoulder press, hip thrust, plank and incline press).

`public/manus-routes.json` declares every page route for the platform.
