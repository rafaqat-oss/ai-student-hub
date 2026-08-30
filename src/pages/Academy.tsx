import { motion } from "framer-motion";
import {
  ArrowRight, Award, BarChart3, BookOpen, Bot, Brain, Briefcase, CheckCircle2, ChevronRight, Clock, Cloud, Code2, Cpu, Database,
  Flame, FlaskConical, GitBranch, Globe, Languages, Layers, LayoutGrid, ListChecks, Lock, Megaphone, Monitor, Network, PenTool,
  PlayCircle, RefreshCw, Search, Server, Shield, Smartphone, Sparkles, Star, Terminal, TrendingUp, Trophy, Users, X, Zap, Bookmark, BookmarkCheck,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAcademy, progressFor, myUserId, streakFor, xpFor } from "../lib/academy";
import {
  CATALOG, CATEGORIES, PATHS, catById, courseById, instructorById, lessonCount, recommendFor, trendingScore, type CatalogCourse,
} from "../lib/catalog";
import { useMe, useStore } from "../lib/store";
import { cx, fmtMinutes } from "../lib/utils";
import { Badge, Button, Input, Modal, Select } from "../components/ui";

/* ---------------- shared bits ---------------- */

export const CAT_ICONS: Record<string, typeof Brain> = {
  brain: Brain, sparkles: Sparkles, bot: Bot, cpu: Cpu, network: Network, flask: FlaskConical, chart: BarChart3, terminal: Terminal,
  globe: Globe, monitor: Monitor, server: Server, phone: Smartphone, cloud: Cloud, refresh: RefreshCw, shield: Shield, database: Database,
  code: Code2, pen: PenTool, git: GitBranch, zap: Zap, megaphone: Megaphone, briefcase: Briefcase, grid: LayoutGrid, list: ListChecks, languages: Languages,
};

export function useVisibleCatalog(): CatalogCourse[] {
  const meta = useAcademy((s) => s.meta);
  const custom = useAcademy((s) => s.custom);
  return useMemo(() => [...custom, ...CATALOG].filter((c) => (meta[c.id]?.status ?? "published") === "published"), [meta, custom]);
}

