import { motion, useScroll, useTransform, type Variants } from "framer-motion";
import {
  ArrowRight, BarChart3, BookOpen, CalendarDays, Check, ChevronDown, ClipboardList, FileQuestion, GraduationCap,
  Layers, Menu, Play, ShieldCheck, Sparkles, Star, StickyNote, X, Zap,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useStore } from "../lib/store";
import { cx } from "../lib/utils";
import { Button, Logo } from "../components/ui";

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
    { label: "Features", id: "features" },
    { label: "How it works", id: "how" },
    { label: "Pricing", id: "pricing" },
    { label: "FAQ", id: "faq" },
  ];
  const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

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
              <Link to="/auth?mode=signup"><Button size="md">Get Started</Button></Link>
            </>
          )}
        </div>
        <button className="rounded-lg p-2 text-ink2 md:hidden" onClick={() => setOpen((o) => !o)} aria-label="Toggle menu">
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>
      {open && (
        <div className="glass border-t border-line px-5 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            {links.map((l) => <button key={l.id} onClick={() => { setOpen(false); go(l.id); }} className="text-left text-sm font-semibold text-ink2">{l.label}</button>)}
            <Link to={sessionId ? "/app" : "/auth"} onClick={() => setOpen(false)}>
              <Button className="w-full">{sessionId ? "Open dashboard" : "Get Started"}</Button>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

/* ---------------- hero ---------------- */

function Hero() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [0, 90]);
  const navigate = useNavigate();

  return (
    <section ref={ref} className="ambient relative overflow-hidden pb-16 pt-[118px] sm:pt-[140px]">
      <div className="bg-grid pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(75%_60%_at_50%_35%,black,transparent)]" />
      <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-5 lg:grid-cols-[1.05fr_0.95fr] lg:gap-6">
        <motion.div variants={fadeUp} initial="hidden" animate="show">
          <motion.span initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.15 }}
            className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3.5 py-1.5 text-[12px] font-bold text-ink2 shadow-sm">
            <Sparkles className="h-3.5 w-3.5 text-vio" /> Trusted by 48,000+ university students
          </motion.span>
          <h1 className="mt-5 font-display text-[40px] font-bold leading-[1.04] tracking-tight text-ink sm:text-[56px] lg:text-[60px]">
            Study Smarter.<br />Learn Faster.<br />
            <span className="text-royal">Achieve More.</span>
          </h1>
          <p className="mt-5 max-w-lg text-[16px] leading-relaxed text-ink2 sm:text-lg">
            Your complete AI-powered academic companion — an assistant that explains, quizzes, summarizes and plans with you across every course.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Button size="lg" onClick={() => navigate("/auth?mode=signup")}>
              Get Started <ArrowRight className="h-4 w-4" />
            </Button>
            <Button size="lg" variant="outline" onClick={() => document.getElementById("features")?.scrollIntoView({ behavior: "smooth" })}>
              <Play className="h-4 w-4 text-royal" /> Explore Features
            </Button>
          </div>
          <div className="mt-7 flex items-center gap-5">
            <div className="flex -space-x-2">
              {["#4338CA", "#7C3AED", "#0EA5E9", "#059669"].map((c, i) => (
                <span key={c} className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-canvas text-[10px] font-bold text-white" style={{ background: c }}>
                  {["RK", "SM", "JO", "MC"][i]}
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

        <motion.div style={{ y }} className="relative">
          <motion.div initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.7, delay: 0.2, ease: [0.21, 0.65, 0.3, 1] }}
            className="relative overflow-hidden rounded-[26px] border border-line bg-surface shadow-[0_30px_80px_-30px_rgba(67,56,202,0.35)]">
            <img src={HERO_IMG} alt="Student studying with AI assistant panels" className="aspect-[4/3] w-full object-cover" loading="eager"
              onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
            <div className="absolute inset-0 bg-gradient-to-t from-[#4338CA]/10 to-transparent" />
          </motion.div>
          {/* floating chips */}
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
              <p className="text-[12px] font-bold text-ink">AI: “Review BST deletion”</p>
              <p className="text-[10.5px] text-ink3">Recommended for today</p>
            </div>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.1 }}
            className="glass animate-floaty absolute -bottom-5 left-8 flex items-center gap-2 rounded-2xl px-3.5 py-2 shadow-lg" style={{ animationDelay: "2.1s" }}>
            <Zap className="h-4 w-4 text-amber-500" />
            <p className="text-[12px] font-bold text-ink">12-day study streak</p>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

