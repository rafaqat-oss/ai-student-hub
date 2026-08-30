import { MotionConfig } from "framer-motion";
import { Component, lazy, Suspense, useEffect, type ReactNode } from "react";
import { HashRouter, Link, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { AppShell, Toaster } from "./components/layout";
import { Button, Logo, Skeleton } from "./components/ui";
import { useMe, useStore } from "./lib/store";

const Landing = lazy(() => import("./pages/Landing"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Assistant = lazy(() => import("./pages/Assistant"));
const Homework = lazy(() => import("./pages/Homework"));
const QuizPage = lazy(() => import("./pages/Quiz"));
const NotesPage = lazy(() => import("./pages/Notes"));
const FlashcardsPage = lazy(() => import("./pages/Flashcards"));
const Planner = lazy(() => import("./pages/Planner"));
const AssignmentsPage = lazy(() => import("./pages/Assignments"));
const CoursesPage = lazy(() => import("./pages/Courses"));
const Analytics = lazy(() => import("./pages/Analytics"));
const Admin = lazy(() => import("./pages/Admin"));
const AcademyHome = lazy(() => import("./pages/Academy"));
const CourseDetail = lazy(() => import("./pages/CourseDetail"));
const CoursePlayer = lazy(() => import("./pages/CoursePlayer"));
const AdminAcademyTab = lazy(() => import("./pages/AdminAcademy"));
import { HistoryPage, ProfilePage, SettingsPage } from "./pages/ProfileSettings";
import AuthPage, { Onboarding, VerifyScreen } from "./pages/Auth";
import { AchievementsPage, CertificateViewPage, LeaderboardPage, VerifyCertificatePage } from "./pages/Extras";

/* ---------------- error boundary ---------------- */

class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  componentDidCatch(error: Error, info: { componentStack?: string }) {
    console.error("[AI Student Hub] Uncaught error:", error, info.componentStack);
  }
  render() {
    if (this.state.error) {
      return (
        <div className="ambient flex min-h-screen flex-col items-center justify-center bg-canvas px-5 text-center">
          <Logo size={40} />
          <h1 className="mt-6 font-display text-[28px] font-bold text-ink">Something went wrong</h1>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-ink3">
            An unexpected error interrupted the app. Your data is safe — reload to pick up right where you left off.
          </p>
          <code className="mt-4 max-w-lg break-words rounded-xl border border-line bg-raised px-4 py-2.5 font-mono text-[11.5px] text-rose-600 dark:text-rose-400">
            {this.state.error.message}
          </code>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <Button onClick={() => window.location.reload()}>Reload app</Button>
            <Button variant="outline" onClick={() => { this.setState({ error: null }); window.location.hash = "#/"; }}>Go home</Button>
            <Button variant="ghost" onClick={() => { localStorage.removeItem("aishub-store"); window.location.reload(); }}>Reset local data</Button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

/* ---------------- guards ---------------- */

function PageLoader() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-8 w-56" />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-[104px]" />)}
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <Skeleton className="h-64 lg:col-span-2" />
        <Skeleton className="h-64" />
      </div>
    </div>
  );
}

function AuthedArea() {
  const me = useMe();
  const location = useLocation();
  if (!me) return <Navigate to="/auth" replace />;
  if (!me.verified && location.pathname !== "/verify") return <Navigate to="/verify" replace />;
  if (me.verified && !me.onboarded && location.pathname !== "/onboarding") return <Navigate to="/onboarding" replace />;
  return <AppShell />;
}

function PublicOnly({ children }: { children: ReactNode }) {
  const me = useMe();
  if (me?.verified && me.onboarded) return <Navigate to="/app" replace />;
  return <>{children}</>;
}

function RootRedirect() {
  const me = useMe();
  if (me) {
    if (!me.verified) return <Navigate to="/verify" replace />;
    if (!me.onboarded) return <Navigate to="/onboarding" replace />;
    return <Navigate to="/app" replace />;
  }
  return <Navigate to="/landing" replace />;
}

/* ---------------- 404 / 500 ---------------- */

function NotFound() {
  return (
    <div className="ambient flex min-h-screen flex-col items-center justify-center bg-canvas px-5 text-center">
      <p className="font-display text-[90px] font-bold leading-none tracking-tight text-royal">404</p>
      <h1 className="mt-3 font-display text-[24px] font-bold text-ink">This page skipped class</h1>
      <p className="mt-2 max-w-sm text-sm leading-relaxed text-ink3">The link is broken or the page moved. Head back somewhere useful.</p>
      <div className="mt-6 flex gap-2">
        <Link to="/app"><Button>Go to dashboard</Button></Link>
        <Link to="/landing"><Button variant="outline">Landing page</Button></Link>
      </div>
    </div>
  );
}

/* ---------------- reminder engine (deadline notifications) ---------------- */

function useDeadlineReminders() {
  const me = useMe();
  const addNotif = useStore((st) => st.addNotif);
  const assignments = useStore((st) => st.assignments);
  useEffect(() => {
    if (!me) return;
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const tomorrow = +today + 86400000;
    const dueSoon = assignments.filter((a) => a.userId === me.id && a.status !== "completed" && +new Date(a.dueDate) >= +today && +new Date(a.dueDate) < tomorrow + 86400000);
    const key = `aishub-reminded-${new Date().toDateString()}`;
    let reminded: string[] = [];
    try { reminded = JSON.parse(localStorage.getItem(key) ?? "[]"); } catch { /* ignore */ }
    const fresh = dueSoon.filter((a) => !reminded.includes(a.id));
    if (fresh.length) {
      fresh.forEach((a) => addNotif({ kind: "deadline", title: "Deadline approaching", body: `“${a.title}” is due ${+new Date(a.dueDate) < tomorrow ? "today" : "tomorrow"}.` }));
      try { localStorage.setItem(key, JSON.stringify([...reminded, ...fresh.map((a) => a.id)])); } catch { /* ignore */ }
    }
  }, [me, assignments, addNotif]);
}

function ShellWithReminders() {
  useDeadlineReminders();
  return null;
}

/* ---------------- app ---------------- */

export default function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <HashRouter>
          <Suspense fallback={<div className="flex min-h-screen items-center justify-center bg-canvas"><Logo size={42} /></div>}>
            <Routes>
              <Route path="/" element={<RootRedirect />} />
              <Route path="/landing" element={<Landing />} />
              <Route path="/auth" element={<PublicOnly><AuthPage /></PublicOnly>} />
              <Route path="/verify" element={<VerifyScreen />} />
              <Route path="/onboarding" element={<Onboarding />} />
              <Route path="/app" element={<AuthedArea />}>
                <Route index element={<Suspense fallback={<PageLoader />}><Dashboard /></Suspense>} />
                <Route path="assistant" element={<Suspense fallback={<PageLoader />}><Assistant /></Suspense>} />
                <Route path="homework" element={<Suspense fallback={<PageLoader />}><Homework /></Suspense>} />
                <Route path="quiz" element={<Suspense fallback={<PageLoader />}><QuizPage /></Suspense>} />
                <Route path="notes" element={<Suspense fallback={<PageLoader />}><NotesPage /></Suspense>} />
                <Route path="flashcards" element={<Suspense fallback={<PageLoader />}><FlashcardsPage /></Suspense>} />
                <Route path="planner" element={<Suspense fallback={<PageLoader />}><Planner /></Suspense>} />
                <Route path="assignments" element={<Suspense fallback={<PageLoader />}><AssignmentsPage /></Suspense>} />
                <Route path="my-courses" element={<Suspense fallback={<PageLoader />}><CoursesPage /></Suspense>} />
                <Route path="my-courses/:courseId" element={<Suspense fallback={<PageLoader />}><CoursesPage /></Suspense>} />
                <Route path="courses" element={<Suspense fallback={<PageLoader />}><AcademyHome /></Suspense>} />
                <Route path="courses/:courseId" element={<Suspense fallback={<PageLoader />}><CourseDetail /></Suspense>} />
                <Route path="courses/:courseId/learn" element={<Suspense fallback={<PageLoader />}><CoursePlayer /></Suspense>} />
                <Route path="achievements" element={<Suspense fallback={<PageLoader />}><AchievementsPage /></Suspense>} />
                <Route path="leaderboard" element={<Suspense fallback={<PageLoader />}><LeaderboardPage /></Suspense>} />
                <Route path="analytics" element={<Suspense fallback={<PageLoader />}><Analytics /></Suspense>} />
                <Route path="history" element={<Suspense fallback={<PageLoader />}><HistoryPage /></Suspense>} />
                <Route path="profile" element={<Suspense fallback={<PageLoader />}><ProfilePage /></Suspense>} />
                <Route path="settings" element={<Suspense fallback={<PageLoader />}><SettingsPage /></Suspense>} />
                <Route path="admin" element={<Suspense fallback={<PageLoader />}><Admin /></Suspense>} />
                <Route path="admin/academy" element={<Suspense fallback={<PageLoader />}><AdminAcademyTab /></Suspense>} />
                <Route path="admin/:tab" element={<Suspense fallback={<PageLoader />}><Admin /></Suspense>} />
                <Route path="*" element={<NotFound />} />
              </Route>
              <Route path="/certificate/:certId" element={<CertificateViewPage />} />
              <Route path="/verify-certificate" element={<VerifyCertificatePage />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
          <ShellWithReminders />
          <Toaster />
        </HashRouter>
      </MotionConfig>
    </ErrorBoundary>
  );
}