export function Stars({ rating, size = "h-3.5 w-3.5" }: { rating: number; size?: string }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`Rated ${rating} out of 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} className={cx(size, i <= Math.round(rating) ? "fill-amber-400 text-amber-400" : "text-line")} />
      ))}
    </span>
  );
}

export function CourseThumb({ course, className }: { course: CatalogCourse; className?: string }) {
  const cat = catById(course.category);
  const Icon = CAT_ICONS[cat.icon] ?? Brain;
  return (
    <div className={cx("relative overflow-hidden", className)} style={{ background: `linear-gradient(135deg, ${cat.c1}, ${cat.c2})` }}>
      <div className="bg-grid absolute inset-0 opacity-20" />
      <div className="absolute -right-4 -top-4 opacity-20"><Icon className="h-24 w-24 text-white" /></div>
      <div className="absolute inset-0 flex flex-col justify-between p-3.5">
        <span className="w-fit rounded-md bg-black/25 px-2 py-0.5 font-mono text-[10px] font-bold tracking-wider text-white backdrop-blur-sm">{course.code}</span>
        <Icon className="h-7 w-7 text-white/90" />
      </div>
    </div>
  );
}

export function useEnrollAction() {
  const me = useMe();
  const s = useStore();
  const enroll = useAcademy((st) => st.enroll);
  const navigate = useNavigate();
  return (course: CatalogCourse) => {
    if (course.price > 0 && me?.plan !== "premium") {
      s.toast("error", "Premium course", `${course.title} needs the Premium plan. Upgrade in Settings → Subscription.`);
      navigate("/app/settings");
      return;
    }
    enroll(course.id);
    s.toast("success", "Enrolled!", `${course.title} added to your learning hub. +XP on every lesson.`);
  };
}

export function CourseCard({ course, courses, reason, rank }: { course: CatalogCourse; courses: CatalogCourse[]; reason?: string; rank?: number }) {
  const navigate = useNavigate();
  const academy = useAcademy();
  const toast = useStore((st) => st.toast);
  const doEnroll = useEnrollAction();
  const me = myUserId();
  const prog = progressFor(course.id, courses);
  const bookmarked = academy.bookmarks.some((b) => b.userId === me && b.courseId === course.id);
  const cat = catById(course.category);
  const ins = instructorById(course.instructorId);
  const featured = academy.meta[course.id]?.featured ?? false;
  const isTrending = rank !== undefined || featured || course.tags.includes("trending");

  return (
    <motion.div layout initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} whileHover={{ y: -4 }}
      className="card group flex flex-col overflow-hidden transition-shadow hover:shadow-xl">
      <div className="relative cursor-pointer" onClick={() => navigate(`/app/courses/${course.id}`)}>
        <CourseThumb course={course} className="aspect-[16/8.5]" />
        <div className="absolute left-2.5 top-2.5 flex gap-1.5">
          {course.price === 0 ? <Badge tone="green">Free</Badge> : <Badge tone="violet">Premium</Badge>}
          {isTrending && <span className="inline-flex items-center gap-1 rounded-full bg-rose-500 px-2 py-0.5 text-[10.5px] font-bold text-white shadow-sm"><Flame className="h-3 w-3" /> Trending</span>}
        </div>
        <button aria-label={bookmarked ? "Remove bookmark" : "Bookmark course"}
          onClick={(e) => { e.stopPropagation(); academy.toggleBookmark(course.id); toast("info", bookmarked ? "Bookmark removed" : "Course bookmarked"); }}
          className="absolute right-2.5 top-2.5 rounded-lg bg-black/25 p-1.5 text-white backdrop-blur-sm transition-transform hover:scale-110">
          {bookmarked ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
        </button>
        {rank !== undefined && (
          <span className="absolute bottom-2.5 left-2.5 flex h-7 w-7 items-center justify-center rounded-lg bg-black/40 font-display text-[13px] font-bold text-white backdrop-blur-sm">#{rank}</span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-[11px] font-bold uppercase tracking-wide" style={{ color: cat.c1 }}>{cat.name} · {course.level}</p>
        <button onClick={() => navigate(`/app/courses/${course.id}`)} className="mt-1 text-left font-display text-[15px] font-bold leading-snug text-ink transition-colors hover:text-royal">
          {course.title}
        </button>
        <p className="mt-0.5 text-[12px] font-medium text-ink3">{ins.name}</p>
        {reason && <p className="mt-1 inline-flex items-center gap-1 text-[11.5px] font-semibold text-vio"><Sparkles className="h-3 w-3" /> {reason}</p>}
        <div className="mt-2 flex items-center gap-1.5 text-[12px] font-semibold text-ink2">
          <Stars rating={course.rating} size="h-3 w-3" /> {course.rating.toFixed(1)} <span className="font-medium text-ink3">({course.ratingCount.toLocaleString()})</span>
        </div>
        <div className="mt-2 flex items-center gap-3 text-[11.5px] font-medium text-ink3">
          <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" /> {course.hours}h</span>
          <span className="inline-flex items-center gap-1"><Layers className="h-3 w-3" /> {lessonCount(course)} lessons</span>
          <span className="inline-flex items-center gap-1"><Users className="h-3 w-3" /> {(course.students / 1000).toFixed(1)}k</span>
        </div>
        {prog.enrollment && (
          <div className="mt-2.5">
            <div className="flex items-center justify-between text-[11px] font-bold">
              <span className="text-ink3">{prog.done}/{prog.total} lessons</span>
              <span className={prog.pct === 100 ? "text-emerald-600" : "text-royal"}>{prog.pct}%</span>
            </div>
            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-linesoft">
              <motion.div initial={{ width: 0 }} animate={{ width: `${prog.pct}%` }} className={cx("h-full rounded-full", prog.pct === 100 ? "bg-emerald-500" : "grad-primary")} />
            </div>
          </div>
        )}
        <div className="mt-auto pt-3.5">
          {!prog.enrollment ? (
            <Button className="w-full" onClick={() => doEnroll(course)}>
              {course.price === 0 ? "Start Learning" : `Enroll · $${course.price}`} <ArrowRight className="h-4 w-4" />
            </Button>
          ) : prog.enrollment.completedAt ? (
            <Button variant="outline" className="w-full" onClick={() => navigate(`/app/courses/${course.id}`)}>
              <Award className="h-4 w-4 text-emerald-500" /> Completed — Review
            </Button>
          ) : (
            <Button className="w-full" onClick={() => navigate(`/app/courses/${course.id}/learn`)}>
              <PlayCircle className="h-4 w-4" /> Continue
            </Button>
          )}
        </div>
      </div>
    </motion.div>
  );
}

export function CourseRow({ course, courses, note }: { course: CatalogCourse; courses: CatalogCourse[]; note?: string }) {
  const navigate = useNavigate();
  const prog = progressFor(course.id, courses);
  return (
    <button onClick={() => navigate(`/app/courses/${course.id}`)}
      className="card flex w-full items-center gap-3.5 p-3 text-left transition-all hover:-translate-y-0.5 hover:shadow-lg">
      <CourseThumb course={course} className="h-14 w-20 shrink-0 rounded-xl" />
      <div className="min-w-0 flex-1">
        <p className="truncate font-display text-[13.5px] font-bold text-ink">{course.title}</p>
        <p className="truncate text-[11.5px] font-medium text-ink3">{note ?? `${catById(course.category).short} · ${course.level} · ${course.hours}h`}</p>
        {prog.enrollment && (
          <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-linesoft">
            <div className="h-full rounded-full grad-primary" style={{ width: `${prog.pct}%` }} />
          </div>
        )}
      </div>
      {prog.enrollment && <span className="font-mono text-[11.5px] font-bold text-royal">{prog.pct}%</span>}
      <ChevronRight className="h-4 w-4 shrink-0 text-ink3" />
    </button>
  );
}

/* ---------------- the academy page ---------------- */

const SORTS = [
  { id: "trending", label: "Trending" },
  { id: "popular", label: "Most popular" },
  { id: "rating", label: "Highest rated" },
  { id: "newest", label: "Newest" },
  { id: "price-low", label: "Price: low to high" },
];

export default function AcademyHome() {
  const me = useMe();
  const academy = useAcademy();
  const navigate = useNavigate();
  const courses = useVisibleCatalog();
  const meId = myUserId();

  const [q, setQ] = useState("");
  const [cat, setCat] = useState<string | null>(null);
  const [level, setLevel] = useState("all");
  const [price, setPrice] = useState("all");
  const [dur, setDur] = useState("all");
  const [sort, setSort] = useState("trending");
  const [visibleCount, setVisibleCount] = useState(12);

  const myEnrollments = useMemo(
    () => academy.enrollments.filter((e) => e.userId === meId).sort((a, b) => +new Date(b.lastAccessed) - +new Date(a.lastAccessed)),
    [academy.enrollments, meId]
  );
  const completedIds = myEnrollments.filter((e) => e.completedAt).map((e) => e.courseId);
  const enrolledIds = myEnrollments.map((e) => e.courseId);

  const scoreOf = (c: CatalogCourse) => {
    const enrolls = academy.enrollments.filter((e) => e.courseId === c.id).length;
    const done = academy.enrollments.filter((e) => e.courseId === c.id && e.completedAt).length;
    const completionRate = enrolls ? done / enrolls : 0;
    const featured = academy.meta[c.id]?.featured ?? false;
    return trendingScore(c, enrolls, completionRate, featured, 0);
  };

  const trending = useMemo(() => [...courses].sort((a, b) => scoreOf(b) - scoreOf(a)).slice(0, 6), [courses, academy.enrollments, academy.meta]); // eslint-disable-line react-hooks/exhaustive-deps

  const recs = useMemo(
    () => recommendFor(me?.degree ?? "", me?.goals ?? [], [], enrolledIds, completedIds,
      completedIds.map((id) => courseById(id)?.category ?? ""), xpFor(meId)),
    [me, enrolledIds, completedIds, meId, courses] // eslint-disable-line react-hooks/exhaustive-deps
  );

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    let list = courses.filter((c) => {
      if (cat && c.category !== cat) return false;
      if (level !== "all" && c.level !== level) return false;
      if (price === "free" && c.price > 0) return false;
      if (price === "premium" && c.price === 0) return false;
      if (dur === "short" && c.hours >= 6) return false;
      if (dur === "medium" && (c.hours < 6 || c.hours > 10)) return false;
      if (dur === "long" && c.hours <= 10) return false;
      if (needle) {
        const ins = instructorById(c.instructorId).name.toLowerCase();
        const hay = `${c.title} ${c.code} ${catById(c.category).name} ${ins} ${c.tags.join(" ")} ${c.skills.join(" ")}`.toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      return true;
    });
    const sc = (c: CatalogCourse) => scoreOf(c);
    if (sort === "popular") list = [...list].sort((a, b) => b.students - a.students);
    else if (sort === "rating") list = [...list].sort((a, b) => b.rating - a.rating);
    else if (sort === "newest") list = [...list].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
    else if (sort === "price-low") list = [...list].sort((a, b) => a.price - b.price);
    else list = [...list].sort((a, b) => sc(b) - sc(a));
    return list;
  }, [courses, q, cat, level, price, dur, sort, academy.enrollments, academy.meta]); // eslint-disable-line react-hooks/exhaustive-deps

  const hasFilters = q || cat || level !== "all" || price !== "all" || dur !== "all";
  const streak = streakFor(meId);
  const xp = xpFor(meId);

  return (
    <div className="space-y-9 pb-6">
      {/* header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-royal">Course Academy</p>
          <h1 className="mt-1 font-display text-[26px] font-bold tracking-tight text-ink">Learn what matters, faster</h1>
          <p className="mt-1 text-[13.5px] text-ink3">{courses.length} expert-led courses · certificates · AI assistant in every lesson</p>
        </div>
        <div className="flex gap-2">
          <Link to="/app/achievements"><span className="card flex cursor-pointer items-center gap-2 px-3.5 py-2 text-[12.5px] font-bold text-ink2 transition-colors hover:text-ink"><Trophy className="h-4 w-4 text-amber-500" /> {xp.toLocaleString()} XP</span></Link>
          <Link to="/app/leaderboard"><span className="card flex cursor-pointer items-center gap-2 px-3.5 py-2 text-[12.5px] font-bold text-ink2 transition-colors hover:text-ink"><Flame className="h-4 w-4 text-rose-500" /> {streak}-day streak</span></Link>
        </div>
      </div>

      {/* continue learning */}
      {myEnrollments.length > 0 && (
        <section>
          <h2 className="flex items-center gap-2 font-display text-[17px] font-bold text-ink"><PlayCircle className="h-4.5 w-4.5 text-royal" /> Continue learning</h2>
          <div className="mt-3 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {myEnrollments.slice(0, 3).map((e) => {
              const c = courseById(e.courseId) ?? courses.find((x) => x.id === e.courseId);
              if (!c) return null;
              const p = progressFor(c.id, courses);
              const nextLesson = c.modules.flatMap((m) => m.lessons).find((l) => !academy.progress.some((pr) => pr.userId === meId && pr.lessonId === l.id && pr.completedAt));
              return (
                <button key={e.id} onClick={() => navigate(`/app/courses/${c.id}/learn`)} className="card group flex items-center gap-3.5 p-3.5 text-left transition-all hover:-translate-y-0.5 hover:shadow-lg">
                  <CourseThumb course={c} className="h-16 w-24 shrink-0 rounded-xl" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-[14px] font-bold text-ink group-hover:text-royal">{c.title}</p>
                    <p className="mt-0.5 truncate text-[11.5px] font-medium text-ink3">{e.completedAt ? "Completed — review anytime" : nextLesson ? `Next: ${nextLesson.title}` : "All lessons watched"}</p>
                    <div className="mt-2 flex items-center gap-2">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-linesoft">
                        <motion.div initial={{ width: 0 }} animate={{ width: `${p.pct}%` }} className={cx("h-full rounded-full", p.pct === 100 ? "bg-emerald-500" : "grad-primary")} />
                      </div>
                      <span className="font-mono text-[11px] font-bold text-royal">{p.pct}%</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* search + filters */}
      <section className="card space-y-3 p-4">
        <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink3" />
            <input value={q} onChange={(e) => { setQ(e.target.value); setVisibleCount(12); }} placeholder="Search courses, topics, skills or instructors…"
              className="h-11 w-full rounded-xl border border-line bg-surface pl-9 pr-9 text-[13.5px] text-ink placeholder:text-ink3 focus:border-royal focus:outline-none focus:ring-2 focus:ring-royal/20" />
            {q && <button onClick={() => setQ("")} aria-label="Clear search" className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-ink3 hover:text-ink"><X className="h-3.5 w-3.5" /></button>}
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <Select value={level} onChange={(e) => setLevel(e.target.value)} aria-label="Level">
              <option value="all">All levels</option><option>Beginner</option><option>Intermediate</option><option>Advanced</option>
            </Select>
            <Select value={price} onChange={(e) => setPrice(e.target.value)} aria-label="Price">
              <option value="all">Free & Premium</option><option value="free">Free</option><option value="premium">Premium</option>
            </Select>
            <Select value={dur} onChange={(e) => setDur(e.target.value)} aria-label="Duration">
              <option value="all">Any duration</option><option value="short">Short (&lt;6h)</option><option value="medium">Medium (6–10h)</option><option value="long">Long (10h+)</option>
            </Select>
            <Select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort">
              {SORTS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
            </Select>
          </div>
        </div>
        <div className="flex gap-1.5 overflow-x-auto pb-1" role="tablist" aria-label="Categories">
          <button onClick={() => { setCat(null); setVisibleCount(12); }}
            className={cx("shrink-0 rounded-full border px-3 py-1.5 text-[12px] font-bold transition-colors", !cat ? "border-transparent grad-primary text-white" : "border-line bg-surface text-ink2 hover:text-ink")}>
            All
          </button>
          {CATEGORIES.map((c) => {
            const count = courses.filter((x) => x.category === c.id).length;
            if (!count) return null;
            return (
              <button key={c.id} onClick={() => { setCat(cat === c.id ? null : c.id); setVisibleCount(12); }}
                className={cx("shrink-0 rounded-full border px-3 py-1.5 text-[12px] font-bold transition-colors", cat === c.id ? "border-transparent text-white" : "border-line bg-surface text-ink2 hover:text-ink")}
                style={cat === c.id ? { background: `linear-gradient(135deg, ${c.c1}, ${c.c2})` } : undefined}>
                {c.short} <span className="opacity-70">{count}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* trending */}
      {!hasFilters && (
        <section>
          <h2 className="flex items-center gap-2 font-display text-[17px] font-bold text-ink"><TrendingUp className="h-4.5 w-4.5 text-rose-500" /> Trending now</h2>
          <p className="text-[12.5px] text-ink3">Ranked live by enrollments, completion rate, ratings and recency.</p>
          <div className="mt-3 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {trending.map((c, i) => <CourseCard key={c.id} course={c} courses={courses} rank={i + 1} />)}
          </div>
        </section>
      )}

      {/* recommended */}
      {!hasFilters && recs.length > 0 && (
        <section>
          <h2 className="flex items-center gap-2 font-display text-[17px] font-bold text-ink"><Sparkles className="h-4.5 w-4.5 text-vio" /> Recommended for you</h2>
          <p className="text-[12.5px] text-ink3">Based on your degree, goals and learning history{me?.degree ? ` (${me.degree})` : ""}.</p>
          <div className="mt-3 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {recs.slice(0, 4).map((r) => <CourseCard key={r.course.id} course={r.course} courses={courses} reason={r.reason} />)}
          </div>
        </section>
      )}

      {/* learning paths */}
      {!hasFilters && (
        <section>
          <h2 className="flex items-center gap-2 font-display text-[17px] font-bold text-ink"><BookOpen className="h-4.5 w-4.5 text-royal" /> Career learning paths</h2>
          <div className="mt-3 grid gap-3.5 md:grid-cols-2 xl:grid-cols-3">
            {PATHS.map((p, idx) => {
              const Icon = CAT_ICONS[p.icon] ?? Brain;
              const pathCourses = p.courseIds.map((id) => courses.find((c) => c.id === id)).filter(Boolean) as CatalogCourse[];
              const doneCount = pathCourses.filter((c) => completedIds.includes(c.id)).length;
              const next = pathCourses.find((c) => !completedIds.includes(c.id));
              const pct = pathCourses.length ? Math.round((doneCount / pathCourses.length) * 100) : 0;
              return (
                <motion.div key={p.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.05 }}
                  className="card group relative overflow-hidden p-5">
                  <div className="absolute inset-x-0 top-0 h-1" style={{ background: `linear-gradient(90deg, ${p.c1}, ${p.c2})` }} />
                  <div className="flex items-start justify-between">
                    <span className="rounded-xl p-2.5 text-white" style={{ background: `linear-gradient(135deg, ${p.c1}, ${p.c2})` }}><Icon className="h-5 w-5" /></span>
                    {doneCount > 0 && <Badge tone="green">{doneCount}/{pathCourses.length} done</Badge>}
                  </div>
                  <h3 className="mt-3 font-display text-[16px] font-bold text-ink">{p.role}</h3>
                  <p className="mt-0.5 text-[12.5px] text-ink3">{p.blurb}</p>
                  <div className="mt-3 flex flex-wrap gap-1">
                    {pathCourses.slice(0, 6).map((c) => (
                      <span key={c.id} className={cx("rounded-md px-1.5 py-0.5 text-[10.5px] font-bold", completedIds.includes(c.id) ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300" : "bg-linesoft text-ink2")}>
                        {completedIds.includes(c.id) && <CheckCircle2 className="mr-0.5 inline h-2.5 w-2.5" />}{c.code}
                      </span>
                    ))}
                    {pathCourses.length > 6 && <span className="rounded-md bg-linesoft px-1.5 py-0.5 text-[10.5px] font-bold text-ink3">+{pathCourses.length - 6}</span>}
                  </div>
                  <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-linesoft">
                    <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }} className="h-full rounded-full" style={{ background: `linear-gradient(90deg, ${p.c1}, ${p.c2})` }} />
                  </div>
                  <Button size="sm" variant={next ? "secondary" : "outline"} className="mt-3.5 w-full"
                    onClick={() => next && navigate(`/app/courses/${next.id}`)}>
                    {next ? (doneCount ? `Continue: ${next.code}` : `Start path: ${next.code}`) : "Path completed"} <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </motion.div>
              );
            })}
          </div>
        </section>
      )}

      {/* all courses */}
      <section>
        <div className="flex items-center justify-between">
          <h2 className="font-display text-[17px] font-bold text-ink">{hasFilters ? `Results (${filtered.length})` : "All courses"}</h2>
          <span className="text-[12px] font-semibold text-ink3">{filtered.length} course{filtered.length !== 1 ? "s" : ""}</span>
        </div>
        {filtered.length === 0 ? (
          <div className="card mt-3 flex flex-col items-center px-6 py-14 text-center">
            <Search className="h-8 w-8 text-ink3" />
            <p className="mt-3 font-display text-[16px] font-bold text-ink">No courses match your filters</p>
            <p className="mt-1 max-w-sm text-[13px] text-ink3">Try a different keyword or clear the filters to browse the full catalog.</p>
            <Button variant="outline" className="mt-4" onClick={() => { setQ(""); setCat(null); setLevel("all"); setPrice("all"); setDur("all"); }}>Clear all filters</Button>
          </div>
        ) : (
          <>
            <div className="mt-3 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {filtered.slice(0, visibleCount).map((c) => <CourseCard key={c.id} course={c} courses={courses} />)}
            </div>
            {visibleCount < filtered.length && (
              <div className="mt-5 text-center">
                <Button variant="outline" onClick={() => setVisibleCount((v) => v + 12)}>Load more courses ({filtered.length - visibleCount} left)</Button>
              </div>
            )}
          </>
        )}
      </section>

      {/* categories */}
      {!hasFilters && (
        <section>
          <h2 className="font-display text-[17px] font-bold text-ink">Browse all 25 categories</h2>
          <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
            {CATEGORIES.map((c) => {
              const Icon = CAT_ICONS[c.icon] ?? Brain;
              const count = courses.filter((x) => x.category === c.id).length;
              return (
                <button key={c.id} onClick={() => { setCat(c.id); setVisibleCount(12); window.scrollTo({ top: 0, behavior: "smooth" }); }}
                  className="card group flex items-center gap-2.5 p-3 text-left transition-all hover:-translate-y-0.5 hover:shadow-md">
                  <span className="rounded-lg p-2 text-white transition-transform group-hover:scale-110" style={{ background: `linear-gradient(135deg, ${c.c1}, ${c.c2})` }}><Icon className="h-4 w-4" /></span>
                  <span className="min-w-0">
                    <span className="block truncate text-[12.5px] font-bold text-ink">{c.name}</span>
                    <span className="block text-[10.5px] font-semibold text-ink3">{count} course{count !== 1 ? "s" : ""}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}

export { CourseRow as CourseRowCompact };
export const _academyInternals = { fmtMinutes, Lock };