/* ---------------- features bento ---------------- */

const FEATURES = [
  { icon: Sparkles, title: "AI Study Assistant", body: "Eight tutoring modes — explain, simplify, exam prep, step-by-step solutions — with full conversation history and markdown answers.", tone: "royal", span: "lg:col-span-2", visual: "chat" },
  { icon: GraduationCap, title: "Homework Helper", body: "Step-by-step reasoning that teaches the concept, not just the answer.", tone: "violet", span: "", visual: null },
  { icon: FileQuestion, title: "Quiz Generator", body: "AI-built MCQs, true/false and short-answer quizzes with instant grading.", tone: "green", span: "", visual: null },
  { icon: StickyNote, title: "Smart Notes", body: "Markdown editor with AI summarization, key points and auto-flashcards.", tone: "amber", span: "", visual: null },
  { icon: Layers, title: "Flashcards", body: "Flip-card studying with spaced review scheduling and exam mode.", tone: "sky", span: "", visual: "cards" },
  { icon: CalendarDays, title: "Study Planner", body: "Tell the AI your exams and hours — get a day-by-day plan you can edit.", tone: "violet", span: "", visual: null },
  { icon: BarChart3, title: "Progress Analytics", body: "Study time, quiz scores, streaks and AI-generated insights on your habits.", tone: "royal", span: "lg:col-span-2", visual: "chart" },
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

function Features() {
  return (
    <section id="features" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-20">
      <Reveal className="max-w-2xl">
        <p className="text-[13px] font-bold uppercase tracking-[0.16em] text-royal">Everything in one hub</p>
        <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">Seven tools that work like one brain</h2>
        <p className="mt-3 text-[15px] leading-relaxed text-ink2">Each feature feeds the others — notes become flashcards, quizzes reveal weak topics, and the planner rebuilds around your exam dates.</p>
      </Reveal>
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {FEATURES.map((f, i) => (
          <Reveal key={f.title} delay={i * 0.06} className={cx(f.span)}>
            <motion.div whileHover={{ y: -4 }} className="card group h-full p-5 transition-shadow hover:shadow-xl">
              <span className={cx("inline-flex rounded-xl p-2.5 transition-transform group-hover:scale-110",
                f.tone === "royal" ? "bg-royalsoft text-royal" : f.tone === "violet" ? "bg-violet-100 text-vio dark:bg-violet-500/15" : f.tone === "green" ? "bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15" : f.tone === "amber" ? "bg-amber-100 text-amber-600 dark:bg-amber-500/15" : "bg-sky-100 text-sky-600 dark:bg-sky-500/15")}>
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

/* ---------------- how it works ---------------- */

const STEPS = [
  { n: "01", title: "Create your account", body: "Sign up with email or Google in under a minute. Your workspace is ready instantly." },
  { n: "02", title: "Add your courses", body: "Enter your semester's courses — the whole hub organizes itself around them." },
  { n: "03", title: "Upload notes or ask AI", body: "Drop in PDFs for instant summaries, or ask the assistant anything in eight tutoring modes." },
  { n: "04", title: "Learn and track progress", body: "Quizzes, flashcards and analytics show exactly what to revise next — and when." },
];

function HowItWorks() {
  return (
    <section id="how" className="border-y border-line bg-surface/60 py-20">
      <div className="mx-auto max-w-6xl scroll-mt-24 px-5">
        <Reveal className="max-w-2xl">
          <p className="text-[13px] font-bold uppercase tracking-[0.16em] text-royal">How it works</p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">From sign-up to study system in four steps</h2>
        </Reveal>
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
      </div>
    </section>
  );
}

/* ---------------- stats ---------------- */

const STATS = [
  { value: "48K+", label: "Active students" },
  { value: "1.2M", label: "AI answers generated" },
  { value: "310K", label: "Quizzes taken" },
  { value: "92%", label: "Report better grades" },
];

function Stats() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-20">
      <div className="grad-primary animate-grad relative overflow-hidden rounded-3xl px-6 py-12 sm:px-12">
        <div className="bg-grid absolute inset-0 opacity-20 [mask-image:radial-gradient(70%_100%_at_50%_50%,black,transparent)]" />
        <div className="relative grid grid-cols-2 gap-8 text-center lg:grid-cols-4">
          {STATS.map((s, i) => (
            <Reveal key={s.label} delay={i * 0.07}>
              <p className="font-display text-[38px] font-bold leading-none text-white sm:text-[46px]">{s.value}</p>
              <p className="mt-2 text-[13px] font-semibold text-indigo-100/85">{s.label}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- testimonials ---------------- */

const QUOTES = [
  { name: "Sara Malik", role: "Psychology · City College", color: "#DB2777", quote: "The quiz generator found gaps I didn't know I had. My cognitive psych grade went from a C+ to an A- in one semester." },
  { name: "James Okafor", role: "Physics · State University", color: "#0284C7", quote: "I upload lecture PDFs on Sunday night and get summaries, flashcards and a study plan before Monday. It's like having a tutor on call." },
  { name: "Mia Chen", role: "Biology · Pacific Institute", color: "#0891B2", quote: "Spaced-review flashcards plus the streak system kept me consistent through finals. The analytics showing my best study hours was a game changer." },
];

function Testimonials() {
  return (
    <section className="border-y border-line bg-surface/60 py-20">
      <div className="mx-auto max-w-6xl px-5">
        <Reveal className="max-w-2xl">
          <p className="text-[13px] font-bold uppercase tracking-[0.16em] text-royal">Student stories</p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">Grades improved. Stress reduced.</h2>
        </Reveal>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {QUOTES.map((q, i) => (
            <Reveal key={q.name} delay={i * 0.08}>
              <motion.figure whileHover={{ y: -4 }} className="card flex h-full flex-col p-6">
                <div className="flex gap-0.5 text-amber-400">{[...Array(5)].map((_, j) => <Star key={j} className="h-4 w-4 fill-current" />)}</div>
                <blockquote className="mt-4 flex-1 text-[14px] leading-relaxed text-ink2">“{q.quote}”</blockquote>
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

/* ---------------- FAQ ---------------- */

const FAQS = [
  { q: "Does the AI just give me answers to copy?", a: "No — by design. The Homework Helper explains concepts and walks through reasoning step by step, and every answer encourages you to reproduce the method yourself. It's built to teach, not to facilitate shortcuts." },
  { q: "What's included in the Free plan?", a: "20 AI requests per day, unlimited notes, basic quizzes, flashcards and the study planner. It's genuinely usable — not a crippled trial." },
  { q: "Can I upload PDFs and get summaries?", a: "Yes. Premium unlocks AI PDF summarization: executive summaries, key concepts, definitions, formulas, exam questions and ready-to-study flashcards from any lecture document." },
  { q: "Does it work on my phone?", a: "Fully responsive — bottom navigation on mobile, a command palette on desktop (Ctrl/⌘+K), and dark mode everywhere." },
  { q: "Is my data private?", a: "Your notes, chats and progress are scoped to your account with row-level security in the database. You can export or delete your data from Settings at any time." },
];

function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="faq" className="mx-auto max-w-3xl scroll-mt-24 px-5 py-20">
      <Reveal className="text-center">
        <p className="text-[13px] font-bold uppercase tracking-[0.16em] text-royal">FAQ</p>
        <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">Questions, answered</h2>
      </Reveal>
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
    </section>
  );
}

/* ---------------- pricing ---------------- */

function Pricing() {
  const navigate = useNavigate();
  const plans = [
    {
      name: "Free", price: "$0", period: "forever", featured: false,
      items: ["20 AI requests / day", "Unlimited notes & folders", "Basic quiz generator", "Flashcards with spaced review", "Basic study planner"],
    },
    {
      name: "Premium", price: "$6", period: "/month · student pricing", featured: true,
      items: ["200 AI requests / day", "Advanced quizzes & exam mode", "AI PDF summarization", "Advanced analytics & insights", "Unlimited flashcard decks", "Priority AI responses"],
    },
  ];
  return (
    <section id="pricing" className="border-y border-line bg-surface/60 py-20">
      <div className="mx-auto max-w-4xl scroll-mt-24 px-5">
        <Reveal className="text-center">
          <p className="text-[13px] font-bold uppercase tracking-[0.16em] text-royal">Pricing</p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">Cheaper than one textbook chapter</h2>
          <p className="mx-auto mt-3 max-w-xl text-[15px] text-ink2">Start free — upgrade when you want deeper AI power. Cancel anytime.</p>
        </Reveal>
        <div className="mt-10 grid gap-5 sm:grid-cols-2">
          {plans.map((p, i) => (
            <Reveal key={p.name} delay={i * 0.1}>
              <div className={cx("card relative h-full p-7", p.featured && "border-transparent shadow-[0_24px_60px_-24px_rgba(67,56,202,0.45)]")}>
                {p.featured && (
                  <>
                    <div className="grad-primary absolute inset-0 -z-10 rounded-[15px]" />
                    <div className="absolute inset-[1.5px] rounded-[13.5px] bg-surface" />
                    <span className="grad-primary absolute -top-3 right-6 rounded-full px-3 py-1 text-[11px] font-bold text-white shadow-md">MOST POPULAR</span>
                  </>
                )}
                <div className="relative">
                  <h3 className="font-display text-[17px] font-bold text-ink">{p.name}</h3>
                  <p className="mt-2 flex items-baseline gap-2">
                    <span className="font-display text-[42px] font-bold leading-none tracking-tight text-ink">{p.price}</span>
                    <span className="text-[12.5px] font-semibold text-ink3">{p.period}</span>
                  </p>
                  <ul className="mt-6 space-y-2.5">
                    {p.items.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-[13.5px] font-medium text-ink2">
                        <span className={cx("mt-0.5 rounded-full p-0.5", p.featured ? "bg-royalsoft text-royal" : "bg-linesoft text-ink3")}><Check className="h-3.5 w-3.5" /></span>
                        {item}
                      </li>
                    ))}
                  </ul>
                  <Button className="mt-7 w-full" variant={p.featured ? "primary" : "outline"} size="lg" onClick={() => navigate("/auth?mode=signup")}>
                    {p.featured ? "Start Premium free for 7 days" : "Create free account"}
                  </Button>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- final CTA + footer ---------------- */

function FinalCta() {
  const navigate = useNavigate();
  return (
    <section className="mx-auto max-w-6xl px-5 py-20">
      <Reveal>
        <div className="ambient relative overflow-hidden rounded-3xl border border-line bg-surface px-6 py-14 text-center sm:px-12">
          <div className="bg-grid absolute inset-0 opacity-50 [mask-image:radial-gradient(60%_80%_at_50%_50%,black,transparent)]" />
          <div className="relative">
            <h2 className="mx-auto max-w-2xl font-display text-3xl font-bold tracking-tight text-ink sm:text-[40px] sm:leading-[1.1]">
              Your next exam is coming.<br />Be ready <span className="text-royal">before it does.</span>
            </h2>
            <p className="mx-auto mt-4 max-w-md text-[15px] text-ink2">Join 48,000+ students studying with an AI that actually teaches.</p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Button size="lg" onClick={() => navigate("/auth?mode=signup")}>Get Started — it's free <ArrowRight className="h-4 w-4" /></Button>
            </div>
            <p className="mt-4 flex items-center justify-center gap-1.5 text-[12px] font-semibold text-ink3">
              <ShieldCheck className="h-4 w-4 text-emerald-500" /> No credit card required · Free plan forever
            </p>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-line bg-surface/60">
      <div className="mx-auto max-w-6xl px-5 py-12">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Logo size={32} />
            <p className="mt-3 max-w-xs text-[13px] leading-relaxed text-ink3">Your AI-powered university companion. Study smarter, learn faster, achieve more.</p>
          </div>
          {[
            { head: "Product", items: ["Features", "Pricing", "Quiz Generator", "Study Planner"] },
            { head: "Resources", items: ["Help center", "Study tips blog", "API docs", "Status"] },
            { head: "Company", items: ["About", "Privacy", "Terms", "Contact"] },
          ].map((col) => (
            <div key={col.head}>
              <p className="font-display text-[13px] font-bold text-ink">{col.head}</p>
              <ul className="mt-3 space-y-2">
                {col.items.map((it) => (
                  <li key={it}>
                    <button onClick={() => document.getElementById(col.head === "Product" ? (it === "Pricing" ? "pricing" : "features") : "faq")?.scrollIntoView({ behavior: "smooth" })}
                      className="text-[13px] font-medium text-ink3 transition-colors hover:text-royal">{it}</button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-line pt-6 sm:flex-row">
          <p className="text-[12px] font-medium text-ink3">© {new Date().getFullYear()} AI Student Hub. Built for students, by students.</p>
          <div className="flex items-center gap-2 text-[12px] font-semibold text-ink3">
            <BookOpen className="h-3.5 w-3.5" /> <ClipboardList className="h-3.5 w-3.5" /> <Layers className="h-3.5 w-3.5" />
          </div>
        </div>
      </div>
    </footer>
  );
}

export default function Landing() {
  return (
    <div className="min-h-screen bg-canvas">
      <Nav />
      <Hero />
      <Features />
      <HowItWorks />
      <Stats />
      <Testimonials />
      <Faq />
      <Pricing />
      <FinalCta />
      <Footer />
    </div>
  );
}
