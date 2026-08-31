import { motion } from "framer-motion";
import { BarChart3, Flame, Lightbulb, Timer, TrendingUp, Trophy } from "lucide-react";
import { useMemo } from "react";
import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { StatCard } from "../components/layout";
import { Badge, PageHead } from "../components/ui";
import { buildInsights } from "../lib/ai";
import { computeStreak, useMe, useStore } from "../lib/store";
import { addDaysKey, cx, fmtMinutes, parseKey, todayKey } from "../lib/utils";

const CHART_COLORS = ["#4338CA", "#7C3AED", "#0EA5E9", "#059669", "#D97706", "#DB2777", "#0891B2", "#DC2626"];

export default function Analytics() {
  const me = useMe();
  const s = useStore();

  const data = useMemo(() => {
    if (!me) return null;
    const sessions = s.sessions.filter((x) => x.userId === me.id);
    const attempts = s.attempts.filter((a) => a.userId === me.id);
    const assignments = s.assignments.filter((a) => a.userId === me.id);
    const totalMin = sessions.reduce((a, b) => a + b.minutes, 0);
    const avgScore = attempts.length ? Math.round(attempts.reduce((a, b) => a + b.percent, 0) / attempts.length) : 0;
    const streak = computeStreak(s, me.id);

    const weekly = [...Array(7)].map((_, i) => {
      const key = addDaysKey(todayKey(), i - 6);
      return { day: parseKey(key).toLocaleDateString(undefined, { weekday: "short" }), minutes: sessions.filter((x) => x.date === key).reduce((a, b) => a + b.minutes, 0) };
    });
    const monthly = [...Array(12)].map((_, i) => {
      const key = addDaysKey(todayKey(), (i - 11) * 2.5 | 0);
      return { label: parseKey(key).toLocaleDateString(undefined, { month: "short", day: "numeric" }), minutes: sessions.filter((x) => x.date >= addDaysKey(key, -2) && x.date <= key).reduce((a, b) => a + b.minutes, 0) };
    });

    const scoreTrend = [...attempts].reverse().slice(-10).map((a, i) => ({ n: `#${i + 1}`, score: a.percent }));

    const coursePerf = s.courses.filter((c) => c.userId === me.id).map((c, i) => {
      const rel = attempts.filter((a) => a.subject.toLowerCase().includes(c.name.split(" ")[0].toLowerCase()));
      const minutes = sessions.filter((x) => x.courseId === c.id).reduce((a, b) => a + b.minutes, 0);
      return { name: c.code, fullName: c.name, avg: rel.length ? Math.round(rel.reduce((a, b) => a + b.percent, 0) / rel.length) : 0, minutes, color: CHART_COLORS[i % CHART_COLORS.length] };
    });

    const assignDone = assignments.filter((a) => a.status === "completed").length;
    const assignData = [
      { name: "Completed", value: assignDone, color: "#059669" },
      { name: "In progress", value: assignments.filter((a) => a.status === "inprogress").length, color: "#D97706" },
      { name: "Pending", value: assignments.filter((a) => a.status === "pending").length, color: "#94a3b8" },
    ].filter((d) => d.value > 0);

    const usageByKind = [...s.usage.filter((u) => u.userId === me.id).reduce((map, u) => {
      map.set(u.kind, (map.get(u.kind) ?? 0) + 1);
      return map;
    }, new Map<string, number>()).entries()].map(([kind, count]) => ({ kind, count }));

    // streak heatmap — last 12 weeks
    const heat: { key: string; minutes: number }[] = [];
    for (let i = 83; i >= 0; i--) {
      const key = addDaysKey(todayKey(), -i);
      heat.push({ key, minutes: sessions.filter((x) => x.date === key).reduce((a, b) => a + b.minutes, 0) });
    }

    const byDay = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]
      .map((d, i) => ({ d, total: sessions.filter((x) => parseKey(x.date).getDay() === i).reduce((a, b) => a + b.minutes, 0) }))
      .sort((a, b) => b.total - a.total);

    const weak = coursePerf.filter((c) => c.avg > 0).sort((a, b) => a.avg - b.avg)[0] ?? null;

    const insights = buildInsights({
      bestDay: byDay[0]?.d ?? "weekend",
      weakSubject: weak ? weak.fullName : null,
      avgScore, streak: streak.current, totalHours: Math.round(totalMin / 60),
    });

    return { totalMin, avgScore, streak, weekly, monthly, scoreTrend, coursePerf, assignData, assignDone, usageByKind, heat, insights, attemptCount: attempts.length };
  }, [s, me]);

  if (!me || !data) return null;

  const tooltipStyle = { background: "var(--c-surface)", border: "1px solid var(--c-line)", borderRadius: 12, fontSize: 12, color: "var(--c-ink)" };

  return (
    <div>
      <PageHead title="Progress Analytics" sub="Understand how you study — and let the AI spot what to fix." />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
        <StatCard icon={Timer} label="Total study time" value={fmtMinutes(data.totalMin)} sub="last 28 days" />
        <StatCard icon={Trophy} label="Avg quiz score" value={`${data.avgScore}%`} sub={`${data.attemptCount} attempts`} tone="green" delay={0.04} />
        <StatCard icon={TrendingUp} label="Assignments done" value={data.assignDone} sub="all time" tone="violet" delay={0.08} />
        <StatCard icon={Flame} label="Current streak" value={`${data.streak.current}d`} sub={`longest: ${data.streak.longest}d`} tone="amber" delay={0.12} />
        <StatCard icon={BarChart3} label="Active courses" value={data.coursePerf.length} sub="this semester" delay={0.16} />
      </div>

      {/* insights */}
      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 }} className="card mt-4 p-5">
        <div className="flex items-center gap-2">
          <span className="rounded-xl bg-violet-100 p-2 text-vio dark:bg-violet-500/15"><Lightbulb className="h-4 w-4" /></span>
          <h3 className="font-display text-[15px] font-bold text-ink">AI-generated insights</h3>
        </div>
        <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
          {data.insights.map((ins, i) => (
            <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 + i * 0.07 }}
              className="flex items-start gap-2.5 rounded-xl border border-linesoft bg-raised px-3.5 py-3">
              <SparkDot />
              <p className="text-[13px] font-medium leading-relaxed text-ink2">{ins}</p>
            </motion.div>
          ))}
        </div>
      </motion.div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        {/* weekly study time */}
        <ChartCard title="Weekly study time" sub="minutes per day, last 7 days" delay={0.15}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.weekly} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--c-linesoft)" vertical={false} />
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: "var(--c-ink3)" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "var(--c-ink3)" }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "var(--c-linesoft)" }} formatter={(v) => [`${v} min`, "Studied"]} />
              <Bar dataKey="minutes" radius={[6, 6, 0, 0]} fill="#4338CA" />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* quiz scores trend */}
        <ChartCard title="Quiz score trend" sub="last 10 attempts" delay={0.2}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data.scoreTrend} margin={{ top: 4, right: 8, left: -24, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--c-linesoft)" vertical={false} />
              <XAxis dataKey="n" tick={{ fontSize: 11, fill: "var(--c-ink3)" }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: "var(--c-ink3)" }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`${v}%`, "Score"]} />
              <Line type="monotone" dataKey="score" stroke="#7C3AED" strokeWidth={2.5} dot={{ r: 3.5, fill: "#7C3AED" }} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* course performance */}
        <ChartCard title="Course performance" sub="average quiz score & study time per course" delay={0.25}>
          <div className="flex h-full flex-col justify-center gap-3">
            {data.coursePerf.length === 0 && <p className="text-center text-[13px] text-ink3">Add courses and take quizzes to see performance.</p>}
            {data.coursePerf.map((c) => (
              <div key={c.name}>
                <div className="flex items-center justify-between text-[12px] font-bold">
                  <span className="text-ink2">{c.fullName} <span className="text-ink3">({fmtMinutes(c.minutes)} studied)</span></span>
                  <span style={{ color: c.color }}>{c.avg || "—"}{c.avg ? "%" : ""}</span>
                </div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-linesoft">
                  <motion.div className="h-full rounded-full" style={{ background: c.color }} initial={{ width: 0 }} whileInView={{ width: `${c.avg}%` }} viewport={{ once: true }} transition={{ duration: 0.7, ease: "easeOut" }} />
                </div>
              </div>
            ))}
          </div>
        </ChartCard>

        {/* assignment completion + AI usage */}
        <ChartCard title="Assignments & AI usage" sub="completion split and requests by type" delay={0.3}>
          <div className="grid h-full grid-cols-2 items-center gap-2">
            <div className="h-full min-h-[160px]">
              {data.assignData.length === 0 ? <p className="self-center text-center text-[12px] text-ink3">No assignments yet.</p> : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={data.assignData} dataKey="value" innerRadius={38} outerRadius={62} paddingAngle={3} strokeWidth={0}>
                      {data.assignData.map((d) => <Cell key={d.name} fill={d.color} />)}
                    </Pie>
                    <Tooltip contentStyle={tooltipStyle} />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
            <div className="space-y-2">
              {data.assignData.map((d) => (
                <div key={d.name} className="flex items-center gap-2 text-[12px] font-bold text-ink2">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: d.color }} /> {d.name} · {d.value}
                </div>
              ))}
              <div className="border-t border-linesoft pt-2">
                <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wide text-ink3">AI requests</p>
                {data.usageByKind.slice(0, 4).map((u) => (
                  <div key={u.kind} className="flex items-center justify-between text-[12px] font-semibold text-ink2">
                    <Badge tone="violet">{u.kind}</Badge> <span className="font-mono">{u.count}</span>
                  </div>
                ))}
                {data.usageByKind.length === 0 && <p className="text-[12px] text-ink3">No usage yet.</p>}
              </div>
            </div>
          </div>
        </ChartCard>
      </div>

      {/* streak heatmap */}
      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.32 }} className="card mt-4 p-5">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-display text-[15px] font-bold text-ink">Study consistency</h3>
            <p className="text-[12px] text-ink3">Last 12 weeks — darker means more minutes</p>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-ink3">
            Less {[0, 1, 2, 3, 4].map((l) => <span key={l} className={cx("h-3 w-3 rounded-[4px]", l === 0 ? "bg-linesoft" : "bg-royal")} style={l > 0 ? { opacity: 0.25 + l * 0.19 } : undefined} />)} More
          </div>
        </div>
        <div className="mt-4 grid grid-flow-col gap-1.5 overflow-x-auto pb-1" style={{ gridTemplateRows: "repeat(7, 14px)" }}>
          {data.heat.map((d) => {
            const level = d.minutes === 0 ? 0 : d.minutes < 30 ? 1 : d.minutes < 60 ? 2 : d.minutes < 90 ? 3 : 4;
            return (
              <span key={d.key} title={`${d.key}: ${d.minutes} min`}
                className={cx("h-3.5 w-3.5 rounded-[4px]", level === 0 ? "bg-linesoft" : "bg-royal")}
                style={level > 0 ? { opacity: 0.25 + level * 0.19 } : undefined} />
            );
          })}
        </div>
      </motion.div>
    </div>
  );
}

function SparkDot() {
  return <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full grad-primary" aria-hidden />;
}

function ChartCard({ title, sub, delay, children }: { title: string; sub: string; delay: number; children: React.ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }} className="card p-5">
      <h3 className="font-display text-[15px] font-bold text-ink">{title}</h3>
      <p className="text-[12px] text-ink3">{sub}</p>
      <div className="mt-3 h-[200px]">{children}</div>
    </motion.div>
  );
}
