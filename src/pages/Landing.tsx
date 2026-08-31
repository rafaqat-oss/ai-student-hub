import { motion, useScroll, useTransform, type Variants } from "framer-motion";
import {
  ArrowRight, Award, BarChart3, BookOpen, Bot, Brain, CalendarDays, Check, ChevronDown, ExternalLink, FileQuestion,
  Flame, GraduationCap, HelpCircle, Layers, Laptop, Lock, Menu, Play, ShieldCheck, Sparkles, Star, StickyNote,
  Terminal, Trophy, X, Youtube, Zap,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CertSeal } from "../components/brand";
import { Button, Logo } from "../components/ui";
import { progressFor, registerCatalog, useAcademy } from "../lib/academy";
import { PATHS, catById, flatLessons, instructorById, lessonCount, trendingScore, type CatalogCourse, type LearningPath } from "../lib/catalog";
import { useStore } from "../lib/store";
import { cx } from "../lib/utils";
import { watchUrl } from "../lib/youtube";
import { CAT_ICONS, CourseThumb, Stars, useEnrollAction, useVisibleCatalog } from "./Academy";
import { CertificateCard } from "./Extras";

const HERO_IMG = "https://image.qwenlm.ai/generated-images/7a63dba5-f0b7-40fc-8c35-c59c9cf75bac/_result.png";

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 26 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.21, 0.65, 0.3, 1] } },
};

function Reveal({ children, delay = 0, className }: { children: React.ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-70px" }}
      transition={{ duration: 0.55, delay, ease: [0.21, 0.65, 0.3, 1] }} className={className}>
      {children}
    </motion.div>
  );
}

function SectionHead({ kicker, title, sub, light = false }: { kicker: string; title: string; sub?: string; light?: boolean }) {
  return (
    <Reveal className="max-w-2xl">
      <p className="text-[12.5px] font-bold uppercase tracking-[0.18em] text-royal">{kicker}</p>
      <h2 className={cx("mt-2.5 font-display text-[28px] font-bold leading-tight tracking-tight sm:text-[34px]", light ? "text-white" : "text-ink")}>{title}</h2>
      {sub && <p className={cx("mt-3 text-[15px] leading-relaxed", light ? "text-indigo-100/85" : "text-ink2")}>{sub}</p>}
    </Reveal>
  );
}

/* ---------------- nav ---------------- */

