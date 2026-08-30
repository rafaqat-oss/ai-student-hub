import { motion } from "framer-motion";
import {
  Award, BookOpen, CheckCircle2, ChevronRight, Flame, GraduationCap, Link2, Lock, Medal, Search, ShieldCheck, Star, Target, Trophy, Zap,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { completedLessonsFor, coursesCompleted, myUserId, passCount, streakFor, useAcademy, xpFor } from "../lib/academy";
import { BADGES, instructorById, LEADERBOARD_PERSONAS, type CatalogCourse } from "../lib/catalog";
import { hashCode } from "../lib/utils";
import { useMe } from "../lib/store";
import { cx, fmtDate } from "../lib/utils";
import { CertSeal } from "../components/brand";
import { Badge, Button, Logo } from "../components/ui";
import { useVisibleCatalog } from "./Academy";

/* ---------------- badge icon map ---------------- */

const BADGE_ICONS: Record<string, typeof Zap> = {
  footprints: ChevronRight, book: BookOpen, grad: GraduationCap, trophy: Trophy, code: Zap, target: Target, flame: Flame, spark: Star, award: Award, star: Star, zap: Zap,
};

/* ---------------- public certificate page ---------------- */

function FakeQR({ value }: { value: string }) {
  const cells = useMemo(() => {
    const n = 21;
    const grid: boolean[] = [];
    let h = Math.abs(hashCode(value));
    for (let i = 0; i < n * n; i++) {
      h = (h * 1103515245 + 12345) % 2147483648;
      grid.push(h % 3 !== 0);
    }
    return grid;
  }, [value]);
  const finder = (x: number, y: number) => (
    <g key={`${x}-${y}`}>
      <rect x={x} y={y} width="7" height="7" fill="#0f172a" />
      <rect x={x + 1} y={y + 1} width="5" height="5" fill="#fff" />
      <rect x={x + 2} y={y + 2} width="3" height="3" fill="#0f172a" />
    </g>
  );
  return (
    <svg viewBox="0 0 21 21" className="h-20 w-20 rounded-lg border border-slate-200 bg-white p-1" role="img" aria-label={`Verification code ${value}`}>
      {cells.map((on, i) => {
        const x = i % 21, y = Math.floor(i / 21);
        const inFinder = (x < 8 && y < 8) || (x > 12 && y < 8) || (x < 8 && y > 12);
        return on && !inFinder ? <rect key={i} x={x} y={y} width="1" height="1" fill="#0f172a" /> : null;
      })}
      {finder(0, 0)}{finder(14, 0)}{finder(0, 14)}
    </svg>
  );
}

export function CertificateCard({ cert, course }: { cert: { id: string; certNo: string; studentName: string; courseTitle: string; instructor: string; issuedAt: string; score: number }; course?: CatalogCourse }) {
  const ins = instructorById(cert.instructor);
  return (
    <div className="rounded-2xl bg-gradient-to-br from-[#F7D479] via-[#D9A72E] to-[#8A6A1B] p-[3px] shadow-2xl">
      <div className="overflow-hidden rounded-[13px] bg-white text-slate-900">
      <div className="grad-primary flex items-center justify-between px-7 py-4">
        <Logo size={30} light />
        <span className="font-display text-[13px] font-bold tracking-[0.2em] text-white/90">AI STUDENT HUB ACADEMY</span>
      </div>
      <div className="-mt-12 flex justify-center"><CertSeal id={`seal-${cert.id}`} size={108} className="drop-shadow-xl" /></div>
      <div className="relative px-7 pb-9 pt-3 text-center sm:px-12">
        <div className="pointer-events-none absolute inset-4 rounded-xl border-2 border-dashed border-indigo-200" />
        <p className="text-[12px] font-bold uppercase tracking-[0.28em] text-slate-500">Certificate of Completion</p>
        <p className="mt-6 text-[13px] font-medium text-slate-500">This certifies that</p>
        <p className="mt-1 font-display text-[30px] font-bold tracking-tight text-slate-900 sm:text-[34px]">{cert.studentName}</p>
        <p className="mt-2 text-[13px] text-slate-500">has successfully completed all requirements of</p>
        <p className="mt-1 font-display text-[19px] font-bold text-indigo-700">{cert.courseTitle}</p>
        {course && <p className="mt-0.5 text-[12px] font-semibold text-slate-400">{course.code} · {course.level} · {course.hours} hours</p>}
        <p className="mt-2 text-[12px] font-semibold text-slate-500">Final assessment score: <span className="text-emerald-600">{cert.score}%</span></p>
        <div className="mt-7 flex items-end justify-between gap-4">
          <div className="text-left">
            <p className="font-display text-[15px] font-bold text-slate-800" style={{ fontFamily: "cursive" }}>{ins.name}</p>
            <div className="mt-0.5 h-px w-36 bg-slate-300" />
            <p className="mt-1 text-[10.5px] font-semibold text-slate-500">{ins.title} · Instructor</p>
          </div>
          <div className="text-right">
            <p className="text-[12px] font-bold text-slate-700">{fmtDate(cert.issuedAt)}</p>
            <div className="mt-0.5 h-px w-36 bg-slate-300" />
            <p className="mt-1 text-[10.5px] font-semibold text-slate-500">Issue date</p>
          </div>
        </div>
        <div className="mt-6 flex items-center justify-center gap-4">
          <FakeQR value={cert.certNo} />
          <div className="text-left">
            <p className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400">Certificate ID</p>
            <p className="font-mono text-[15px] font-bold tracking-wide text-slate-800">{cert.certNo}</p>
            <p className="mt-1 max-w-[210px] text-[10.5px] leading-snug text-slate-400">Verify at AI Student Hub → Certificate verification using this ID.</p>
          </div>
        </div>
      </div>
      </div>
    </div>
  );
}

export function CertificateViewPage() {
  const { certId } = useParams<{ certId: string }>();
  const academy = useAcademy();
  const cert = academy.certificates.find((c) => c.id === certId);
  const courses = useVisibleCatalog();
  const course = cert ? courses.find((c) => c.id === cert.courseId) : undefined;
  const [copied, setCopied] = useState(false);

  if (!cert) {
    return (
      <div className="ambient flex min-h-screen items-center justify-center bg-canvas px-5">
        <div className="card w-full max-w-md p-8 text-center">
          <Search className="mx-auto h-8 w-8 text-ink3" />
          <h1 className="mt-3 font-display text-xl font-bold text-ink">Certificate not found</h1>
          <p className="mt-1.5 text-sm text-ink3">This certificate ID doesn't exist or was issued on another device.</p>
          <Link to="/" className="mt-5 inline-block"><Button>Go to AI Student Hub</Button></Link>
        </div>
      </div>
    );
  }

  return (
    <div className="ambient min-h-screen bg-canvas px-4 py-8">
      <div className="mx-auto max-w-2xl">
        <div className="mb-5 flex items-center justify-between">
          <Link to="/"><Logo size={32} /></Link>
          <Badge tone="green"><ShieldCheck className="h-3 w-3" /> Verified certificate</Badge>
        </div>
        <motion.div initial={{ opacity: 0, y: 20, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.45 }}>
          <CertificateCard cert={cert} course={course} />
        </motion.div>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <Button variant="outline" onClick={() => { navigator.clipboard?.writeText(`${location.origin}${location.pathname}#/certificate/${cert.id}`).catch(() => undefined); setCopied(true); setTimeout(() => setCopied(false), 1800); }}>
            <Link2 className="h-4 w-4" /> {copied ? "Link copied!" : "Copy verification link"}
          </Button>
          <Button variant="outline" onClick={() => window.print()}><Award className="h-4 w-4" /> Print / Save PDF</Button>
          <Link to="/app/courses"><Button>Back to Academy</Button></Link>
        </div>
      </div>
    </div>
  );
}

export function VerifyCertificatePage() {
  const academy = useAcademy();
  const [input, setInput] = useState("");
  const [result, setResult] = useState<null | { ok: boolean; cert?: (typeof academy.certificates)[number] }>(null);
  const check = () => {
    const needle = input.trim().toUpperCase();
    const found = academy.certificates.find((c) => c.certNo.toUpperCase() === needle || c.id === needle);
    setResult(found ? { ok: true, cert: found } : { ok: false });
  };
  return (
    <div className="ambient flex min-h-screen items-center justify-center bg-canvas px-5 py-10">
      <div className="w-full max-w-lg">
        <div className="mb-6 flex justify-center"><Logo size={36} /></div>
        <div className="card p-7">
          <h1 className="text-center font-display text-[22px] font-bold tracking-tight text-ink">Certificate verification</h1>
          <p className="mt-1.5 text-center text-[13px] text-ink3">Enter a certificate ID (e.g. AISH-2026-XXXXXX) to verify its authenticity.</p>
          <div className="mt-5 flex gap-2">
            <input value={input} onChange={(e) => { setInput(e.target.value); setResult(null); }} onKeyDown={(e) => e.key === "Enter" && check()}
              placeholder="AISH-2026-…" className="h-11 flex-1 rounded-xl border border-line bg-surface px-3.5 font-mono text-[13px] text-ink placeholder:text-ink3 focus:border-royal focus:outline-none focus:ring-2 focus:ring-royal/20" />
            <Button onClick={check} disabled={!input.trim()}>Verify</Button>
          </div>
          {result && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
              className={cx("mt-4 rounded-xl border p-4", result.ok ? "border-emerald-200 bg-emerald-50 dark:border-emerald-500/30 dark:bg-emerald-500/10" : "border-rose-200 bg-rose-50 dark:border-rose-500/30 dark:bg-rose-500/10")}>
              {result.ok && result.cert ? (
                <>
                  <p className="flex items-center gap-1.5 text-[14px] font-bold text-emerald-700 dark:text-emerald-300"><ShieldCheck className="h-4 w-4" /> Valid certificate</p>
                  <p className="mt-1.5 text-[13px] text-emerald-800/90 dark:text-emerald-200/80">
                    Awarded to <span className="font-bold">{result.cert.studentName}</span> for completing <span className="font-bold">{result.cert.courseTitle}</span> with a score of {result.cert.score}% on {fmtDate(result.cert.issuedAt)}.
                  </p>
                  <Link to={`/certificate/${result.cert.id}`} className="mt-2 inline-block text-[13px] font-bold text-emerald-700 underline dark:text-emerald-300">View full certificate →</Link>
                </>
              ) : (
                <p className="text-[13.5px] font-bold text-rose-700 dark:text-rose-300">No certificate matches that ID. Check the number and try again.</p>
              )}
            </motion.div>
          )}
        </div>
        <p className="mt-4 text-center text-[11.5px] text-ink3">Certificates are issued automatically when a learner completes all lessons and passes the final assessment.</p>
      </div>
    </div>
  );
}

