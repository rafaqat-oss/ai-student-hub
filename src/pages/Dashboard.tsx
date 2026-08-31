import { motion } from "framer-motion";
import { ArrowRight, BookOpen, CalendarDays, Check, CheckCircle2, ChevronRight, Flame, Layers, ListChecks, MessageSquare, Plus, Sparkles, StickyNote, Timer, Trophy } from "lucide-react";
import { useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { QuickAction, StatCard } from "../components/layout";
import { Badge, Button, ProgressBar } from "../components/ui";
import { aiLimitFor, computeStreak, todayUsageCount, useMe, useStore } from "../lib/store";
import { addDaysKey, cx, daysUntil, dueLabel, fmtMinutes, greeting, parseKey, todayKey } from "../lib/utils";

const dueToneMap: Record<string, "red" | "amber" | "green" | "gray"> = { danger: "red", warning: "amber", ok: "green", muted: "gray" };

export default function Dashboard() {
  const me = useMe();
  const navigate = useNavigate();
  const s = useStore();
  const my = <T extends { userId: string }>(arr: T[]): T[] => arr.filter((x) => x.userId === me?.id);

  const stats = useMemo(() => {
    if (!me) return null;
    const today = todayKey();
    const todayMinutes = s.sessions.filter((x) => x.userId === me.id && x.date === today).reduce((a, b) => a + b.minutes, 0);
    const openTasks = s.tasks.filter((t) => t.userId === me.id && !t.done);
    const tasksToday = openTasks.filter((t) => t.date <= today);
    const attempts = s.attempts.filter((a) => a.userId === me.id);
    const avg = attempts.length ? Math.round(attempts.reduce((a, b) => a + b.percent, 0) / attempts.length) : 0;
    const streak = computeStreak(s, me.id);
    const used = todayUsageCount(s, me.id);
    return { todayMinutes, tasksToday, openTasks: openTasks.length, courses: s.courses.filter((c) => c.userId === me.id), avg, streak, used };
  }, [s, me]);

  const weekData = useMemo(() => {
    const days: { day: string; minutes: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const key = addDaysKey(todayKey(), -i);
      const minutes = s.sessions.filter((x) => x.userId === me?.id && x.date === key).reduce((a, b) => a + b.minutes, 0);
      days.push({ day: parseKey(key).toLocaleDateString(undefined, { weekday: "short" }), minutes });
    }
    return days;
  }, [s, me]);

  if (!me || !stats) return null;

  const upcoming = my(s.assignments).filter((a) => a.status !== "completed").sort((a, b) => +new Date(a.dueDate) - +new Date(b.dueDate)).slice(0, 4);
  const recentNotes = my(s.notes).slice(0, 3);
  const recentConvos = my(s.convos).slice(0, 3);
  const dueTasks = my(s.tasks).filter((t) => !t.done).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 5);
  const weakCourse = useMemo(() => {
    let worst: { name: string; avg: number } | null = null;
    for (const c of stats.courses) {
      const at = s.attempts.filter((a) => a.userId === me.id && a.subject.toLowerCase().includes(c.name.split(" ")[0].toLowerCase()));
      if (!at.length) continue;
      const avg = Math.round(at.reduce((x, y) => x + y.percent, 0) / at.length);
      if (!worst || avg < worst.avg) worst = { name: c.name, avg };
    }
    return worst;
  }, [s, me, stats.courses]);

  const firstName = me.name.split(" ")[0];
  const limit = aiLimitFor(s, me);

  return (
    <div className="space-y-5">
      {/* greeting */}
      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-[26px] font-bold tracking-tight text-ink sm:text-[30px]">
            {greeting()}, {firstName} <span className="inline-block origin-bottom-right animate-floaty">👋</span>
          </h2>
          <p className="mt-1 text-sm text-ink3">
            {stats.streak.current > 0 ? `You're on a ${stats.streak.current}-day streak — keep it rolling.` : "A fresh day to make progress. Start small."}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => navigate("/app/planner")}><CalendarDays className="h-4 w-4" /> Planner</Button>
          <Button size="sm" onClick={() => navigate("/app/assistant")}><Sparkles className="h-4 w-4" /> Ask AI</Button>
        </div>
      </motion.div>

      {/* stat cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        <StatCard icon={Timer} label="Study today" value={fmtMinutes(stats.todayMinutes)} sub="target: 90m" delay={0} />
        <StatCard icon={ListChecks} label="Tasks left" value={stats.openTasks} sub={`${stats.tasksToday.length} due today`} delay={0.04} />
        <StatCard icon={BookOpen} label="Courses" value={stats.courses.length} sub={me.semester || "this term"} delay={0.08} />
        <StatCard icon={Trophy} label="Quiz average" value={`${stats.avg}%`} sub={`${s.attempts.filter((a) => a.userId === me.id).length} attempts`} tone="green" delay={0.12} />
        <StatCard icon={Sparkles} label="AI requests" value={`${stats.used}/${limit}`} sub={me.plan === "premium" ? "premium" : "free plan"} tone="violet" delay={0.16} />
        <StatCard icon={Flame} label="Streak" value={`${stats.streak.current}d`} sub={`best: ${stats.streak.longest}d`} tone="amber" delay={0.2} />
      </div>

      {/* quick actions */}
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
        <QuickAction icon={Sparkles} label="Ask AI" onClick={() => navigate("/app/assistant")} tone="violet" />
        <QuickAction icon={ListChecks} label="Generate Quiz" onClick={() => navigate("/app/quiz")} />
        <QuickAction icon={StickyNote} label="Summarize Notes" onClick={() => navigate("/app/notes")} />
        <QuickAction icon={Layers} label="Create Flashcards" onClick={() => navigate("/app/flashcards")} />
        <QuickAction icon={Plus} label="Add Assignment" onClick={() => navigate("/app/assignments?new=1")} />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* weekly chart */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="card p-5 lg:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display text-[15px] font-bold text-ink">Weekly study time</h3>
              <p className="text-[12px] text-ink3">{fmtMinutes(weekData.reduce((a, b) => a + b.minutes, 0))} in the last 7 days</p>
            </div>
            <Link to="/app/analytics" className="flex items-center gap-1 text-[12.5px] font-bold text-royal hover:underline">Full analytics <ArrowRight className="h-3.5 w-3.5" /></Link>
          </div>
          <div className="mt-3 h-[190px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weekData} margin={{ top: 6, right: 4, left: -22, bottom: 0 }}>
                <defs>
                  <linearGradient id="studyFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#4338CA" stopOpacity={0.32} />
                    <stop offset="100%" stopColor="#4338CA" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--c-linesoft)" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: "var(--c-ink3)" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "var(--c-ink3)" }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: "var(--c-surface)", border: "1px solid var(--c-line)", borderRadius: 12, fontSize: 12, color: "var(--c-ink)" }}
                  formatter={(v) => [`${v} min`, "Studied"]} cursor={{ stroke: "var(--c-line)" }} />
                <Area type="monotone" dataKey="minutes" stroke="#4338CA" strokeWidth={2.5} fill="url(#studyFill)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* AI recommendation */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="grad-primary relative overflow-hidden rounded-[14px] p-5 text-white shadow-lg shadow-indigo-950/20">
          <div className="bg-grid absolute inset-0 opacity-20" />
          <div className="relative">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider"><Sparkles className="h-3.5 w-3.5" /> AI Recommendation</span>
            <p className="mt-4 font-display text-[17px] font-bold leading-snug">
              Based on your recent activity, you should review <span className="underline decoration-white/50 decoration-2 underline-offset-4">{weakCourse?.name ?? "Data Structures"}</span> today.
            </p>
            <p className="mt-2 text-[13px] leading-relaxed text-indigo-100/90">
              {weakCourse ? `Your quiz average there is ${weakCourse.avg}% — a 20-minute recall session would help.` : "Your last quiz showed a gap in tree traversal edge cases."}
            </p>
            <Button className="mt-4 bg-white text-[#4338CA] shadow-none hover:bg-indigo-50" size="sm" onClick={() => navigate("/app/assistant")}>
              Start a revision session <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </motion.div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* today's tasks */}
        <motion.section initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.22 }} className="card p-5">
          <SectionHead title="Today's tasks" to="/app/planner" count={dueTasks.length} />
          <div className="mt-3 space-y-1.5">
            {dueTasks.length === 0 && <p className="py-6 text-center text-[13px] text-ink3">All clear — nothing scheduled. 🎉</p>}
            {dueTasks.map((t) => (
              <TaskRow key={t.id} id={t.id} title={t.title} date={t.date} done={t.done} />
            ))}
          </div>
        </motion.section>

        {/* upcoming assignments */}
        <motion.section initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.26 }} className="card p-5">
          <SectionHead title="Upcoming assignments" to="/app/assignments" count={upcoming.length} />
          <div className="mt-3 space-y-2">
            {upcoming.length === 0 && <p className="py-6 text-center text-[13px] text-ink3">No pending assignments.</p>}
            {upcoming.map((a) => {
              const dl = dueLabel(a.dueDate);
              const course = s.courses.find((c) => c.id === a.courseId);
              return (
                <button key={a.id} onClick={() => navigate("/app/assignments")} className="group flex w-full items-center gap-3 rounded-xl border border-linesoft p-2.5 text-left transition-colors hover:border-royal/30 hover:bg-raised">
                  <span className="h-9 w-1 shrink-0 rounded-full" style={{ background: course?.color ?? "var(--c-line)" }} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-bold text-ink group-hover:text-royal">{a.title}</span>
                    <span className="text-[11.5px] font-medium text-ink3">{course?.code ?? "General"}</span>
                  </span>
                  <Badge tone={dueToneMap[dl.tone]}>{dl.label}</Badge>
                </button>
              );
            })}
          </div>
        </motion.section>

        {/* continue learning + recent notes */}
        <motion.section initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="card p-5">
          <SectionHead title="Continue learning" to="/app/my-courses" count={stats.courses.length} />
          <div className="mt-3 space-y-2">
            {stats.courses.slice(0, 3).map((c) => {
              const courseTasks = s.tasks.filter((t) => t.courseId === c.id);
              const donePct = courseTasks.length ? (courseTasks.filter((t) => t.done).length / courseTasks.length) * 100 : 0;
              return (
                <button key={c.id} onClick={() => navigate(`/app/my-courses/${c.id}`)} className="w-full rounded-xl border border-linesoft p-3 text-left transition-colors hover:border-royal/30 hover:bg-raised">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg text-[11px] font-bold text-white" style={{ background: c.color }}>{c.code.slice(0, 2)}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-bold text-ink">{c.name}</span>
                      <span className="text-[11.5px] text-ink3">{c.instructor || c.semester}</span>
                    </span>
                    <ChevronRight className="h-4 w-4 text-ink3" />
                  </div>
                  <ProgressBar value={donePct} className="mt-2.5 h-1.5" tone="royal" />
                </button>
              );
            })}
            {stats.courses.length === 0 && (
              <div className="py-4 text-center">
                <p className="text-[13px] text-ink3">No courses yet.</p>
                <Button size="sm" variant="secondary" className="mt-2" onClick={() => navigate("/app/my-courses")}><Plus className="h-3.5 w-3.5" /> Add a course</Button>
              </div>
            )}
          </div>
        </motion.section>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* recent notes */}
        <motion.section initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.32 }} className="card p-5">
          <SectionHead title="Recent notes" to="/app/notes" count={my(s.notes).length} />
          <div className="mt-3 space-y-2">
            {recentNotes.length === 0 && <p className="py-6 text-center text-[13px] text-ink3">No notes yet — capture your first lecture.</p>}
            {recentNotes.map((n) => (
              <button key={n.id} onClick={() => navigate("/app/notes")} className="flex w-full items-center gap-3 rounded-xl border border-linesoft p-2.5 text-left transition-colors hover:border-royal/30 hover:bg-raised">
                <span className="rounded-lg bg-amber-100 p-2 text-amber-600 dark:bg-amber-500/15"><StickyNote className="h-3.5 w-3.5" /></span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] font-bold text-ink">{n.title}</span>
                  <span className="text-[11.5px] text-ink3">{n.folder} · {n.content.slice(0, 48).replace(/[#*`]/g, "")}…</span>
                </span>
              </button>
            ))}
          </div>
        </motion.section>

        {/* recent AI conversations */}
        <motion.section initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.36 }} className="card p-5">
          <SectionHead title="Recent AI conversations" to="/app/history" count={my(s.convos).length} />
          <div className="mt-3 space-y-2">
            {recentConvos.length === 0 && <p className="py-6 text-center text-[13px] text-ink3">Ask the assistant anything to start.</p>}
            {recentConvos.map((c) => (
              <button key={c.id} onClick={() => navigate(`/app/assistant?c=${c.id}`)} className="flex w-full items-center gap-3 rounded-xl border border-linesoft p-2.5 text-left transition-colors hover:border-royal/30 hover:bg-raised">
                <span className="rounded-lg bg-violet-100 p-2 text-vio dark:bg-violet-500/15"><MessageSquare className="h-3.5 w-3.5" /></span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] font-bold text-ink">{c.title}</span>
                  <span className="text-[11.5px] text-ink3">{c.mode} · {c.subject}</span>
                </span>
                <ChevronRight className="h-4 w-4 text-ink3" />
              </button>
            ))}
          </div>
        </motion.section>
      </div>
    </div>
  );
}

