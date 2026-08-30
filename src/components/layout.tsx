import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft, BarChart3, Bell, BookOpen, CalendarDays, Check, ChevronLeft, ClipboardList, Cpu, Flag, FolderKanban,
  GraduationCap, LayoutDashboard, Layers, ListChecks, LogOut, Medal, Menu, MessageSquare, Moon, Monitor, Search, Settings,
  Shield, SlidersHorizontal, Sparkles, StickyNote, Sun, Trophy, User, Users, X, Zap,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { aiLimitFor, todayUsageCount, useMe, useSettings, useStore, type Notif } from "../lib/store";
import { bindAcademyUser } from "../lib/academy";
import { cx, fmtRelative } from "../lib/utils";
import { Avatar, Badge, Button, Kbd, Logo } from "./ui";
import { registerCatalog } from "../lib/academy";
import { useVisibleCatalog } from "../pages/Academy";

/* ---------------- navigation model ---------------- */

const NAV = [
  { to: "/app", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/app/assistant", label: "AI Study Assistant", icon: Sparkles },
  { to: "/app/homework", label: "Homework Helper", icon: GraduationCap },
  { to: "/app/quiz", label: "Quiz Generator", icon: ListChecks },
  { to: "/app/notes", label: "Notes", icon: StickyNote },
  { to: "/app/flashcards", label: "Flashcards", icon: Layers },
  { to: "/app/planner", label: "Study Planner", icon: CalendarDays },
  { to: "/app/assignments", label: "Assignments", icon: ClipboardList },
  { to: "/app/courses", label: "Course Academy", icon: GraduationCap },
  { to: "/app/my-courses", label: "My Courses", icon: FolderKanban },
  { to: "/app/analytics", label: "Progress", icon: BarChart3 },
  { to: "/app/history", label: "AI Chat History", icon: MessageSquare },
  { to: "/app/achievements", label: "Achievements", icon: Trophy },
  { to: "/app/leaderboard", label: "Leaderboard", icon: Medal },
  { to: "/app/profile", label: "Profile", icon: User },
  { to: "/app/settings", label: "Settings", icon: Settings },
];

const ADMIN_NAV = [
  { to: "/app/admin", label: "Admin Dashboard", icon: Shield, end: true },
  { to: "/app/admin/users", label: "Users", icon: Users },
  { to: "/app/admin/courses", label: "Courses", icon: BookOpen },
  { to: "/app/admin/academy", label: "Academy Manager", icon: GraduationCap },
  { to: "/app/admin/content", label: "Content & Reports", icon: Flag },
  { to: "/app/admin/ai-usage", label: "AI Usage", icon: Cpu },
  { to: "/app/admin/settings", label: "System Settings", icon: SlidersHorizontal },
];

const TITLES: Record<string, string> = {
  "/app": "Dashboard", "/app/assistant": "AI Study Assistant", "/app/homework": "Homework Helper", "/app/quiz": "Quiz Generator",
  "/app/notes": "Notes", "/app/flashcards": "Flashcards", "/app/planner": "Study Planner", "/app/assignments": "Assignments",
  "/app/courses": "Course Academy", "/app/my-courses": "My Courses", "/app/analytics": "Progress Analytics", "/app/history": "AI Chat History",
  "/app/achievements": "Achievements", "/app/leaderboard": "Leaderboard", "/app/profile": "Profile",
  "/app/settings": "Settings", "/app/admin": "Admin Dashboard", "/app/admin/users": "Manage Users", "/app/admin/courses": "Manage Courses",
  "/app/admin/academy": "Academy Manager", "/app/admin/content": "Content & Reports", "/app/admin/ai-usage": "AI Usage", "/app/admin/settings": "System Settings",
};

function useTitle(path: string): string {
  if (TITLES[path]) return TITLES[path];
  for (const [k, v] of Object.entries(TITLES)) if (path.startsWith(k + "/")) return v;
  return "AI Student Hub";
}

/* ---------------- theme ---------------- */

export function useThemeEffect() {
  const settings = useSettings();
  useEffect(() => {
    const root = document.documentElement;
    const apply = () => {
      const dark = settings.theme === "dark" || (settings.theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
      root.classList.toggle("dark", dark);
    };
    apply();
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [settings.theme]);
}

export function ThemeToggle() {
  const settings = useSettings();
  const setSettings = useStore((s) => s.setSettings);
  const next = settings.theme === "light" ? "dark" : settings.theme === "dark" ? "system" : "light";
  const Icon = settings.theme === "dark" ? Moon : settings.theme === "light" ? Sun : Monitor;
  return (
    <button onClick={() => setSettings({ theme: next })} aria-label={`Theme: ${settings.theme}. Click to change.`}
      className="flex h-9 w-9 items-center justify-center rounded-[10px] border border-line bg-surface text-ink2 transition-colors hover:bg-raised hover:text-ink">
      <Icon className="h-4 w-4" />
    </button>
  );
}

/* ---------------- notifications ---------------- */

const NOTIF_ICON: Record<Notif["kind"], { icon: typeof Bell; cls: string }> = {
  deadline: { icon: ClipboardList, cls: "bg-amber-100 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400" },
  reminder: { icon: Zap, cls: "bg-sky-100 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400" },
  result: { icon: Check, cls: "bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400" },
  recommendation: { icon: Sparkles, cls: "bg-violet-100 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400" },
  system: { icon: Bell, cls: "bg-royalsoft text-royal" },
};

function NotifBell() {
  const [open, setOpen] = useState(false);
  const allNotifs = useStore((s) => s.notifs);
  const sessionId = useStore((s) => s.sessionId);
  const notifs = useMemo(() => allNotifs.filter((n) => n.userId === sessionId), [allNotifs, sessionId]);
  const markNotifRead = useStore((s) => s.markNotifRead);
  const markAll = useStore((s) => s.markAllNotifsRead);
  const remove = useStore((s) => s.deleteNotif);
  const ref = useRef<HTMLDivElement>(null);
  const unread = notifs.filter((n) => !n.read).length;

  useEffect(() => {
    const onClick = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen((o) => !o)} aria-label={`Notifications, ${unread} unread`}
        className="relative flex h-9 w-9 items-center justify-center rounded-[10px] border border-line bg-surface text-ink2 transition-colors hover:bg-raised hover:text-ink">
        <Bell className="h-4 w-4" />
        {unread > 0 && (
          <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute -right-1 -top-1 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
            {unread}
          </motion.span>
        )}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: 8, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 6, scale: 0.98 }} transition={{ duration: 0.16 }}
            className="card absolute right-0 z-50 mt-2 w-[min(92vw,360px)] overflow-hidden">
            <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
              <span className="font-display text-sm font-bold text-ink">Notifications</span>
              <button onClick={markAll} className="text-xs font-semibold text-royal hover:underline">Mark all read</button>
            </div>
            <div className="max-h-[340px] overflow-y-auto">
              {notifs.length === 0 && <p className="px-4 py-8 text-center text-sm text-ink3">You're all caught up 🎉</p>}
              {notifs.slice(0, 12).map((n) => {
                const meta = NOTIF_ICON[n.kind];
                const I = meta.icon;
                return (
                  <div key={n.id} className={cx("group flex gap-3 border-b border-linesoft px-4 py-3 transition-colors last:border-0 hover:bg-raised", !n.read && "bg-royalsoft/40")}>
                    <button className="text-left flex-1" onClick={() => markNotifRead(n.id)}>
                      <div className="flex items-start gap-2.5">
                        <span className={cx("mt-0.5 rounded-lg p-1.5", meta.cls)}><I className="h-3.5 w-3.5" /></span>
                        <div className="min-w-0 flex-1">
                          <p className={cx("text-[13px] leading-snug", n.read ? "font-medium text-ink2" : "font-bold text-ink")}>{n.title}</p>
                          <p className="mt-0.5 text-xs leading-snug text-ink3">{n.body}</p>
                          <p className="mt-1 text-[10.5px] font-medium uppercase tracking-wide text-ink3/80">{fmtRelative(n.createdAt)}</p>
                        </div>
                        {!n.read && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-royal" aria-label="Unread" />}
                      </div>
                    </button>
                    <button onClick={() => remove(n.id)} aria-label="Dismiss notification" className="self-start rounded p-1 text-ink3 opacity-0 transition-opacity hover:text-rose-500 group-hover:opacity-100">
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ---------------- user menu ---------------- */

function UserMenu() {
  const me = useMe();
  const logout = useStore((s) => s.logout);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const isAdmin = me?.role === "admin" || me?.role === "superadmin" || me?.role === "moderator";

  useEffect(() => {
    const onClick = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  if (!me) return null;
  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen((o) => !o)} aria-label="Account menu" className="flex items-center gap-2 rounded-full transition-opacity hover:opacity-85">
        <Avatar name={me.name} color={me.color} src={me.avatar} size={34} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }} transition={{ duration: 0.15 }}
            className="card absolute right-0 z-50 mt-2 w-60 overflow-hidden py-1.5">
            <div className="border-b border-line px-4 pb-2.5 pt-1">
              <p className="truncate text-sm font-bold text-ink">{me.name}</p>
              <p className="truncate text-xs text-ink3">{me.email}</p>
              <div className="mt-1.5 flex gap-1.5">
                <Badge tone={me.plan === "premium" ? "violet" : "gray"}>{me.plan === "premium" ? "Premium" : "Free plan"}</Badge>
                {isAdmin && <Badge tone="royal">{me.role}</Badge>}
              </div>
            </div>
            {[
              { label: "Profile", icon: User, to: "/app/profile" },
              { label: "Settings", icon: Settings, to: "/app/settings" },
              ...(isAdmin ? [{ label: "Admin panel", icon: Shield, to: "/app/admin" }] : []),
            ].map((item) => (
              <button key={item.to} onClick={() => { setOpen(false); navigate(item.to); }}
                className="flex w-full items-center gap-2.5 px-4 py-2 text-left text-[13px] font-medium text-ink2 transition-colors hover:bg-linesoft hover:text-ink">
                <item.icon className="h-4 w-4" /> {item.label}
              </button>
            ))}
            <button onClick={() => { setOpen(false); logout(); navigate("/"); }}
              className="flex w-full items-center gap-2.5 border-t border-line px-4 py-2 text-left text-[13px] font-semibold text-rose-600 transition-colors hover:bg-rose-50 dark:hover:bg-rose-500/10">
              <LogOut className="h-4 w-4" /> Log out
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ---------------- command palette ---------------- */

function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const meId = useStore((s) => s.sessionId);
  const s = useStore();

  useEffect(() => { if (open) { setQuery(""); setActive(0); setTimeout(() => inputRef.current?.focus(), 30); } }, [open]);

  const results = useMemo(() => {
    if (!meId) return [];
    const q = query.trim().toLowerCase();
    const items: { id: string; label: string; sub: string; icon: typeof Search; to: string }[] = [];
    const push = (label: string, sub: string, icon: typeof Search, to: string, hay?: string) => {
      if (!q || (hay ?? label).toLowerCase().includes(q)) items.push({ id: `${to}-${label}`, label, sub, icon, to });
    };
    push("Ask the AI assistant", "Action", Sparkles, "/app/assistant");
    push("Generate a quiz", "Action", ListChecks, "/app/quiz");
    push("Create a note", "Action", StickyNote, "/app/notes?new=1");
    push("Add assignment", "Action", ClipboardList, "/app/assignments?new=1");
    push("Review flashcards", "Action", Layers, "/app/flashcards");
    push("Toggle dark mode", "Action", Moon, "#theme");
    s.courses.filter((c) => c.userId === meId).forEach((c) => push(c.name, `My course · ${c.code}`, FolderKanban, `/app/my-courses/${c.id}`));
    push("Course Academy", "Browse & enroll", GraduationCap, "/app/courses");
    push("Achievements & badges", "Gamification", Trophy, "/app/achievements");
    push("Leaderboard", "Community rankings", Medal, "/app/leaderboard");
    push("Verify a certificate", "Public lookup", Shield, "/verify-certificate");
    s.notes.filter((n) => n.userId === meId).forEach((n) => push(n.title, "Note", StickyNote, "/app/notes"));
    s.assignments.filter((a) => a.userId === meId).forEach((a) => push(a.title, "Assignment", ClipboardList, "/app/assignments"));
    s.quizzes.filter((x) => x.userId === meId).forEach((x) => push(x.title, "Quiz", ListChecks, "/app/quiz"));
    s.convos.filter((c) => c.userId === meId).forEach((c) => push(c.title, "AI conversation", MessageSquare, `/app/assistant?c=${c.id}`));
    s.cards.filter((c) => c.userId === meId).slice(0, 4).forEach((c) => push(c.front, "Flashcard", Layers, "/app/flashcards"));
    return items.slice(0, 9);
  }, [query, s, meId]);

  const run = useCallback((item: { to: string }) => {
    onClose();
    if (item.to === "#theme") {
      const cur = useStore.getState();
      const theme = cur.settingsMap[meId ?? ""]?.theme ?? "light";
      cur.setSettings({ theme: theme === "dark" ? "light" : "dark" });
      return;
    }
    navigate(item.to);
  }, [navigate, onClose, meId]);

  useEffect(() => setActive(0), [results.length]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[95] flex items-start justify-center bg-[#0a0d1e]/55 px-4 pt-[12vh] backdrop-blur-[3px]"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
          <motion.div role="dialog" aria-modal="true" aria-label="Global search"
            initial={{ opacity: 0, y: -14, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -10, scale: 0.98 }} transition={{ duration: 0.16 }}
            className="card w-full max-w-xl overflow-hidden">
            <div className="flex items-center gap-3 border-b border-line px-4">
              <Search className="h-4 w-4 shrink-0 text-ink3" />
              <input ref={inputRef} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search notes, courses, assignments, quizzes…"
                className="h-12 w-full bg-transparent text-sm text-ink placeholder:text-ink3 focus:outline-none"
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(a + 1, results.length - 1)); }
                  if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
                  if (e.key === "Enter" && results[active]) run(results[active]);
                  if (e.key === "Escape") onClose();
                }} />
              <Kbd>esc</Kbd>
            </div>
            <div className="max-h-[46vh] overflow-y-auto py-1.5">
              {results.length === 0 && <p className="px-4 py-8 text-center text-sm text-ink3">No matches for “{query}”.</p>}
              {results.map((r, i) => (
                <button key={r.id} onMouseEnter={() => setActive(i)} onClick={() => run(r)}
                  className={cx("flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors", i === active ? "bg-royalsoft" : "hover:bg-linesoft")}>
                  <span className={cx("rounded-lg p-1.5", i === active ? "bg-royal text-white" : "bg-linesoft text-ink2")}><r.icon className="h-3.5 w-3.5" /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13.5px] font-semibold text-ink">{r.label}</span>
                    <span className="block text-[11px] text-ink3">{r.sub}</span>
                  </span>
                </button>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ---------------- toaster ---------------- */

export function Toaster() {
  const toasts = useStore((s) => s.toasts);
  const dismiss = useStore((s) => s.dismissToast);
  return (
    <div className="pointer-events-none fixed bottom-20 right-4 z-[99] flex w-[min(92vw,360px)] flex-col gap-2 sm:bottom-5" aria-live="polite">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div key={t.id} layout initial={{ opacity: 0, x: 40, scale: 0.96 }} animate={{ opacity: 1, x: 0, scale: 1 }} exit={{ opacity: 0, x: 30, scale: 0.96 }} transition={{ type: "spring", damping: 26, stiffness: 380 }}
            className={cx("card pointer-events-auto flex items-start gap-3 p-3.5 shadow-xl", t.kind === "error" && "border-rose-300 dark:border-rose-500/40", t.kind === "success" && "border-emerald-300 dark:border-emerald-500/40")}>
            <span className={cx("mt-0.5 rounded-lg p-1.5", t.kind === "success" ? "bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400" : t.kind === "error" ? "bg-rose-100 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400" : "bg-sky-100 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400")}>
              {t.kind === "success" ? <Check className="h-4 w-4" /> : t.kind === "error" ? <X className="h-4 w-4" /> : <Bell className="h-4 w-4" />}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-bold text-ink">{t.title}</p>
              {t.body && <p className="mt-0.5 text-xs leading-snug text-ink3">{t.body}</p>}
            </div>
            <button onClick={() => dismiss(t.id)} aria-label="Dismiss" className="rounded p-1 text-ink3 hover:text-ink"><X className="h-3.5 w-3.5" /></button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

/* ---------------- sidebar ---------------- */

function SideLink({ item, collapsed }: { item: (typeof NAV)[number]; collapsed: boolean }) {
  return (
    <NavLink to={item.to} end={"end" in item && item.end}
      className={({ isActive }) => cx(
        "group relative flex items-center gap-3 rounded-[10px] px-3 py-2 text-[13.5px] font-semibold transition-all duration-150",
        isActive ? "bg-royalsoft text-royal" : "text-ink2 hover:bg-linesoft hover:text-ink",
        collapsed && "justify-center px-2"
      )}
      title={collapsed ? item.label : undefined}>
      {({ isActive }) => (
        <>
          {isActive && <motion.span layoutId="nav-pill" className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-full bg-royal" />}
          <item.icon className="h-[17px] w-[17px] shrink-0" />
          {!collapsed && <span className="truncate">{item.label}</span>}
        </>
      )}
    </NavLink>
  );
}

function Sidebar({ collapsed, onToggle, mobile = false, onNavigate }: { collapsed: boolean; onToggle?: () => void; mobile?: boolean; onNavigate?: () => void }) {
  const me = useMe();
  const isAdmin = me?.role === "admin" || me?.role === "superadmin" || me?.role === "moderator";
  const used = useStore((s) => todayUsageCount(s, s.sessionId ?? ""));
  const limit = useStore((s) => aiLimitFor(s, s.users.find((u) => u.id === s.sessionId) ?? null));
  const pct = limit > 0 ? Math.min(100, (used / limit) * 100) : 0;

  const content = (
    <div className="flex h-full flex-col">
      <div className={cx("flex items-center gap-2 px-4 pb-4 pt-5", collapsed && "justify-center px-2")}>
        <Link to="/app" onClick={onNavigate}><Logo size={32} withText={!collapsed} /></Link>
        {onToggle && (
          <button onClick={onToggle} aria-label="Close menu" className="ml-auto rounded-lg p-1.5 text-ink3 hover:bg-linesoft hover:text-ink lg:hidden"><X className="h-4 w-4" /></button>
        )}
      </div>
      <nav className="flex-1 space-y-6 overflow-y-auto px-3 pb-4" aria-label="Main navigation">
        <div className="space-y-0.5">
          {NAV.map((item) => (
            <div key={item.to} onClick={onNavigate}><SideLink item={item} collapsed={collapsed} /></div>
          ))}
        </div>
        {isAdmin && (
          <div>
            {!collapsed && <p className="mb-1.5 px-3 text-[10.5px] font-bold uppercase tracking-[0.14em] text-ink3">Admin</p>}
            <div className="space-y-0.5">
              {ADMIN_NAV.map((item) => (
                <div key={item.to} onClick={onNavigate}><SideLink item={item} collapsed={collapsed} /></div>
              ))}
            </div>
          </div>
        )}
      </nav>
      <div className={cx("border-t border-line p-3", collapsed && "px-2")}>
        <div className={cx("rounded-xl bg-raised p-3", collapsed && "hidden")}>
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-[11.5px] font-bold text-ink2"><Cpu className="h-3.5 w-3.5 text-royal" /> AI requests</span>
            <span className="font-mono text-[11px] font-bold text-ink2">{used}/{limit}</span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-linesoft">
            <div className={cx("h-full rounded-full", pct > 90 ? "bg-rose-500" : "grad-primary")} style={{ width: `${pct}%` }} />
          </div>
          <p className="mt-1.5 text-[10.5px] leading-snug text-ink3">{me?.plan === "premium" ? "Premium daily limit" : "Free daily limit — resets at midnight"}</p>
        </div>
      </div>
    </div>
  );

  if (mobile) return <div className="flex h-full w-[270px] flex-col bg-surface">{content}</div>;
  return (
    <aside className={cx("sticky top-0 hidden h-screen shrink-0 border-r border-line bg-surface transition-[width] duration-300 lg:block", collapsed ? "w-[68px]" : "w-[248px]")}>
      {content}
      {onToggle && (
        <button onClick={onToggle} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="absolute -right-3 top-16 z-10 hidden h-6 w-6 items-center justify-center rounded-full border border-line bg-surface text-ink3 shadow-sm transition-all hover:text-royal lg:flex">
          <ChevronLeft className={cx("h-3.5 w-3.5 transition-transform duration-300", collapsed && "rotate-180")} />
        </button>
      )}
    </aside>
  );
}

/* ---------------- shell ---------------- */

export function AppShell() {
  const [collapsed, setCollapsed] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [palette, setPalette] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const title = useTitle(location.pathname);
  useThemeEffect();
  const me = useMe();
  const visibleCourses = useVisibleCatalog();

  useEffect(() => {
    if (me) bindAcademyUser(me.id, me.name);
    registerCatalog(visibleCourses);
  }, [me?.id, me?.name, visibleCourses]);

  useEffect(() => { setDrawer(false); }, [location.pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPalette((p) => !p);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const BOTTOM_LABELS: Record<string, string> = { "/app": "Home", "/app/courses": "Courses", "/app/assistant": "AI", "/app/planner": "Planner", "/app/profile": "Profile" };
  const bottomNav = ["/app", "/app/courses", "/app/assistant", "/app/planner", "/app/profile"]
    .map((to) => NAV.find((n) => n.to === to))
    .filter((n): n is (typeof NAV)[number] => Boolean(n));

  return (
    <div className="flex min-h-screen bg-canvas">
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed((c) => !c)} />

      {/* mobile drawer */}
      <AnimatePresence>
        {drawer && (
          <motion.div className="fixed inset-0 z-[80] lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-[#0a0d1e]/55" onClick={() => setDrawer(false)} />
            <motion.div initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }} transition={{ type: "spring", damping: 30, stiffness: 320 }} className="absolute inset-y-0 left-0 shadow-2xl">
              <Sidebar collapsed={false} mobile onNavigate={() => setDrawer(false)} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="glass sticky top-0 z-40 flex h-[60px] items-center gap-3 border-b border-line px-4 sm:px-6">
          <button onClick={() => setDrawer(true)} aria-label="Open menu" className="rounded-[10px] border border-line bg-surface p-2 text-ink2 lg:hidden">
            <Menu className="h-4 w-4" />
          </button>
          {location.pathname !== "/app" && (
            <button onClick={() => (window.history.length > 2 ? navigate(-1) : navigate("/app"))} aria-label="Go back"
              className="rounded-[10px] border border-line bg-surface p-2 text-ink2 transition-colors hover:border-royal/40 hover:bg-royalsoft hover:text-royal">
              <ArrowLeft className="h-4 w-4" />
            </button>
          )}
          <h1 className="min-w-0 flex-1 truncate font-display text-[16px] font-bold tracking-tight text-ink">{title}</h1>
          <button onClick={() => setPalette(true)}
            className="hidden h-9 items-center gap-2 rounded-[10px] border border-line bg-surface px-3 text-[13px] font-medium text-ink3 transition-colors hover:bg-raised hover:text-ink2 md:flex">
            <Search className="h-3.5 w-3.5" /> Search… <Kbd>⌘K</Kbd>
          </button>
          <button onClick={() => setPalette(true)} aria-label="Search" className="rounded-[10px] border border-line bg-surface p-2 text-ink2 md:hidden">
            <Search className="h-4 w-4" />
          </button>
          <ThemeToggle />
          <NotifBell />
          <UserMenu />
        </header>

        <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-6 pb-24 sm:px-6 lg:pb-8">
          <Outlet />
        </main>

        {/* mobile bottom nav */}
        <nav className="glass fixed inset-x-0 bottom-0 z-40 flex items-center justify-around border-t border-line py-1.5 lg:hidden" aria-label="Mobile navigation">
          {bottomNav.map((item) => (
            <NavLink key={item.to} to={item.to} end={"end" in item && item.end}
              className={({ isActive }) => cx("flex flex-col items-center gap-0.5 rounded-xl px-3 py-1.5 text-[10px] font-semibold transition-colors", isActive ? "text-royal" : "text-ink3")}>
              {({ isActive }) => (
                <>
                  <span className={cx("rounded-lg p-1 transition-colors", isActive && "bg-royalsoft")}><item.icon className="h-[18px] w-[18px]" /></span>
                  {BOTTOM_LABELS[item.to] ?? item.label.split(" ")[0]}
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </div>

      <CommandPalette open={palette} onClose={() => setPalette(false)} />
    </div>
  );
}

/* ---------------- small helpers used across pages ---------------- */

export function QuickAction({ icon: Icon, label, onClick, tone = "royal" }: { icon: typeof Zap; label: string; onClick: () => void; tone?: "royal" | "violet" }) {
  return (
    <motion.button whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }} onClick={onClick}
      className="card group flex flex-col items-center gap-2 px-3 py-4 transition-shadow hover:shadow-lg">
      <span className={cx("rounded-xl p-2.5 transition-transform group-hover:scale-110", tone === "royal" ? "bg-royalsoft text-royal" : "bg-violet-100 text-vio dark:bg-violet-500/15")}>
        <Icon className="h-[18px] w-[18px]" />
      </span>
      <span className="text-[12px] font-bold text-ink2 group-hover:text-ink">{label}</span>
    </motion.button>
  );
}

export function StatCard({ icon: Icon, label, value, sub, tone = "royal", delay = 0 }: { icon: typeof Zap; label: string; value: ReactNode; sub?: string; tone?: "royal" | "violet" | "green" | "amber"; delay?: number }) {
  const tones = {
    royal: "bg-royalsoft text-royal",
    violet: "bg-violet-100 text-vio dark:bg-violet-500/15",
    green: "bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15",
    amber: "bg-amber-100 text-amber-600 dark:bg-amber-500/15",
  };
  return (
    <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay, duration: 0.35 }} className="card p-4">
      <div className="flex items-start justify-between">
        <p className="text-[12px] font-bold uppercase tracking-wide text-ink3">{label}</p>
        <span className={cx("rounded-lg p-1.5", tones[tone])}><Icon className="h-4 w-4" /></span>
      </div>
      <p className="mt-1.5 font-display text-[26px] font-bold leading-none tracking-tight text-ink">{value}</p>
      {sub && <p className="mt-1.5 text-[12px] font-medium text-ink3">{sub}</p>}
    </motion.div>
  );
}
