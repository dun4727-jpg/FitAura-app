# PulseFit — Premium Fitness Workout Planner

## 0. Scope check

The brief references an attached reference image, but only the written brief arrived. The written
brief is therefore the authoritative visual reference: dark charcoal canvas, neon-lime progress
card, purple lower-body card, pink upper-body card, white surfaces, circular progress rings,
large athlete photography, floating pill navigation, full-bleed exercise photography with a white
curved control sheet and a large digital timer.

The brief allows a local-first build when a backend is unavailable ("use local storage for a working
prototype and structure the application so Supabase can be integrated later"). This project is built
that way deliberately: a repository layer with a `LocalAdapter` implementation, plus a Supabase
adapter shim with the same interface and the SQL schema in `supabase/schema.sql`. Every screen and
every write path is fully functional; only the persistence target swaps.

## 1. Implementation approach

**Stack.** React 18 + TypeScript + Vite, Tailwind CSS 3 with a tokenised design system, React Router
for screen navigation, Recharts for the progress charts, Lucide for iconography, and Outfit/Inter for
typography. No server, no build-time secrets: the app is a static SPA, so publication is a plain
static build.

**State.** A single `AppProvider` holds the domain state (profile, workout plans, sessions, per-exercise
progress, notifications, active workout). Every mutation writes through `repository` into
`localStorage` under a versioned key, then re-hydrates selectors. Derived values (today's completion,
calories, streak, weekly totals) are computed by pure functions in `lib/metrics.ts` — no hardcoded
numbers anywhere on screen.

**Workout engine.** `ActiveWorkout` is driven by a `useWorkoutEngine` hook: a 1s tick, a per-exercise
countdown, an elapsed clock, rest phases, set counter, pause/resume, next/prev/restart/skip, and a
finish transition that writes a `WorkoutSession` plus `WorkoutProgress` rows and routes to the summary
screen. Timers keep running across screen changes only while the engine is mounted (full-screen route).

**Data model** (mirrors the requested entities exactly): `users`, `exercises`, `workout_plans`,
`workout_sessions`, `workout_progress`. Sample data seeds 9 muscle categories, 30+ exercises, 6 plans,
and 6 weeks of realistic session history so charts and streaks are alive on first launch.

**Deployment.** Static build (`vite build` → `dist`) declared through the project `build` config.

## 2. Project structure

```
pulsefit/
├─ index.html                 # shell, fonts, meta, theme color
├─ public/manus-routes.json   # route manifest
├─ src/
│  ├─ main.tsx                # mount + router
│  ├─ App.tsx                 # route table, shell frame
│  ├─ index.css               # tokens, Tailwind layers, base motion
│  ├─ types.ts                # domain types (DB row shapes)
│  ├─ data/
│  │  ├─ exercises.ts         # 30+ seeded exercises with imagery
│  │  ├─ plans.ts             # seeded plans + weekly schedule
│  │  └─ history.ts           # generated 6-week session history
│  ├─ lib/
│  │  ├─ repository.ts        # storage-agnostic CRUD facade
│  │  ├─ localAdapter.ts      # localStorage driver
│  │  ├─ supabaseAdapter.ts   # same interface, Supabase implementation
│  │  ├─ supabaseClient.ts    # env-driven client factory (unused until configured)
│  │  ├─ metrics.ts           # calories, streaks, aggregates, formatting
│  │  ├─ images.ts            # uploaded asset map
│  │  └─ cn.ts
│  ├─ store/AppContext.tsx    # provider, actions, selectors
│  ├─ hooks/
│  │  ├─ useWorkoutEngine.ts  # timer/state machine
│  │  └─ useLocalDraft.ts
│  ├─ components/
│  │  ├─ BottomNav.tsx        # floating pill nav, purple active dot
│  │  ├─ ProgressRing.tsx     # SVG ring, lime / white variants
│  │  ├─ WorkoutCard.tsx      # category-tinted card
│  │  ├─ StatCard.tsx
│  │  ├─ SectionHeader.tsx
│  │  ├─ Sheet.tsx            # bottom sheet modal
│  │  ├─ Field.tsx            # inputs, selects, chips
│  │  ├─ ExerciseCard.tsx
│  │  ├─ Toast.tsx
│  │  ├─ Screen.tsx           # mobile frame + page padding
│  │  └─ charts/*             # Recharts wrappers
│  └─ pages/
│     ├─ Dashboard.tsx
│     ├─ ActiveWorkout.tsx
│     ├─ WorkoutComplete.tsx
│     ├─ Planner.tsx
│     ├─ Library.tsx
│     ├─ ExerciseDetail.tsx
│     ├─ Progress.tsx
│     └─ Profile.tsx
└─ supabase/schema.sql        # tables, RLS, policies for later integration
```

## 3. Design

**Design Movement** — Performance editorial: the data density and restraint of a sports-science
report crossed with the physical confidence of a sneaker campaign. Reference points are Whoop's dark
instrument panels, Nike Training Club's full-bleed athlete photography, and Apple Fitness's ring grammar —
but composed with the generous negative space of a print magazine spread.

**Core Principles**

1. *One loud surface at a time.* The screen is charcoal; exactly one element (progress card, timer, CTA)
   is allowed to shout in neon. Everything else stays quiet so effort reads instantly.
2. *Numbers are the ornament.* No decorative texture, no gradients-for-gradients-sake. Type scale and
   tabular numerals do the visual work.
3. *Physical object logic.* Cards sit on the dark canvas like equipment on a gym floor: heavy 28px
   radii, a 1px inner light edge, a soft shadow that implies weight rather than glow.
4. *Colour is a category code, never decoration.* Lime = progress/today, purple = lower body, pink =
   upper body, lavender = core, blue = cardio, white = rest/recovery.

**Color Philosophy** — The canvas is `#0A0A0B` with `#141416` raised surfaces and `#1D1D21` hairlines:
the non-reflective black of a weight room at 6am, chosen so photography reads as lit and the neon reads
as emissive. Lime `#D8FF3E` is the app's pulse — earned progress, never ambient. Purple `#7C5CFF` and
lavender `#B8A8FF` mark the lower body and the active navigation state; pink `#FF7CAB` marks upper
body. White cards (`#FFFFFF` on charcoal) appear only where the user acts — the workout control sheet,
sheets, the active CTA — so "white = touch" becomes a learned affordance. A copper `#C87B4A` hairline is
used sparingly as the framed-device accent.

**Layout Paradigm** — A single narrow column (max 480px) centred on desktop with a visible device frame,
achromatic and generous on wide screens. Content is composed in horizontal "rails": a full-bleed athlete
image rail, an overlapping card rail, a chip rail, and a stacked card rail. The floating navigation is a
pill detached from the bottom edge, letting the last card bleed beneath it. Nothing is centred by reflex;
headlines are left-aligned, stat clusters are baseline-aligned in uneven columns.

**Signature Elements**

1. *The lime progress slab*: near-black type on neon, a white athlete thumbnail inset at the right, and a
   white circular ring that fills counter-clockwise.
2. *Tinted workout cards*: purple/pink/lavender fields with the athlete cropped from the waist up, title in
   condensed uppercase, with a white "play" puck anchored bottom-right.
3. *The white curved sheet*: a 32px-radius panel that rises over full-bleed exercise photography, carrying
   stats in a two-row grid and the timer numerals in tabular Outfit.

**Interaction Philosophy** — Motion should feel like a controlled rep: fast out, settled in. Every primary
action confirms itself physically (card press scales to 0.97, ring fills rather than jumps, sheet rises with
a slight overshoot). Timers are always visible and never modal-blocked, so pausing is one tap and never buried.

**Animation** — 180ms for control feedback (`cubic-bezier(.2,.8,.2,1)`), 320ms for sheet and route transitions,
600ms staggered entrance for card rails (40ms stagger). Progress rings animate their `stroke-dashoffset` over
700ms. Timer numerals use tabular figures and cross-fade on change instead of sliding. No parallax, no bounce
loops; ambient motion reserved for the live "recording" pulse on the active timer.

**Typography System** — Display/UI: **Outfit** (600/700) for headlines, numerals and buttons — geometric,
athletic, slightly wide. Body/meta: **Inter** (400/500) at 13–15px with 1.55 leading for instructions and
descriptions. Labels: Inter 600, 10–11px, `0.14em` tracking, uppercase. Numerals are always `tabular-nums`.
Hierarchy: greeting 13px caps → page title 30px → metric 40-56px → card title 17px → meta 12px.

**Brand Essence** — A training cockpit for people who take their programme seriously but not themselves:
structured, loud where it matters, and honest about the work. *Disciplined, charged, precise.*

**Brand Voice** — Direct, second person, verbs first; no motivational poster language. Example lines:
"Four sets left. Own the last one." / "Your week is 3 sessions from complete."

**Wordmark & Logo** — `PULSEFIT` set in Outfit 700 with the P's counter cut by a lime progress arc; the
standalone mark is that arc-in-a-square, used as favicon and in the nav's home state.

**Signature Brand Color** — Pulse Lime `#D8FF3E`.

## 4. Assets

Real fitness photography of athletes (squats, deadlifts, pressing, sprinting, core work, stretching,
portraits) sourced as licensed stock and uploaded to project storage. No placeholder grey boxes; each
exercise and plan references a specific uploaded image.

## 5. Explicit non-goals in this pass

Live Supabase credentials (no project/keys supplied) — schema + adapter + documented env switch instead.
Push notifications (browser-level) — in-app reminder settings persisted and surfaced on the dashboard.