/* ---------------- achievements ---------------- */

export function AchievementsPage() {
  const me = useMe();
  const academy = useAcademy();
  const courses = useVisibleCatalog();
  const meId = myUserId();

  const lessons = completedLessonsFor(meId);
  const completed = coursesCompleted(meId, courses);
  const programmingDone = completed.filter((c) => ["python", "frontend", "fullstack", "backend", "se", "mobile", "git"].includes(c.category)).length;
  const coursesMetric = completed.length;
  const quizzes = passCount(meId, 80);
  const streak = streakFor(meId);
  const xp = xpFor(meId);
  const certs = academy.certificates.filter((c) => c.userId === meId).length;

  const metricValue: Record<string, number> = { lessons: lessons.count, courses: coursesMetric, quizzes, streak, xp, certs, aiLessons: lessons.aiLessons };
  void programmingDone;
  const recentXp = academy.xpLog.filter((x) => x.userId === meId).slice(-6).reverse();

  return (
    <div className="space-y-6 pb-6">
      <div>
        <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-royal">Gamification</p>
        <h1 className="mt-1 font-display text-[26px] font-bold tracking-tight text-ink">Achievements</h1>
        <p className="mt-1 text-[13.5px] text-ink3">Every lesson, quiz and streak earns XP — track your badges here.</p>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { icon: Zap, label: "Total XP", value: xp.toLocaleString(), tone: "text-royal bg-royalsoft" },
          { icon: Flame, label: "Current streak", value: `${streak} days`, tone: "text-rose-500 bg-rose-100 dark:bg-rose-500/15" },
          { icon: BookOpen, label: "Lessons done", value: String(lessons.count), tone: "text-emerald-600 bg-emerald-100 dark:bg-emerald-500/15" },
          { icon: Award, label: "Certificates", value: String(certs), tone: "text-amber-600 bg-amber-100 dark:bg-amber-500/15" },
        ].map((st, i) => (
          <motion.div key={st.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="card p-4">
            <span className={cx("inline-flex rounded-xl p-2", st.tone)}><st.icon className="h-4.5 w-4.5" /></span>
            <p className="mt-2 font-display text-[22px] font-bold leading-none text-ink">{st.value}</p>
            <p className="mt-1 text-[11.5px] font-bold uppercase tracking-wide text-ink3">{st.label}</p>
          </motion.div>
        ))}
      </div>

      <section>
        <h2 className="font-display text-[17px] font-bold text-ink">Badges</h2>
        <div className="mt-3 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {BADGES.map((b, i) => {
            const Icon = BADGE_ICONS[b.icon] ?? Star;
            const val = b.metric === "courses" && b.id === "b-master" ? programmingDone : metricValue[b.metric] ?? 0;
            const earned = val >= b.target;
            const pct = Math.min(100, Math.round((val / b.target) * 100));
            return (
              <motion.div key={b.id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.04 }}
                className={cx("card relative overflow-hidden p-4.5", !earned && "opacity-80")}>
                {earned && <span className="absolute right-3 top-3"><Badge tone="green"><CheckCircle2 className="h-3 w-3" /> Earned</Badge></span>}
                <span className={cx("inline-flex rounded-2xl p-3", earned ? "grad-primary text-white shadow-lg" : "bg-linesoft text-ink3")}>
                  {earned ? <Icon className="h-6 w-6" /> : <Lock className="h-6 w-6" />}
                </span>
                <h3 className="mt-3 font-display text-[15px] font-bold text-ink">{b.name}</h3>
                <p className="mt-0.5 text-[12px] leading-snug text-ink3">{b.desc}</p>
                <div className="mt-3 flex items-center gap-2">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-linesoft">
                    <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }} className={cx("h-full rounded-full", earned ? "bg-emerald-500" : "grad-primary")} />
                  </div>
                  <span className="font-mono text-[10.5px] font-bold text-ink3">{Math.min(val, b.target).toLocaleString()}/{b.target.toLocaleString()}</span>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      <section className="card p-5">
        <h2 className="font-display text-[15px] font-bold text-ink">Recent XP</h2>
        {recentXp.length === 0 ? (
          <p className="mt-2 text-[13px] text-ink3">No XP yet — complete your first lesson to start earning.</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {recentXp.map((x, i) => (
              <li key={i} className="flex items-center justify-between rounded-xl bg-raised px-3.5 py-2.5">
                <span className="text-[13px] font-semibold text-ink2">{x.reason}</span>
                <span className="font-mono text-[12.5px] font-bold text-royal">+{x.amount} XP</span>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-3 text-[11.5px] text-ink3">Signed in as {me?.name ?? "student"} · XP rules: lesson +10 · lesson quiz +15 · module quiz +25 · final +50 · course +100</p>
      </section>
    </div>
  );
}

/* ---------------- leaderboard ---------------- */

export function LeaderboardPage() {
  const me = useMe();
  const courses = useVisibleCatalog();
  const meId = myUserId();
  const xp = xpFor(meId);
  const streak = streakFor(meId);
  const completed = coursesCompleted(meId, courses).length;
  const [range, setRange] = useState<"all" | "week">("all");

  const rows = useMemo(() => {
    const personas = LEADERBOARD_PERSONAS.map((p) => ({ name: p.name, track: p.track, xp: range === "week" ? Math.round(p.xp * 0.12) : p.xp, streak: p.streak, courses: p.courses, me: false }));
    const myRow = { name: me?.name ?? "You", track: me?.degree || "My learning path", xp: range === "week" ? Math.round(xp * 0.4) : xp, streak, courses: completed, me: true };
    return [...personas, myRow].sort((a, b) => b.xp - a.xp);
  }, [me, xp, streak, completed, range]);

  const myRank = rows.findIndex((r) => r.me) + 1;
  const medal = (i: number) => (i === 0 ? <Medal className="h-5 w-5 text-amber-500" /> : i === 1 ? <Medal className="h-5 w-5 text-slate-400" /> : i === 2 ? <Medal className="h-5 w-5 text-amber-700" /> : <span className="flex h-5 w-5 items-center justify-center font-mono text-[11px] font-bold text-ink3">{i + 1}</span>);

  return (
    <div className="space-y-5 pb-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-royal">Community</p>
          <h1 className="mt-1 font-display text-[26px] font-bold tracking-tight text-ink">Leaderboard</h1>
          <p className="mt-1 text-[13.5px] text-ink3">You're ranked <span className="font-bold text-royal">#{myRank}</span> — keep learning to climb.</p>
        </div>
        <div className="flex rounded-xl border border-line bg-surface p-1">
          {(["all", "week"] as const).map((r) => (
            <button key={r} onClick={() => setRange(r)} className={cx("rounded-lg px-3.5 py-1.5 text-[12.5px] font-bold transition-colors", range === r ? "grad-primary text-white" : "text-ink3 hover:text-ink")}>
              {r === "all" ? "All time" : "This week"}
            </button>
          ))}
        </div>
      </div>

      {/* podium */}
      <div className="grid grid-cols-3 items-end gap-3">
        {[rows[1], rows[0], rows[2]].filter(Boolean).map((r, vi) => {
          const place = vi === 1 ? 0 : vi === 0 ? 1 : 2;
          const heights = ["h-24", "h-32", "h-20"];
          const colors = ["from-slate-400 to-slate-500", "from-amber-400 to-amber-500", "from-amber-700 to-amber-800"];
          return (
            <motion.div key={r.name} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: vi * 0.08 }} className="text-center">
              <span className={cx("mx-auto flex h-11 w-11 items-center justify-center rounded-full font-display text-[13px] font-bold text-white shadow-lg", r.me && "ring-2 ring-royal")}
                style={{ background: `linear-gradient(135deg, #4338CA, #7C3AED)` }}>
                {r.name.split(" ").map((w) => w[0]).slice(0, 2).join("")}
              </span>
              <p className="mt-1.5 truncate text-[12px] font-bold text-ink">{r.name}{r.me && <span className="text-royal"> (you)</span>}</p>
              <p className="font-mono text-[11px] font-bold text-ink3">{r.xp.toLocaleString()} XP</p>
              <div className={cx("mt-2 flex items-start justify-center rounded-t-xl bg-gradient-to-b pt-2 text-white", heights[place], colors[place])}>
                <span className="font-display text-[18px] font-bold drop-shadow">{place + 1}</span>
              </div>
            </motion.div>
          );
        })}
      </div>

      <div className="card overflow-hidden">
        <div className="grid grid-cols-[44px_1fr_86px_70px_70px] items-center gap-2 border-b border-line px-4 py-2.5 text-[10.5px] font-bold uppercase tracking-wider text-ink3 sm:grid-cols-[52px_1fr_110px_90px_90px_90px]">
          <span>Rank</span><span>Learner</span><span className="hidden sm:block">Track</span><span className="text-right">XP</span><span className="text-right">Streak</span><span className="text-right">Courses</span>
        </div>
        {rows.map((r, i) => (
          <div key={r.name} className={cx("grid grid-cols-[44px_1fr_86px_70px_70px] items-center gap-2 border-b border-linesoft px-4 py-2.5 last:border-0 sm:grid-cols-[52px_1fr_110px_90px_90px_90px]", r.me && "bg-royalsoft/60")}>
            <span className="flex items-center">{medal(i)}</span>
            <span className="min-w-0">
              <span className="block truncate text-[13px] font-bold text-ink">{r.name}{r.me && <Badge tone="royal"> You</Badge>}</span>
              <span className="block truncate text-[10.5px] font-semibold text-ink3 sm:hidden">{r.track}</span>
            </span>
            <span className="hidden truncate text-[11.5px] font-semibold text-ink3 sm:block">{r.track}</span>
            <span className="text-right font-mono text-[12px] font-bold text-royal">{r.xp.toLocaleString()}</span>
            <span className="text-right font-mono text-[12px] font-semibold text-ink2">{r.streak}d</span>
            <span className="text-right font-mono text-[12px] font-semibold text-ink2">{r.courses}</span>
          </div>
        ))}
      </div>
      <p className="text-center text-[11.5px] text-ink3">Community rankings update as learners complete lessons and pass quizzes.</p>
    </div>
  );
}