function Nav() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const sessionId = useStore((s) => s.sessionId);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const links = [
    { label: "Home", id: "top" },
    { label: "Courses", id: "trending" },
    { label: "Learning Paths", id: "paths" },
    { label: "AI Tutor", id: "overview" },
    { label: "Features", id: "features" },
  ];
  const go = (id: string) => (id === "top" ? window.scrollTo({ top: 0, behavior: "smooth" }) : document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }));
  return (
    <header className={cx("fixed inset-x-0 top-0 z-50 transition-all duration-300", scrolled ? "glass shadow-sm" : "bg-transparent")}>
      <div className="mx-auto flex h-[68px] max-w-6xl items-center justify-between px-5">
        <Link to="/" aria-label="AI Student Hub home"><Logo size={34} /></Link>
        <nav className="hidden items-center gap-7 md:flex" aria-label="Landing navigation">
          {links.map((l) => (
            <button key={l.id} onClick={() => go(l.id)} className="text-[13.5px] font-semibold text-ink2 transition-colors hover:text-ink">{l.label}</button>
          ))}
        </nav>
        <div className="hidden items-center gap-2.5 md:flex">
          {sessionId ? (
            <Link to="/app"><Button size="md">Open dashboard <ArrowRight className="h-4 w-4" /></Button></Link>
          ) : (
            <>
              <Link to="/auth"><Button variant="ghost" size="md">Log in</Button></Link>
              <Link to="/auth?mode=signup"><Button size="md">Start Learning</Button></Link>
            </>
          )}
        </div>
        <button className="rounded-lg p-2 text-ink2 md:hidden" onClick={() => setOpen((o) => !o)} aria-label="Toggle menu" aria-expanded={open}>
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>
      {open && (
        <div className="glass border-t border-line px-5 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            {links.map((l) => <button key={l.id} onClick={() => { setOpen(false); go(l.id); }} className="text-left text-sm font-semibold text-ink2">{l.label}</button>)}
            <Link to={sessionId ? "/app" : "/auth?mode=signup"} onClick={() => setOpen(false)}>
              <Button className="w-full">{sessionId ? "Open dashboard" : "Start Learning"}</Button>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

/* ---------------- floating education elements ---------------- */

function Floater({ icon: Icon, className, delay = 0, tone = "text-royal" }: { icon: typeof Zap; className: string; delay?: number; tone?: string }) {
  return (
    <motion.div initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 1 + delay, duration: 0.5 }}
      className={cx("glass pointer-events-none absolute z-20 hidden rounded-2xl p-2.5 shadow-lg lg:block", className)} aria-hidden>
      <motion.div animate={{ y: [0, -9, 0] }} transition={{ duration: 5.5 + delay, repeat: Infinity, ease: "easeInOut", delay }}>
        <Icon className={cx("h-[18px] w-[18px]", tone)} />
      </motion.div>
    </motion.div>
  );
}

/* ---------------- hero ---------------- */

function Hero() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [0, 90]);
  const navigate = useNavigate();
  const sessionId = useStore((s) => s.sessionId);
  return (
    <section ref={ref} className="ambient relative overflow-hidden pb-16 pt-[112px] sm:pt-[136px]">
      <div className="bg-grid pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(75%_60%_at_50%_35%,black,transparent)]" />
      <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-5 lg:grid-cols-[1.04fr_0.96fr] lg:gap-8">
        <motion.div variants={fadeUp} initial="hidden" animate="show">
          <motion.span initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.15 }}
            className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3.5 py-1.5 text-[12px] font-bold text-ink2 shadow-sm">
            <Sparkles className="h-3.5 w-3.5 text-ai" /> Learn. Build. Achieve.
          </motion.span>
          <h1 className="mt-5 font-display text-[42px] font-bold leading-[1.04] tracking-tight text-ink sm:text-[56px] lg:text-[62px]">
            Your <span className="text-grad-hero">Smarter</span><br />Way to <span className="text-grad-hero">Learn.</span>
          </h1>
          <p className="mt-5 max-w-lg text-[16px] leading-relaxed text-ink2 sm:text-[17px]">
            AI-powered courses, tutoring, quizzes, notes and study tools — built for students who want to learn faster and achieve more.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Button size="lg" onClick={() => navigate("/auth?mode=signup")}>
              Start Learning <ArrowRight className="h-4 w-4" />
            </Button>
            <Button size="lg" variant="outline" onClick={() => document.getElementById("trending")?.scrollIntoView({ behavior: "smooth" })}>
              <Play className="h-4 w-4 text-royal" /> Explore Courses
            </Button>
            <Button size="lg" variant="ghost" onClick={() => navigate(sessionId ? "/app/assistant" : "/auth?mode=signup")}>
              <Bot className="h-4 w-4 text-vio" /> Meet Your AI Tutor
            </Button>
          </div>
          <div className="mt-7 flex items-center gap-5">
            <div className="flex -space-x-2">
              {["#4338CA", "#7C3AED", "#0EA5E9", "#059669"].map((c, i) => (
                <span key={c} className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-canvas text-[10px] font-bold text-white" style={{ background: c }}>
                  {["AK", "SM", "JO", "MC"][i]}
                </span>
              ))}
            </div>
            <div className="text-[12.5px] font-medium text-ink3">
              <span className="flex items-center gap-1 text-amber-500">
                {[...Array(5)].map((_, i) => <Star key={i} className="h-3.5 w-3.5 fill-current" />)}
                <span className="ml-1 font-bold text-ink">4.9/5</span>
              </span>
              from 2,300+ student reviews
            </div>
          </div>
        </motion.div>

        <div className="relative">
          <Floater icon={BookOpen} className="-left-4 top-2" tone="text-royal" delay={0} />
          <Floater icon={GraduationCap} className="-right-3 top-10" tone="text-vio" delay={0.6} />
          <Floater icon={Brain} className="-left-8 top-1/2" tone="text-sky-500" delay={1.1} />
          <Floater icon={Trophy} className="-right-7 top-[58%]" tone="text-amber-500" delay={0.3} />
          <Floater icon={StickyNote} className="bottom-24 -left-6" tone="text-emerald-500" delay={1.5} />
          <Floater icon={BarChart3} className="bottom-6 right-2" tone="text-rose-500" delay={0.9} />
          <Floater icon={HelpCircle} className="right-16 -top-5" tone="text-cyan-500" delay={1.8} />
          <Floater icon={Laptop} className="left-14 -bottom-4" tone="text-royal" delay={2.1} />

          <motion.div style={{ y }}>
            <motion.div initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.7, delay: 0.2, ease: [0.21, 0.65, 0.3, 1] }}
              className="relative overflow-hidden rounded-[26px] border border-line bg-surface shadow-[0_30px_80px_-30px_rgba(67,56,202,0.35)]">
              <img src={HERO_IMG} alt="Student studying with an AI assistant — floating course cards, books and a graduation cap" className="aspect-[4/3] w-full object-cover" loading="eager"
                onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
              <div className="absolute inset-0 bg-gradient-to-t from-[#4338CA]/10 to-transparent" />
            </motion.div>
            <motion.div initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.75 }}
              className="glass animate-floaty absolute -left-3 top-8 flex items-center gap-2.5 rounded-2xl px-3.5 py-2.5 shadow-lg sm:-left-8">
              <span className="rounded-xl bg-emerald-100 p-2 text-emerald-600 dark:bg-emerald-500/15"><Check className="h-4 w-4" /></span>
              <div>
                <p className="text-[12px] font-bold text-ink">Quiz score 92%</p>
                <p className="text-[10.5px] text-ink3">Data Structures · today</p>
              </div>
            </motion.div>
            <motion.div initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.95 }}
              className="glass animate-floaty absolute -right-2 bottom-10 flex items-center gap-2.5 rounded-2xl px-3.5 py-2.5 shadow-lg sm:-right-6" style={{ animationDelay: "1.2s" }}>
              <span className="rounded-xl bg-royalsoft p-2 text-royal"><Sparkles className="h-4 w-4" /></span>
              <div>
                <p className="text-[12px] font-bold text-ink">AI: "Review BST deletion"</p>
                <p className="text-[10.5px] text-ink3">Recommended for today</p>
              </div>
            </motion.div>
            <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.1 }}
              className="glass animate-floaty absolute -bottom-5 left-8 flex items-center gap-2 rounded-2xl px-3 py-2 shadow-lg" style={{ animationDelay: "2.1s" }}>
              <Zap className="h-4 w-4 text-amber-500" />
              <p className="text-[12px] font-bold text-ink">12-day study streak</p>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/* ---------------- stats ---------------- */

const STATS = [
  { value: "48K+", label: "Active students" },
  { value: "1.2M", label: "AI answers generated" },
  { value: "60+", label: "Expert-led courses" },
  { value: "92%", label: "Report better grades" },
];

