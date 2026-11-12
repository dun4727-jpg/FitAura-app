# PulseFit — Delivery TODO

## A. Foundation and design system
- [x] Plan written (`plan.md`) with stack, state model, structure, design language, asset plan.
- [x] Vite + React + TypeScript + Tailwind project scaffolded and running on port 3000.
- [x] Dark tokenised theme implemented: black/charcoal backgrounds, neon lime highlights, purple and
      lavender for lower body, pink for upper body, white cards and rounded surfaces, optional
      orange/copper frame accents, large rounded corners.
- [x] Outfit/Inter typography loaded with display, label and body hierarchy; tabular numerals.
- [x] Global motion: 180–320ms transitions, card rail stagger, ring fill, sheet rise.
- [x] Mobile-first responsive layout that also frames acceptably on desktop (side wordmark, copper
      hairline frame at ≥1024px).

## B. Domain, persistence, sample data
- [x] Types match the requested entities: users (id, name, email, profile_photo, fitness_level,
      fitness_goal, weight, height), exercises (id, name, category, description, target_muscles,
      difficulty, image_url, video_url), workout_plans (id, user_id, workout_name, category, duration,
      scheduled_day), workout_sessions (id, user_id, workout_plan_id, start_time, end_time,
      calories_burned, completion_status), workout_progress (id, user_id, exercise_id, sets,
      repetitions, duration, date).
- [x] Repository facade with a localStorage adapter plus a Supabase adapter of the same shape and a
      `supabase/schema.sql` including tables and row-level security, so Supabase can be integrated later.
- [x] All writes persist across reload; derived values computed from data, never hardcoded
      (verified: reload keeps an edited plan; calories/streak/totals computed from sessions).
- [x] Realistic sample data: 34 exercises across Chest, Back, Shoulders, Arms, Legs, Glutes, Abs,
      Cardio, Full Body, and 7 seeded plans (incl. rest day), with six weeks of session history.
- [x] Every exercise and plan card uses real athlete photography — no empty placeholder cards.

## C. Dashboard (home)
- [x] Profile section: profile picture, greeting "HI, [USER NAME]", fitness level label
      (Beginner/Intermediate/Advanced), notification icon with unread state.
- [x] Bright neon-green progress card: today's workout, category, duration, calories burned,
      completion percentage, small athlete photograph, circular progress indicator — dynamic values.
- [x] "Your Plan" section with tabs: All Workouts, Lower Body, Upper Body, Core, Cardio.
- [x] Workout cards show title, athlete photograph, duration, exercise count, category, target muscles,
      Start Workout button; lower body purple, upper body pink, core lavender, cardio blue.
- [x] Tapping Start Workout launches the full-screen active workout.

## D. Active workout + completion
- [x] Full-screen workout UI with large exercise photograph, exercise name, instructions.
- [x] Pause/resume, next, previous, skip, restart, complete controls.
- [x] Exercise countdown timer, rest timer, elapsed total duration, calories burned, set counter.
- [x] Large timer centred on screen; white curved bottom panel with statistics and floating icons.
- [x] Start / pause / resume / skip / next / restart / complete all work; timers are dynamic
      (verified: countdown ticks 00:56 → 00:53, pause freezes, resume continues, restart resets to 00:56).
- [x] Finishing writes a session with calories, completion status, duration and per-exercise progress,
      then shows a completion screen with statistics.

## E. Workout planner
- [x] Create custom plans: name, day, category, duration, goal, sets, reps, rest, exercises, coach note.
- [x] Weekly calendar with Monday Lower Body → Sunday Rest Day defaults, editable per day, rest days
      schedulable.
- [x] Edit and delete existing plans; changes persist and reflect on the dashboard
      (verified: create → reload persists, edit saves, delete removes the day's plan).

## F. Exercise library
- [x] Nine categories (Chest, Back, Shoulders, Arms, Legs, Glutes, Abs, Cardio, Full Body) with imagery.
- [x] Each exercise exposes name, demonstration image, description, target muscles, difficulty,
      recommended sets, recommended reps, rest duration.
- [x] Search and filtering work (text + category + difficulty); "glute" narrows 34 → 11 results.

## G. Progress and analytics
- [x] Totals: workouts completed, workout hours, calories burned.
- [x] Weekly and monthly filters; weekly activity chart, monthly activity chart.
- [x] Workout streak, weight tracking series, fitness goal completion ring.
- [x] Recharts charts and circular indicators, values derived from sessions.

## H. Profile and settings
- [x] Editable name, profile photo, age, height, weight, fitness level, fitness goals, preferred
      duration, workout reminders, measurement preferences.
- [x] Notification and account settings (reminder toggles, units, reset data, storage target).
- [x] Changes persist and propagate to the dashboard and analytics (units switch converts displayed
      height/weight and weight trend to lb/in).

## I. Navigation and delivery
- [x] Floating rounded bottom navigation with Home, Progress, Workouts, Profile and a purple circular
      highlight for the active item; works across all screens.
- [x] `/manus-routes.json` reflects every route; static build config declared (`npm run build` → dist).
- [x] Diagnostics clean (TypeScript), production build passes, 32/32 interaction checks with zero
      console errors, checkpoint pushed.