function SectionHead({ title, to, count }: { title: string; to: string; count: number }) {
  return (
    <div className="flex items-center justify-between">
      <h3 className="font-display text-[15px] font-bold text-ink">{title} <span className="ml-1 rounded-full bg-linesoft px-2 py-0.5 text-[11px] font-bold text-ink3">{count}</span></h3>
      <Link to={to} className="flex items-center gap-1 text-[12.5px] font-bold text-royal hover:underline">View all <ArrowRight className="h-3.5 w-3.5" /></Link>
    </div>
  );
}

function TaskRow({ id, title, date, done }: { id: string; title: string; date: string; done: boolean }) {
  const updateTask = useStore((st) => st.updateTask);
  const overdue = !done && date < todayKey();
  return (
    <div className={cx("group flex items-center gap-2.5 rounded-xl px-2 py-2 transition-colors hover:bg-linesoft", done && "opacity-55")}>
      <button onClick={() => updateTask(id, { done: !done })} role="checkbox" aria-checked={done} aria-label={`Mark ${title} ${done ? "incomplete" : "complete"}`}
        className={cx("flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-all", done ? "grad-primary border-transparent text-white" : "border-line bg-surface hover:border-royal")}>
        {done && <Check className="h-3 w-3" />}
      </button>
      <span className={cx("min-w-0 flex-1 truncate text-[13px] font-semibold", done ? "text-ink3 line-through" : "text-ink")}>{title}</span>
      {overdue && <Badge tone="red">missed</Badge>}
      {done && <CheckCircle2 className="h-4 w-4 text-emerald-500" />}
      {!done && !overdue && date === todayKey() && <Badge tone="amber">today</Badge>}
      {!done && !overdue && date > todayKey() && <span className="text-[11px] font-semibold text-ink3">{daysUntil(date + "T12:00:00") > 1 ? `in ${daysUntil(date + "T12:00:00")}d` : "tomorrow"}</span>}
    </div>
  );
}