function Stats() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-14">
      <div className="grad-primary relative overflow-hidden rounded-3xl px-6 py-10 sm:px-12">
        <div className="bg-grid absolute inset-0 opacity-20 [mask-image:radial-gradient(70%_100%_at_50%_50%,black,transparent)]" />
        <div className="relative grid grid-cols-2 gap-8 text-center lg:grid-cols-4">
          {STATS.map((s, i) => (
            <Reveal key={s.label} delay={i * 0.07}>
              <p className="font-display text-[36px] font-bold leading-none text-white sm:text-[44px]">{s.value}</p>
              <p className="mt-2 text-[13px] font-semibold text-indigo-100/85">{s.label}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- AI overview: live dashboard + tutor mock ---------------- */

const BARS = [
  { name: "Python for AI", pct: 82, color: "#4338CA" },
  { name: "AI Fundamentals", pct: 71, color: "#7C3AED" },
  { name: "Cybersecurity", pct: 48, color: "#0EA5E9" },
];

function Overview() {
  return (
    <section id="overview" className="border-y border-line bg-surface/60 py-20">
      <div className="mx-auto max-w-6xl px-5">
        <div className="grid items-center gap-10 lg:grid-cols-[0.95fr_1.05fr]">
          <div>
            <SectionHead kicker="One intelligent platform" title="Every study tool, connected by AI"
              sub="Your courses, quizzes, notes and planner feed one another — the assistant sees your whole learning picture and tells you exactly what to do next." />
            <ul className="mt-6 space-y-3.5">
              {[
                ["Ask the AI tutor about any lesson, video or note", Sparkles],
                ["Quizzes expose weak topics; the planner rebuilds around them", BarChart3],
                ["Finish courses, pass assessments, earn verified certificates", Award],
              ].map(([t, Icon]) => (
                <Reveal key={t as string} delay={0.05}>
                  <li className="flex items-start gap-3">
                    <span className="mt-0.5 rounded-xl bg-royalsoft p-2 text-royal"><Icon className="h-4 w-4" /></span>
                    <span className="text-[14.5px] font-medium leading-relaxed text-ink2">{t as string}</span>
                  </li>
                </Reveal>
              ))}
            </ul>
            <Reveal delay={0.15}>
              <Link to="/auth?mode=signup" className="mt-6 inline-block">
                <Button size="lg">Create your free account <ArrowRight className="h-4 w-4" /></Button>
              </Link>
            </Reveal>
          </div>

          {/* connected visual: dashboard mock + AI chat mock */}
          <div className="relative">
            <svg className="pointer-events-none absolute -left-10 top-1/2 z-0 hidden h-40 w-24 -translate-y-1/2 lg:block" viewBox="0 0 100 160" aria-hidden>
              <motion.path d="M100 20 C 40 40, 40 120, 100 140" fill="none" stroke="#7C3AED" strokeOpacity="0.35" strokeWidth="2" strokeDasharray="5 6"
                initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 1.2 }} />
            </svg>
            <div className="relative z-10 grid gap-4 sm:grid-cols-2">
              <Reveal delay={0.1}>
                <div className="card p-4.5 shadow-xl">
                  <div className="flex items-center justify-between">
                    <p className="font-display text-[13.5px] font-bold text-ink">Good morning, Ayesha 👋</p>
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10.5px] font-bold text-amber-600 dark:bg-amber-500/15"><Flame className="h-3 w-3" /> 12</span>
                  </div>
                  <p className="mt-0.5 text-[11px] font-medium text-ink3">Your learning journey continues.</p>
                  <div className="mt-3.5 space-y-3">
                    {BARS.map((b, i) => (
                      <div key={b.name}>
                        <div className="flex items-center justify-between text-[11px] font-bold">
                          <span className="text-ink2">{b.name}</span><span className="font-mono text-ink3">{b.pct}%</span>
                        </div>
                        <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-linesoft">
                          <motion.div initial={{ width: 0 }} whileInView={{ width: `${b.pct}%` }} viewport={{ once: true }}
                            transition={{ duration: 0.8, delay: 0.2 + i * 0.12, ease: "easeOut" }}
                            className="h-full rounded-full" style={{ background: b.color }} />
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                    {[["18.5h", "Study time"], ["86%", "Quiz avg"], ["2", "Certificates"]].map(([v, l]) => (
                      <div key={l} className="rounded-xl bg-raised px-1 py-2">
                        <p className="font-display text-[15px] font-bold text-ink">{v}</p>
                        <p className="text-[9.5px] font-bold uppercase tracking-wide text-ink3">{l}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </Reveal>
              <Reveal delay={0.22} className="sm:translate-y-8">
                <div className="card overflow-hidden shadow-xl">
                  <div className="grad-primary flex items-center gap-2.5 px-4 py-3">
                    <span className="rounded-lg bg-white/15 p-1.5"><Bot className="h-4 w-4 text-white" /></span>
                    <div>
                      <p className="text-[12.5px] font-bold text-white">AI Study Tutor</p>
                      <p className="text-[10px] font-medium text-indigo-100/80">Ask anything about this lesson</p>
                    </div>
                  </div>
                  <div className="space-y-2.5 p-4">
                    <div className="ml-7 rounded-xl rounded-tr-sm bg-linesoft px-3 py-2 text-[11.5px] font-medium text-ink2">Explain backpropagation simply</div>
                    <div className="mr-4 rounded-xl rounded-tl-sm grad-primary px-3 py-2 text-[11.5px] font-medium leading-relaxed text-white">
                      Think of it as blame assignment: the network checks how much each weight contributed to the error, then nudges them the other way. Repeat 10,000× → learning.
                    </div>
                    <div className="mr-4 flex w-fit items-center gap-1 rounded-xl rounded-tl-sm bg-linesoft px-3 py-2.5">
                      {[0, 1, 2].map((i) => (
                        <motion.span key={i} animate={{ opacity: [0.25, 1, 0.25] }} transition={{ repeat: Infinity, duration: 1.1, delay: i * 0.18 }}
                          className="h-1.5 w-1.5 rounded-full bg-royal" />
                      ))}
                    </div>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {["Quiz me", "Flashcards", "Save note"].map((c) => (
                        <span key={c} className="rounded-full border border-line px-2.5 py-1 text-[10px] font-bold text-ink3">{c}</span>
                      ))}
                    </div>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------- features bento ---------------- */

const FEATURES = [
  { icon: Sparkles, title: "AI Study Assistant", body: "Eight tutoring modes — explain, simplify, exam prep, step-by-step solutions — with markdown answers and full history.", span: "lg:col-span-3", visual: "chat" },
  { icon: Zap, title: "Homework Helper", body: "Step-by-step reasoning that teaches the concept instead of handing you an answer to copy.", span: "lg:col-span-3", visual: null },
  { icon: FileQuestion, title: "AI Quiz Generator", body: "MCQs, true/false and short-answer quizzes with instant grading and weak-topic analysis.", span: "lg:col-span-2", visual: null },
  { icon: StickyNote, title: "Smart Notes", body: "Markdown notebook with AI summarization, key points and auto-flashcards.", span: "lg:col-span-2", visual: null },
  { icon: Layers, title: "AI Flashcards", body: "3D flip cards with spaced-review scheduling and exam mode.", span: "lg:col-span-2", visual: "cards" },
  { icon: CalendarDays, title: "Study Planner", body: "Tell the AI your exams and available hours — get a day-by-day plan you can edit.", span: "lg:col-span-2", visual: null },
  { icon: BarChart3, title: "Progress Analytics", body: "Study time, quiz scores, streaks and AI-generated insights on your habits.", span: "lg:col-span-2", visual: "chart" },
  { icon: Award, title: "Certificates", body: "Pass the final assessment and earn a verified certificate with QR lookup.", span: "lg:col-span-2", visual: null },
];

function FeatureVisual({ kind }: { kind: string }) {
  if (kind === "chat") {
    return (
      <div className="mt-4 space-y-2">
        <div className="ml-8 rounded-xl rounded-tr-sm bg-linesoft px-3 py-2 text-[12px] font-medium text-ink2">Explain Big-O notation simply</div>
        <div className="mr-4 rounded-xl rounded-tl-sm grad-primary px-3 py-2 text-[12px] font-medium text-white">
          Think of it as a speed limit for algorithms — O(log n) halves the work each step… <span className="opacity-75">▍</span>
        </div>
      </div>
    );
  }
  if (kind === "cards") {
    return (
      <div className="mt-4 flex justify-center">
        <div className="persp h-20 w-36">
          <div className="flip-inner flipped">
            <div className="flip-face card flex items-center justify-center text-[12px] font-bold text-ink2">O(log n)?</div>
            <div className="flip-back grad-primary flex items-center justify-center rounded-[14px] px-3 text-center text-[11.5px] font-semibold text-white">Halves each step — binary search</div>
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="mt-4 flex h-16 items-end gap-1.5 px-2">
      {[35, 55, 40, 70, 60, 90, 75].map((h, i) => (
        <motion.div key={i} initial={{ height: 0 }} whileInView={{ height: `${h}%` }} viewport={{ once: true }} transition={{ delay: i * 0.06, duration: 0.5 }}
          className="flex-1 rounded-t-md grad-primary opacity-80" />
      ))}
    </div>
  );
}

function Features({ courses }: { courses: CatalogCourse[] }) {
  return (
    <section id="features" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-20">
      <SectionHead kicker="Everything you need" title="Everything You Need to Learn Smarter"
        sub="Nine tools that work like one brain — notes become flashcards, quizzes reveal weak topics, and the planner rebuilds around your exams." />
      {/* course library banner */}
      <Reveal className="mt-10" delay={0.05}>
        <div className="card flex flex-col gap-4 p-5 md:flex-row md:items-center">
          <span className="inline-flex w-fit rounded-xl bg-royalsoft p-2.5 text-royal"><BookOpen className="h-5 w-5" /></span>
          <div className="flex-1">
            <h3 className="font-display text-[16px] font-bold text-ink">Course Library</h3>
            <p className="mt-1 text-[13.5px] leading-relaxed text-ink3">60+ structured courses across AI, programming, cloud, cybersecurity and career skills — with YouTube lessons, quizzes and certificates.</p>
          </div>
          <div className="flex -space-x-3">
            {courses.slice(0, 5).map((c) => (
              <div key={c.id} className="h-16 w-24 overflow-hidden rounded-xl border-2 border-canvas shadow-md">
                <CourseThumb course={c} className="h-full w-full" />
              </div>
            ))}
            <Link to="/auth?mode=signup" className="flex h-16 w-24 items-center justify-center rounded-xl border-2 border-canvas bg-royalsoft text-[11px] font-bold text-royal transition-transform hover:scale-105">
              +55 more
            </Link>
          </div>
        </div>
      </Reveal>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
        {FEATURES.map((f, i) => (
          <Reveal key={f.title} delay={i * 0.05} className={cx(f.span)}>
            <motion.div whileHover={{ y: -4 }} className="card group h-full p-5 transition-shadow hover:shadow-xl">
              <span className="inline-flex rounded-xl p-2.5 transition-transform duration-200 group-hover:scale-110 bg-royalsoft text-royal">
                <f.icon className="h-5 w-5" />
              </span>
              <h3 className="mt-3.5 font-display text-[16px] font-bold text-ink">{f.title}</h3>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink3">{f.body}</p>
              {f.visual && <FeatureVisual kind={f.visual} />}
            </motion.div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ---------------- trending courses ---------------- */

function TrendCard({ course, courses, rank }: { course: CatalogCourse; courses: CatalogCourse[]; rank: number }) {
  const navigate = useNavigate();
  const doEnroll = useEnrollAction();
  const p = progressFor(course.id, courses);
  const ins = instructorById(course.instructorId);
  const cat = catById(course.category);
  const yt = flatLessons(course).find((f) => f.lesson.yt)?.lesson.yt;
  return (
    <Reveal delay={(rank % 4) * 0.06}>
      <motion.div whileHover={{ y: -5 }} className="card group flex h-full flex-col overflow-hidden transition-shadow hover:shadow-2xl">
        <div className="relative cursor-pointer" onClick={() => navigate(`/app/courses/${course.id}`)}>
          <CourseThumb course={course} className="aspect-[16/8.5]" />
          <span className="absolute left-2.5 top-2.5 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold text-slate-800 shadow-sm">{cat.name}</span>
          <span className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-full grad-primary px-2.5 py-1 text-[10px] font-bold text-white shadow-sm">
            <Flame className="h-3 w-3" /> Trending
          </span>
          {course.price === 0
            ? <span className="absolute bottom-2.5 left-2.5 rounded-full bg-emerald-500 px-2.5 py-1 text-[10px] font-bold text-white shadow-sm">Free</span>
            : <span className="absolute bottom-2.5 left-2.5 rounded-full bg-slate-900/85 px-2.5 py-1 text-[10px] font-bold text-amber-300 shadow-sm">Premium · ${course.price}</span>}
        </div>
        <div className="flex flex-1 flex-col p-4">
          <button onClick={() => navigate(`/app/courses/${course.id}`)} className="text-left font-display text-[15px] font-bold leading-snug text-ink transition-colors hover:text-royal">
            {course.title}
          </button>
          <div className="mt-2 flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-full text-[9px] font-bold text-white" style={{ background: ins.color }}>
              {ins.name.split(" ").map((w) => w[0]).slice(0, 2).join("")}
            </span>
            <span className="truncate text-[12px] font-semibold text-ink2">{ins.name}</span>
            {ins.channel && (
              <a href={ins.channelUrl} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()}
                className="ml-auto inline-flex shrink-0 items-center gap-1 rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-600 transition-colors hover:bg-rose-100 dark:bg-rose-500/10 dark:text-rose-400">
                <Youtube className="h-3 w-3" /> {ins.channel}
              </a>
            )}
          </div>
          <div className="mt-2.5 flex items-center gap-3 text-[11.5px] font-semibold text-ink3">
            <span>{lessonCount(course)} lessons</span>
            <span>·</span><span>{course.hours}h</span>
            <span>·</span><span>{course.level}</span>
          </div>
          <div className="mt-1.5 flex items-center justify-between">
            <span className="flex items-center gap-1 text-[12px] font-bold text-ink"><Stars rating={course.rating} /> {course.rating}</span>
            <span className="text-[11px] font-semibold text-ink3">{course.students.toLocaleString()} students</span>
          </div>
          {p.enrollment && (
            <div className="mt-2.5">
              <div className="flex justify-between text-[10.5px] font-bold"><span className="text-ink3">{p.done}/{p.total} lessons</span><span className="text-royal">{p.pct}%</span></div>
              <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-linesoft">
                <motion.div initial={{ width: 0 }} whileInView={{ width: `${p.pct}%` }} viewport={{ once: true }} transition={{ duration: 0.7 }} className="h-full rounded-full grad-primary" />
              </div>
            </div>
          )}
          <div className="mt-auto flex gap-2 pt-3.5">
            <Button size="sm" className="flex-1" onClick={() => doEnroll(course)}>
              {p.enrollment ? (p.pct > 0 ? "Continue" : "Start Learning") : course.price === 0 ? "Enroll Free" : "Enroll"}
            </Button>
            <Button size="sm" variant="outline" onClick={() => navigate(`/app/courses/${course.id}`)}>View</Button>
            {yt && (
              <a href={watchUrl(yt)} target="_blank" rel="noreferrer" aria-label={`Open ${course.title} on YouTube`}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-line bg-surface text-rose-600 transition-all hover:border-rose-300 hover:bg-rose-50 dark:hover:bg-rose-500/10">
                <Youtube className="h-4 w-4" />
              </a>
            )}
          </div>
        </div>
      </motion.div>
    </Reveal>
  );
}

function Trending({ courses }: { courses: CatalogCourse[] }) {
  const academy = useAcademy();
  const trending = useMemo(() => {
    return [...courses]
      .map((c) => ({ c, score: trendingScore(c, academy.enrollments.filter((e) => e.courseId === c.id).length, 0.55, !!academy.meta[c.id]?.featured, c.rating) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 8)
      .map((x) => x.c);
  }, [courses, academy.enrollments, academy.meta]);
  return (
    <section id="trending" className="border-y border-line bg-surface/60 py-20">
      <div className="mx-auto max-w-6xl scroll-mt-24 px-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHead kicker="Learn the skills shaping the future" title="Trending Courses"
            sub="Live-ranked by enrollments, completion rate and ratings — updated as students learn." />
          <Reveal delay={0.1}>
            <Link to="/auth?mode=signup"><Button variant="outline" size="lg">Browse all courses <ArrowRight className="h-4 w-4" /></Button></Link>
          </Reveal>
        </div>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {trending.map((c, i) => <TrendCard key={c.id} course={c} courses={courses} rank={i} />)}
        </div>
      </div>
    </section>
  );
}

/* ---------------- learning paths ---------------- */

function PathCard({ path, courses, index }: { path: LearningPath; courses: CatalogCourse[]; index: number }) {
  const navigate = useNavigate();
  const Icon = CAT_ICONS[path.icon] ?? Brain;
  const steps = path.courseIds.map((id) => courses.find((c) => c.id === id)).filter(Boolean) as CatalogCourse[];
  const states = steps.map((c) => {
    const p = progressFor(c.id, courses);
    return p.pct >= 100 || p.enrollment?.completedAt ? "done" : p.enrollment ? "current" : "todo";
  });
  const firstTodo = states.findIndex((s) => s !== "done");
  const currentIdx = firstTodo === -1 ? states.length - 1 : firstTodo;
  const next = steps[currentIdx];
  const doneCount = states.filter((s) => s === "done").length;
  return (
    <Reveal delay={index * 0.07}>
      <div className="card flex h-full flex-col overflow-hidden">
        <div className="flex items-center gap-3 px-5 py-4" style={{ background: `linear-gradient(135deg, ${path.c1}, ${path.c2})` }}>
          <span className="rounded-xl bg-white/15 p-2"><Icon className="h-5 w-5 text-white" /></span>
          <div>
            <h3 className="font-display text-[15.5px] font-bold text-white">{path.role}</h3>
            <p className="text-[11.5px] font-medium text-white/80">{path.blurb}</p>
          </div>
          <span className="ml-auto rounded-full bg-white/15 px-2.5 py-1 font-mono text-[10.5px] font-bold text-white">{doneCount}/{steps.length}</span>
        </div>
        <div className="flex-1 px-5 py-4">
          <ol className="relative space-y-1 before:absolute before:bottom-3 before:left-[13px] before:top-3 before:w-px before:bg-line">
            {steps.map((c, i) => {
              const st = states[i];
              const isCurrent = i === currentIdx && st !== "done";
              return (
                <li key={c.id} className="relative flex items-center gap-3 py-1">
                  {st === "done" ? (
                    <span className="z-10 flex h-[27px] w-[27px] shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white"><Check className="h-3.5 w-3.5" /></span>
                  ) : isCurrent ? (
                    <motion.span animate={{ scale: [1, 1.15, 1] }} transition={{ repeat: Infinity, duration: 1.8 }}
                      className="z-10 flex h-[27px] w-[27px] shrink-0 items-center justify-center rounded-full grad-primary font-mono text-[10.5px] font-bold text-white shadow-[0_0_0_4px_rgba(67,56,202,0.15)]">
                      {i + 1}
                    </motion.span>
                  ) : (
                    <span className="z-10 flex h-[27px] w-[27px] shrink-0 items-center justify-center rounded-full border border-line bg-surface text-ink3"><Lock className="h-3 w-3" /></span>
                  )}
                  <span className={cx("truncate text-[12.5px] font-semibold", st === "done" ? "text-ink3 line-through decoration-emerald-400/60" : isCurrent ? "text-ink" : "text-ink3")}>{c.title}</span>
                </li>
              );
            })}
            <li className="relative flex items-center gap-3 py-1">
              <span className="z-10 flex h-[27px] w-[27px] shrink-0 items-center justify-center rounded-full bg-amber-400 text-white"><Award className="h-3.5 w-3.5" /></span>
              <span className="text-[12.5px] font-bold text-amber-600">Certificate + Career ready</span>
            </li>
          </ol>
        </div>
        <div className="border-t border-linesoft px-5 py-3.5">
          <Button size="sm" className="w-full" onClick={() => next && navigate(`/app/courses/${next.id}`)}>
            {doneCount ? `Continue: ${next?.code}` : `Start path: ${next?.code}`} <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>
    </Reveal>
  );
}

function Paths({ courses }: { courses: CatalogCourse[] }) {
  return (
    <section id="paths" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-20">
      <SectionHead kicker="Career learning paths" title="A guided journey from first lesson to job-ready"
        sub="Six structured paths. Each step unlocks the next — finish the path, earn the certificate." />
      <div className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {PATHS.map((p, i) => <PathCard key={p.id} path={p} courses={courses} index={i} />)}
      </div>
    </section>
  );
}

/* ---------------- achievements + certificates ---------------- */

const ACH = [
  { icon: Trophy, name: "First Course Completed", earned: true },
  { icon: Flame, name: "7 Day Streak", earned: true },
  { icon: Bot, name: "AI Explorer", earned: true },
  { icon: Terminal, name: "Python Beginner", earned: false },
  { icon: Brain, name: "Quiz Champion", earned: false },
  { icon: BookOpen, name: "100 Lessons Completed", earned: false },
];

const SAMPLE_CERT = {
  id: "sample", certNo: "AISH-2026-DEMO42", studentName: "Ayesha Khan", courseTitle: "Generative AI Fundamentals",
  instructor: "in-2", issuedAt: new Date().toISOString(), score: 92,
};

function Achievements() {
  return (
    <section id="achievements" className="border-y border-line bg-surface/60 py-20">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 lg:grid-cols-2 lg:items-center">
        <div>
          <SectionHead kicker="Gamified learning" title="Badges, streaks and certificates that keep you going"
            sub="Every lesson earns XP. Every quiz sharpens your streak. Finish a course and walk away with a verifiable certificate." />
          <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {ACH.map((a, i) => (
              <Reveal key={a.name} delay={i * 0.05}>
                <div className={cx("card relative flex h-full flex-col items-center gap-2 p-4 text-center transition-all", a.earned ? "border-amber-300/70 shadow-[0_10px_30px_-14px_rgba(217,167,46,0.5)] dark:border-amber-500/40" : "opacity-70")}>
                  <span className={cx("rounded-2xl p-2.5", a.earned ? "bg-gradient-to-br from-amber-300 to-amber-500 text-white shadow-md" : "bg-linesoft text-ink3")}>
                    {a.earned ? <a.icon className="h-5 w-5" /> : <Lock className="h-5 w-5" />}
                  </span>
                  <p className="text-[11.5px] font-bold leading-tight text-ink">{a.name}</p>
                  {a.earned && <span className="text-[9.5px] font-bold uppercase tracking-wider text-amber-600">Unlocked</span>}
                </div>
              </Reveal>
            ))}
          </div>
          <Reveal delay={0.2}>
            <div className="mt-5 flex flex-wrap gap-2.5">
              <Link to="/auth?mode=signup"><Button variant="outline">Explore achievements <ArrowRight className="h-4 w-4" /></Button></Link>
              <Link to="/verify-certificate"><Button variant="ghost"><ShieldCheck className="h-4 w-4 text-emerald-500" /> Verify a certificate</Button></Link>
            </div>
          </Reveal>
        </div>
        <Reveal delay={0.15}>
          <div className="relative">
            <div className="absolute -inset-3 rounded-3xl bg-gradient-to-br from-royal/10 via-transparent to-amber-400/10" aria-hidden />
            <CertificateCard cert={SAMPLE_CERT} />
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ---------------- how it works ---------------- */

const STEPS = [
  { n: "01", title: "Create your account", body: "Sign up with email or Google in under a minute. Your workspace is ready instantly." },
  { n: "02", title: "Pick your path", body: "Choose a career goal — the hub recommends courses and builds your plan." },
  { n: "03", title: "Learn with AI", body: "Watch lessons, ask the tutor anything, generate notes, flashcards and quizzes." },
  { n: "04", title: "Get certified", body: "Pass the final assessment, earn a verified certificate, climb the leaderboard." },
];

function HowItWorks() {
  return (
    <section id="how" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-20">
      <SectionHead kicker="How it works" title="From sign-up to certificate in four steps" />
      <div className="mt-10 grid gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-4">
        {STEPS.map((s, i) => (
          <Reveal key={s.n} delay={i * 0.09} className="bg-surface">
            <div className="group h-full p-6 transition-colors hover:bg-raised">
              <span className="font-display text-[13px] font-bold tracking-widest text-royal">{s.n}</span>
              <div className="mt-4 h-[3px] w-8 rounded-full bg-line transition-all duration-300 group-hover:w-14 group-hover:grad-primary" />
              <h3 className="mt-4 font-display text-[16px] font-bold text-ink">{s.title}</h3>
              <p className="mt-2 text-[13.5px] leading-relaxed text-ink3">{s.body}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ---------------- testimonials ---------------- */

const QUOTES = [
  { name: "Sara Malik", role: "Psychology · City College", color: "#DB2777", quote: "The quiz generator found gaps I didn't know I had. My cognitive psych grade went from a C+ to an A- in one semester." },
  { name: "James Okafor", role: "Physics · State University", color: "#0284C7", quote: "YouTube lessons plus an AI tutor that knows the exact video I'm watching — it's like having a TA on call 24/7." },
  { name: "Mia Chen", role: "Biology · Pacific Institute", color: "#0891B2", quote: "Spaced-review flashcards and the streak system kept me consistent through finals. The learning path took me from Python to my first ML certificate." },
];

function Testimonials() {
  return (
    <section className="border-y border-line bg-surface/60 py-20">
      <div className="mx-auto max-w-6xl px-5">
        <SectionHead kicker="Student stories" title="Grades improved. Stress reduced." />
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {QUOTES.map((q, i) => (
            <Reveal key={q.name} delay={i * 0.08}>
              <motion.figure whileHover={{ y: -4 }} className="card flex h-full flex-col p-6">
                <div className="flex gap-0.5 text-amber-400">{[...Array(5)].map((_, j) => <Star key={j} className="h-4 w-4 fill-current" />)}</div>
                <blockquote className="mt-4 flex-1 text-[14px] leading-relaxed text-ink2">"{q.quote}"</blockquote>
                <figcaption className="mt-5 flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full font-display text-[13px] font-bold text-white" style={{ background: q.color }}>
                    {q.name.split(" ").map((w) => w[0]).join("")}
                  </span>
                  <div>
                    <p className="text-[13.5px] font-bold text-ink">{q.name}</p>
                    <p className="text-[12px] text-ink3">{q.role}</p>
                  </div>
                </figcaption>
              </motion.figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- pricing ---------------- */

const PLANS = [
  {
    name: "Free", price: "$0", tag: "Start learning today", popular: false,
    features: ["20 AI requests / day", "Full free course library", "Notes, flashcards & planner", "Lesson & module quizzes", "Community leaderboard"],
  },
  {
    name: "Premium", price: "$9", tag: "For serious students", popular: true,
    features: ["200 AI requests / day", "All premium courses included", "AI PDF & transcript summarization", "Verified certificates", "Advanced analytics & insights", "Priority AI model"],
  },
];

function Pricing() {
  return (
    <section id="pricing" className="mx-auto max-w-5xl scroll-mt-24 px-5 py-20">
      <SectionHead kicker="Simple pricing" title="Free to start. Worth upgrading." />
      <div className="mt-10 grid gap-5 md:grid-cols-2">
        {PLANS.map((p, i) => (
          <Reveal key={p.name} delay={i * 0.08}>
            <div className={cx("card relative flex h-full flex-col p-7", p.popular && "border-royal/50 shadow-[0_24px_60px_-24px_rgba(67,56,202,0.45)]")}>
              {p.popular && (
                <span className="absolute -top-3 left-7 rounded-full grad-primary px-3 py-1 text-[10.5px] font-bold uppercase tracking-wider text-white shadow-md">Most popular</span>
              )}
              <p className="font-display text-[15px] font-bold text-ink">{p.name}</p>
              <p className="mt-2 font-display text-[40px] font-bold leading-none text-ink">{p.price}<span className="text-[15px] font-semibold text-ink3"> /month</span></p>
              <p className="mt-1.5 text-[12.5px] font-semibold text-ink3">{p.tag}</p>
              <ul className="mt-5 flex-1 space-y-2.5">
                {p.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5 text-[13.5px] font-medium text-ink2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" /> {f}
                  </li>
                ))}
              </ul>
              <Link to="/auth?mode=signup" className="mt-6 block">
                <Button size="lg" className="w-full" variant={p.popular ? "primary" : "outline"}>{p.popular ? "Go Premium" : "Start for free"}</Button>
              </Link>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ---------------- FAQ ---------------- */

const FAQS = [
  { q: "Are the YouTube lessons official?", a: "Yes. Every video is embedded with YouTube's official player and links to the real watch page. We never download, re-host or strip branding from videos." },
  { q: "Does the AI just give me answers to copy?", a: "No — by design. The tutor explains concepts, walks through reasoning step by step, and every answer nudges you to reproduce the method yourself." },
  { q: "How do certificates work?", a: "Complete 80% of lessons and pass the final assessment at 70%+. A certificate with a unique ID and QR code is issued instantly — anyone can verify it online." },
  { q: "What's included in the Free plan?", a: "20 AI requests per day, the entire free course library, notes, flashcards, planner and quizzes. Genuinely usable — not a crippled trial." },
  { q: "Does it work on my phone?", a: "Fully responsive — bottom navigation on mobile, a command palette on desktop (Ctrl/⌘+K), and dark mode everywhere." },
];

function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="faq" className="border-t border-line bg-surface/60 py-20">
      <div className="mx-auto max-w-3xl scroll-mt-24 px-5">
        <SectionHead kicker="FAQ" title="Questions, answered" />
        <div className="mt-9 space-y-2.5">
          {FAQS.map((f, i) => (
            <Reveal key={f.q} delay={i * 0.05}>
              <div className={cx("card overflow-hidden transition-shadow", open === i && "shadow-md")}>
                <button onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left">
                  <span className="font-display text-[15px] font-bold text-ink">{f.q}</span>
                  <ChevronDown className={cx("h-4 w-4 shrink-0 text-ink3 transition-transform duration-300", open === i && "rotate-180 text-royal")} />
                </button>
                <motion.div initial={false} animate={{ height: open === i ? "auto" : 0, opacity: open === i ? 1 : 0 }} transition={{ duration: 0.28 }} className="overflow-hidden">
                  <p className="px-5 pb-5 text-[14px] leading-relaxed text-ink2">{f.a}</p>
                </motion.div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- final CTA ---------------- */

function FinalCta() {
  const navigate = useNavigate();
  return (
    <section className="mx-auto max-w-6xl px-5 py-20">
      <Reveal>
        <div className="grad-primary relative overflow-hidden rounded-3xl px-6 py-14 text-center sm:px-12">
          <div className="bg-grid absolute inset-0 opacity-20" />
          <div className="pointer-events-none absolute -left-8 -top-8 opacity-25"><CertSeal size={180} id="cta-seal" /></div>
          <div className="pointer-events-none absolute -bottom-10 -right-8 opacity-20"><CertSeal size={200} id="cta-seal2" /></div>
          <div className="relative">
            <GradCapBadge />
            <h2 className="mx-auto mt-4 max-w-2xl font-display text-[30px] font-bold leading-tight text-white sm:text-[38px]">
              Your degree is hard. Your study system doesn't have to be.
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-[15px] leading-relaxed text-indigo-100/90">
              Join 48,000+ students learning smarter with AI tutoring, structured courses and verified certificates.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Button size="lg" variant="secondary" onClick={() => navigate("/auth?mode=signup")}>
                Start Learning — it's free <ArrowRight className="h-4 w-4" />
              </Button>
              <Button size="lg" onClick={() => document.getElementById("trending")?.scrollIntoView({ behavior: "smooth" })}
                className="border border-white/40 bg-white/10 text-white hover:bg-white/20">
                Explore Courses
              </Button>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

function GradCapBadge() {
  return (
    <motion.span initial={{ opacity: 0, scale: 0.7, rotate: -8 }} whileInView={{ opacity: 1, scale: 1, rotate: 0 }} viewport={{ once: true }}
      transition={{ type: "spring", damping: 14, stiffness: 200 }}
      className="inline-flex rounded-2xl bg-white/15 p-3 backdrop-blur-sm">
      <GraduationCap className="h-7 w-7 text-white" />
    </motion.span>
  );
}

/* ---------------- footer ---------------- */

function Footer() {
  const sessionId = useStore((s) => s.sessionId);
  const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  return (
    <footer className="border-t border-line bg-surface/70">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 md:grid-cols-[1.3fr_1fr_1fr_1fr]">
        <div>
          <Logo size={32} />
          <p className="mt-3 max-w-xs text-[13px] leading-relaxed text-ink3">
            Your AI-powered university companion. Study smarter, learn faster, achieve more.
          </p>
          <div className="mt-4 flex gap-2">
            {[
              { label: "YouTube", href: "https://www.youtube.com", Icon: Youtube },
              { label: "GitHub", href: "https://github.com", Icon: ExternalLink },
              { label: "LinkedIn", href: "https://www.linkedin.com", Icon: ExternalLink },
            ].map((s) => (
              <a key={s.label} href={s.href} target="_blank" rel="noreferrer" aria-label={s.label}
                className="flex h-9 w-9 items-center justify-center rounded-[10px] border border-line bg-surface text-ink3 transition-all hover:border-royal/40 hover:text-royal">
                <s.Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>
        <div>
          <p className="font-display text-[13px] font-bold text-ink">Platform</p>
          <ul className="mt-3 space-y-2">
            {[
              { l: "Courses", act: () => go("trending") },
              { l: "AI Tutor", act: () => go("overview") },
              { l: "Learning Paths", act: () => go("paths") },
              { l: "Quizzes & Notes", act: () => go("features") },
              { l: "Certificates", act: () => go("achievements") },
            ].map((x) => <li key={x.l}><button onClick={x.act} className="text-[13px] font-medium text-ink3 transition-colors hover:text-royal">{x.l}</button></li>)}
          </ul>
        </div>
        <div>
          <p className="font-display text-[13px] font-bold text-ink">Resources</p>
          <ul className="mt-3 space-y-2">
            {[
              { l: "Help Center", act: () => go("faq") },
              { l: "FAQ", act: () => go("faq") },
              { l: "Verify certificate", act: () => { window.location.hash = "#/verify-certificate"; } },
              { l: sessionId ? "Open dashboard" : "Sign in", act: () => { window.location.hash = sessionId ? "#/app" : "#/auth"; } },
            ].map((x) => <li key={x.l}><button onClick={x.act} className="text-[13px] font-medium text-ink3 transition-colors hover:text-royal">{x.l}</button></li>)}
          </ul>
        </div>
        <div>
          <p className="font-display text-[13px] font-bold text-ink">Company</p>
          <ul className="mt-3 space-y-2">
            {[
              { l: "About", act: () => go("overview") },
              { l: "Pricing", act: () => go("pricing") },
              { l: "Privacy", act: () => go("faq") },
              { l: "Terms", act: () => go("faq") },
            ].map((x) => <li key={x.l}><button onClick={x.act} className="text-[13px] font-medium text-ink3 transition-colors hover:text-royal">{x.l}</button></li>)}
          </ul>
        </div>
      </div>
      <div className="border-t border-line py-5">
        <p className="text-center text-[12px] font-medium text-ink3">© {new Date().getFullYear()} AI Student Hub · Built for students, by students.</p>
      </div>
    </footer>
  );
}

/* ---------------- page ---------------- */

export default function Landing() {
  const courses = useVisibleCatalog();
  useEffect(() => { registerCatalog(courses); }, [courses]);
  return (
    <div className="min-h-screen bg-canvas">
      <Nav />
      <Hero />
      <Stats />
      <Overview />
      <Features courses={courses} />
      <Trending courses={courses} />
      <Paths courses={courses} />
      <Achievements />
      <HowItWorks />
      <Testimonials />
      <Pricing />
      <Faq />
      <FinalCta />
      <Footer />
    </div>
  );
}
