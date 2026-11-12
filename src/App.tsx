import { Suspense, lazy, useEffect } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { BottomNav } from './components/BottomNav'
import { ActiveWorkout } from './pages/ActiveWorkout'
import { Dashboard } from './pages/Dashboard'
import { ExerciseDetail } from './pages/ExerciseDetail'
import { Library } from './pages/Library'
import { Planner } from './pages/Planner'
import { Profile } from './pages/Profile'
import { WorkoutComplete } from './pages/WorkoutComplete'

// Recharts is only needed on the analytics screen, so it loads on demand.
const Progress = lazy(() =>
  import('./pages/Progress').then((module) => ({ default: module.Progress })),
)

export default function App() {
  const location = useLocation()

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [location.pathname])

  const immersive =
    location.pathname.startsWith('/workout/') || location.pathname.startsWith('/complete/')

  return (
    <div className="min-h-screen bg-coal">
      <div className="pointer-events-none fixed left-12 top-12 hidden xl:block">
        <p className="font-display text-[11px] font-semibold tracking-[0.42em] text-white/25">PULSEFIT</p>
        <span className="mt-3 block h-px w-10 bg-lime/40" />
        <p className="mt-3 text-[9.5px] uppercase tracking-[0.22em] text-white/15">
          Train with
          <br />
          intent
        </p>
      </div>
      <div className="pointer-events-none fixed right-12 top-12 hidden text-right xl:block">
        <p className="text-[9.5px] uppercase tracking-[0.22em] text-white/15">
          Programme
          <br />
          {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
        </p>
      </div>
      <div className="relative mx-auto min-h-screen w-full max-w-[480px] bg-ink lg:border-x lg:border-copper/15 lg:shadow-[0_0_120px_rgba(0,0,0,0.9)]">
        <Suspense
          fallback={
            <div className="flex min-h-screen items-center justify-center">
              <div className="h-9 w-9 animate-pulse rounded-full border-2 border-lime/30 border-t-lime" />
            </div>
          }
        >
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/progress" element={<Progress />} />
          <Route path="/library" element={<Library />} />
          <Route path="/library/:exerciseId" element={<ExerciseDetail />} />
          <Route path="/planner" element={<Planner />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/workout/:planId" element={<ActiveWorkout />} />
          <Route path="/complete/:sessionId" element={<WorkoutComplete />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
        {!immersive && <BottomNav />}
      </div>
    </div>
  )
}
