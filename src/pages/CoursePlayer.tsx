import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft, ArrowRight, Award, BookOpen, Check, CheckCircle2, ChevronDown, Circle, Clock, Download, FileText,
  ListChecks, Lock, Maximize2, MessageSquare, Pause, Play, RotateCcw, Send, SkipBack, SkipForward, Sparkles, Star, StickyNote, Trophy, Volume2, VolumeX, Zap,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { streamChat } from "../lib/ai";
import { myUserId, progressFor, useAcademy } from "../lib/academy";
import { catById, finalQuiz, flatLessons, instructorById, lessonCount, lessonQuiz, moduleQuiz, type CQ, type Lesson } from "../lib/catalog";
import { useStore } from "../lib/store";
import { cx, fmtRelative, uid } from "../lib/utils";
import { Badge, Button } from "../components/ui";
import { Markdown } from "../components/markdown";
import { CourseThumb, useVisibleCatalog } from "./Academy";

/* ---------------- quiz modal ---------------- */

function QuizModal({ title, questions, onClose, onFinish }: { title: string; questions: CQ[]; onClose: () => void; onFinish: (answers: { q: CQ; given: string }[]) => void }) {
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const q = questions[idx];
  const answered = answers[q.id] !== undefined;
  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-[#0a0d1e]/60 px-4 backdrop-blur-[2px]">
      <motion.div initial={{ opacity: 0, scale: 0.96, y: 12 }} animate={{ opacity: 1, scale: 1, y: 0 }} className="card w-full max-w-lg overflow-hidden">
        <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
          <p className="font-display text-[14.5px] font-bold text-ink">{title}</p>
          <span className="font-mono text-[11.5px] font-bold text-ink3">{idx + 1}/{questions.length}</span>
        </div>
        <div className="h-1 bg-linesoft"><div className="h-full grad-primary transition-all" style={{ width: `${((idx + 1) / questions.length) * 100}%` }} /></div>
        <div className="p-5">
          <p className="text-[14px] font-semibold leading-snug text-ink">{q.prompt}</p>
          <div className="mt-4 space-y-2">
            {q.options.map((opt) => {
              const chosen = answers[q.id] === opt;
              const isCorrect = answered && opt === q.answer;
              const isWrongPick = answered && chosen && opt !== q.answer;
              return (
                <button key={opt} onClick={() => !answered && setAnswers((a) => ({ ...a, [q.id]: opt }))}
                  className={cx("flex w-full items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-left text-[13px] font-medium transition-all",
                    isCorrect ? "border-emerald-400 bg-emerald-50 text-emerald-800 dark:border-emerald-500/50 dark:bg-emerald-500/10 dark:text-emerald-300"
                      : isWrongPick ? "border-rose-400 bg-rose-50 text-rose-800 dark:border-rose-500/50 dark:bg-rose-500/10 dark:text-rose-300"
                      : chosen ? "border-royal bg-royalsoft text-ink"
                      : "border-line bg-surface text-ink2 hover:border-royal/40 hover:bg-raised")}>
                  {isCorrect ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> : isWrongPick ? <span className="mt-0.5 h-4 w-4 shrink-0 rounded-full border-2 border-rose-400" /> : <Circle className="mt-0.5 h-4 w-4 shrink-0" />}
                  {opt}
                </button>
              );
            })}
          </div>
          {answered && (
            <motion.p initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mt-3 rounded-xl bg-linesoft px-3.5 py-2.5 text-[12.5px] leading-relaxed text-ink2">
              <span className="font-bold text-royal">Why: </span>{q.explanation}
            </motion.p>
          )}
        </div>
        <div className="flex items-center justify-between border-t border-line px-5 py-3.5">
          <Button size="sm" variant="ghost" disabled={idx === 0} onClick={() => setIdx((i) => i - 1)}><ArrowLeft className="h-3.5 w-3.5" /> Back</Button>
          {idx < questions.length - 1 ? (
            <Button size="sm" disabled={!answered} onClick={() => setIdx((i) => i + 1)}>Next <ArrowRight className="h-3.5 w-3.5" /></Button>
          ) : (
            <Button size="sm" disabled={!answered} onClick={() => onFinish(questions.map((qq) => ({ q: qq, given: answers[qq.id] ?? "" })))}><Trophy className="h-3.5 w-3.5" /> Finish</Button>
          )}
        </div>
      </motion.div>
    </div>
  );
}

/* ---------------- certificate reveal ---------------- */

function CertReveal({ certId, onClose }: { certId: string; onClose: () => void }) {
  const cert = useAcademy((s) => s.certificates.find((c) => c.id === certId));
  if (!cert) return null;
  return (
    <div className="fixed inset-0 z-[95] flex items-center justify-center bg-[#0a0d1e]/70 px-4 backdrop-blur-[3px]">
      <motion.div initial={{ opacity: 0, scale: 0.85, rotate: -2 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ type: "spring", damping: 18, stiffness: 220 }}
        className="w-full max-w-md overflow-hidden rounded-2xl bg-white text-slate-900 shadow-2xl">
        <div className="grad-primary px-6 py-4 text-center">
          <Trophy className="mx-auto h-7 w-7 text-white" />
          <p className="mt-1 font-display text-[17px] font-bold text-white">Certificate earned!</p>
        </div>
        <div className="p-6 text-center">
          <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-slate-500">Certificate of Completion</p>
          <p className="mt-3 font-display text-[22px] font-bold">{cert.studentName}</p>
          <p className="mt-1 text-[13px] text-slate-600">has successfully completed</p>
          <p className="mt-1 font-display text-[16px] font-bold text-indigo-700">{cert.courseTitle}</p>
          <p className="mt-2 font-mono text-[11px] font-bold tracking-wider text-slate-500">{cert.certNo} · Score {cert.score}%</p>
          <div className="mt-5 flex gap-2">
            <Link to={`/certificate/${cert.id}`} className="flex-1"><Button className="w-full" onClick={onClose}>View & verify</Button></Link>
            <Button variant="outline" onClick={onClose}>Close</Button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

/* ---------------- the player ---------------- */

export default function CoursePlayer() {
  const { courseId } = useParams<{ courseId: string }>();
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const courses = useVisibleCatalog();
  const course = courses.find((c) => c.id === courseId);
  const academy = useAcademy();
  const s = useStore();
  const meId = myUserId();

  const lessons = useMemo(() => (course ? flatLessons(course) : []), [course]);
  const lessonParam = params.get("lesson");
  const currentIdx = Math.max(0, lessons.findIndex((l) => l.lesson.id === lessonParam));
  const current = lessons[currentIdx];
  const prog = course ? progressFor(course.id, courses) : { enrollment: null, done: 0, total: 0, pct: 0, seconds: 0 };

  /* player state */
  const [playing, setPlaying] = useState(false);
  const [pct, setPct] = useState(0);
  const [slide, setSlide] = useState(0);
  const [muted, setMuted] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [captions, setCaptions] = useState(true);
  const [tab, setTab] = useState<"overview" | "resources" | "notes" | "ai">("overview");
  const [note, setNote] = useState("");
  const [quiz, setQuiz] = useState<{ title: string; questions: CQ[]; kind: "lesson" | "module" | "final"; id: string } | null>(null);
  const [certId, setCertId] = useState<string | null>(null);
  const [xpPop, setXpPop] = useState(false);
  const [curriculumOpen, setCurriculumOpen] = useState(true);
  const boxRef = useRef<HTMLDivElement>(null);

  /* AI chat state */
  const [chat, setChat] = useState<{ role: "user" | "ai"; text: string }[]>([]);
  const [aiInput, setAiInput] = useState("");
  const [aiBusy, setAiBusy] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const durationSec = current ? current.lesson.minutes * 60 : 0;

  /* init on lesson change */
  useEffect(() => {
    if (!current) return;
    const existing = academy.progress.find((p) => p.userId === meId && p.courseId === course!.id && p.lessonId === current.lesson.id);
    setPct(existing?.pct ?? 0);
    setSlide(0);
    setPlaying(false);
    setNote(academy.lessonNotes[current.lesson.id] ?? "");
    // register last-accessed
    academy.setLastLesson(course!.id, current.lesson.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current?.lesson.id, courseId]);

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [chat.length, aiBusy]);

  /* tick engine — simulates video playback */
  useEffect(() => {
    if (!playing || !current) return;
    const iv = setInterval(() => {
      setPct((p) => {
        const next = Math.min(100, p + (speed * 100) / Math.max(30, durationSec / 4));
        return next;
      });
    }, 250);
    return () => clearInterval(iv);
  }, [playing, speed, current?.lesson.id, durationSec]); // eslint-disable-line react-hooks/exhaustive-deps

  /* slide follows pct */
  useEffect(() => {
    if (!current) return;
    const n = current.lesson.points.length;
    setSlide(Math.min(n - 1, Math.floor((pct / 100) * n)));
  }, [pct, current?.lesson.id]); // eslint-disable-line react-hooks/exhaustive-deps

  /* persist progress + auto-complete */
  useEffect(() => {
    if (!current || !course) return;
    if (pct <= 0) return;
    academy.recordProgress(course.id, current.lesson.id, pct, Math.round((pct / 100) * durationSec));
    if (pct >= 98) {
      const fresh = academy.completeLesson(course.id, current.lesson.id, course.title);
      if (fresh) {
        setPlaying(false);
        setXpPop(true);
        setTimeout(() => setXpPop(false), 1700);
        s.toast("success", "Lesson completed · +10 XP", current.lesson.title);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [Math.round(pct)]);

  const askAi = useCallback((text: string) => {
    if (!text.trim() || aiBusy || !current || !course) return;
    const ins = instructorById(course.instructorId).name;
    setChat((c) => [...c, { role: "user", text }]);
    setAiInput("");
    setAiBusy(true);
    const ctx = `Course: ${course.title} (${course.code}). Module: ${current.module.title}. Lesson: ${current.lesson.title}. Lesson key points:\n${current.lesson.points.map((p, i) => `${i + 1}. ${p}`).join("\n")}\nInstructor: ${ins}.`;
    const stream = streamChat(
      { mode: "Explain Topic", subject: course.title, style: "Teacher-style", difficulty: course.level, topic: `${text}\n\nContext — ${ctx}`, history: chat.slice(-4).map((m) => `${m.role}: ${m.text.slice(0, 160)}`).join("\n") },
      (full) => setChat((c) => {
        const last = c[c.length - 1];
        if (last && last.role === "ai") return [...c.slice(0, -1), { role: "ai", text: full }];
        return [...c, { role: "ai", text: full }];
      })
    );
    stream.done.then((finalText) => {
      setChat((c) => {
        const last = c[c.length - 1];
        const merged = finalText || (last?.role === "ai" ? last.text : "");
        if (last && last.role === "ai") return [...c.slice(0, -1), { role: "ai", text: merged }];
        return [...c, { role: "ai", text: merged }];
      });
      setAiBusy(false);
      s.trackUsage("chat", Math.round((finalText?.length ?? 200) / 4));
    });
  }, [aiBusy, current, course, chat, s]);

  if (!course || !current) {
    return (
      <div className="card flex flex-col items-center px-6 py-20 text-center">
        <BookOpen className="h-9 w-9 text-ink3" />
        <h1 className="mt-3 font-display text-xl font-bold text-ink">Course not found</h1>
        <Link to="/app/courses" className="mt-4"><Button variant="outline"><ArrowLeft className="h-4 w-4" /> Back to Academy</Button></Link>
      </div>
    );
  }

  const cat = catById(course.category);
  const ins = instructorById(course.instructorId);
  const enrolled = !!prog.enrollment;
  const total = lessonCount(course);
  const isDone = (l: Lesson) => academy.progress.some((p) => p.userId === meId && p.lessonId === l.id && p.completedAt);
  const finalUnlocked = prog.pct >= 80;
  const hasCert = academy.certificates.some((c) => c.userId === meId && c.courseId === course.id);
  const slideText = current.lesson.points[slide] ?? "";

  const goLesson = (id: string) => setParams({ lesson: id });
  const nextLesson = lessons[currentIdx + 1];
  const prevLesson = lessons[currentIdx - 1];

  const finishQuiz = (kind: "lesson" | "module" | "final", quizId: string, answers: { q: CQ; given: string }[]) => {
    const attempt = academy.saveQuizAttempt(course.id, quizId, kind, answers);
    setQuiz(null);
    const passed = attempt.percent >= 70;
    if (kind === "final") {
      if (passed && !hasCert) {
        const cert = academy.issueCertificate(course, attempt.percent);
        if (cert) setCertId(cert.id);
        s.addNotif({ kind: "result", title: "Certificate earned", body: `You completed ${course.title} with ${attempt.percent}%.` });
      } else if (passed) {
        s.toast("success", `Final assessment passed — ${attempt.percent}%`, "Your certificate was already issued.");
      } else {
        s.toast("error", `Score: ${attempt.percent}% — need 70%+`, "Review the lessons and try again.");
      }
    } else {
      s.toast(passed ? "success" : "info", `Quiz ${passed ? "passed" : "finished"} — ${attempt.percent}%`, `${attempt.score}/${attempt.total} correct${passed ? " · +XP earned" : ""}`);
    }
  };

  const makeFlashcards = () => {
    const cards = current.lesson.points.slice(0, 4).map((p, i) => ({
      courseId: null, deck: course.title, status: "new" as const, favorite: false, due: new Date().toISOString().slice(0, 10),
      front: i === 0 ? `Key idea of "${current.lesson.title}"?` : `${current.lesson.title} — point ${i + 1}?`,
      back: p,
    }));
    s.addCards(cards);
    s.toast("success", "Flashcards created", `${cards.length} cards added to deck “${course.title}”.`);
    setTab("ai");
  };

  const downloadTranscript = () => {
    const md = `# ${course.title} — ${current.lesson.title}\n\nModule: ${current.module.title} · ${current.lesson.minutes} min\n\n## Key points\n${current.lesson.points.map((p, i) => `${i + 1}. ${p}`).join("\n")}\n\n_Transcript generated by AI Student Hub Academy_`;
    const blob = new Blob([md], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `${course.code}-${current.lesson.title.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}.md`;
    a.click(); URL.revokeObjectURL(url);
    s.toast("success", "Transcript downloaded");
  };

  const fullscreen = () => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => undefined);
    else boxRef.current?.requestFullscreen().catch(() => s.toast("info", "Fullscreen unavailable in this browser"));
  };

  return (
    <div className="space-y-4 pb-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link to={`/app/courses/${course.id}`} className="inline-flex items-center gap-1.5 text-[13px] font-bold text-ink3 transition-colors hover:text-ink">
          <ArrowLeft className="h-4 w-4" /> {course.title}
        </Link>
        <div className="flex items-center gap-2 text-[12px] font-bold text-ink2">
          <span className="rounded-lg bg-linesoft px-2.5 py-1 font-mono">{prog.done}/{total} lessons</span>
          <span className="rounded-lg grad-primary px-2.5 py-1 font-mono text-white">{prog.pct}%</span>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-[290px_1fr_270px]">
        {/* curriculum */}
        <div className="card order-2 h-fit overflow-hidden xl:order-1">
          <button onClick={() => setCurriculumOpen((o) => !o)} className="flex w-full items-center justify-between px-4 py-3.5">
            <span className="font-display text-[14px] font-bold text-ink">Curriculum</span>
            <ChevronDown className={cx("h-4 w-4 text-ink3 transition-transform", !curriculumOpen && "-rotate-90")} />
          </button>
          <AnimatePresence initial={false}>
            {curriculumOpen && (
              <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="overflow-hidden">
                <div className="max-h-[520px] overflow-y-auto border-t border-linesoft pb-2">
                  {course.modules.map((m, mi) => (
                    <div key={m.id}>
                      <p className="sticky top-0 bg-raised px-4 py-2 text-[11px] font-bold uppercase tracking-wide text-ink3">
                        Module {mi + 1} · {m.title}
                      </p>
                      {m.lessons.map((l) => {
                        const active = l.id === current.lesson.id;
                        const done = isDone(l);
                        return (
                          <button key={l.id} onClick={() => goLesson(l.id)}
                            className={cx("flex w-full items-center gap-2.5 px-4 py-2 text-left transition-colors", active ? "bg-royalsoft" : "hover:bg-linesoft")}>
                            {done ? <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" /> : active ? <Play className="h-4 w-4 shrink-0 text-royal" /> : <Circle className="h-4 w-4 shrink-0 text-ink3" />}
                            <span className={cx("min-w-0 flex-1 truncate text-[12.5px] font-semibold", active ? "text-royal" : done ? "text-ink3" : "text-ink2")}>{l.title}</span>
                            <span className="font-mono text-[10.5px] font-semibold text-ink3">{l.minutes}m</span>
                          </button>
                        );
                      })}
                      <button onClick={() => enrolled && setQuiz({ title: `Module ${mi + 1} quiz`, questions: moduleQuiz(course, m), kind: "module", id: m.id })}
                        className={cx("flex w-full items-center gap-2.5 px-4 py-2 text-left", enrolled ? "text-vio hover:bg-linesoft" : "cursor-not-allowed text-ink3")}>
                        <ListChecks className="h-4 w-4 shrink-0" />
                        <span className="flex-1 text-[12.5px] font-bold">Module quiz</span>
                        {!enrolled && <Lock className="h-3.5 w-3.5" />}
                      </button>
                    </div>
                  ))}
                  <button onClick={() => enrolled && finalUnlocked && setQuiz({ title: "Final assessment", questions: finalQuiz(course), kind: "final", id: "final" })}
                    className={cx("flex w-full items-center gap-2.5 border-t border-linesoft px-4 py-3 text-left", enrolled && finalUnlocked ? "text-emerald-600 hover:bg-linesoft" : "cursor-not-allowed text-ink3")}>
                    <Award className="h-4 w-4 shrink-0" />
                    <span className="flex-1 text-[12.5px] font-bold">{finalUnlocked ? "Final assessment" : `Final unlocks at 80% (${prog.pct}%)`}</span>
                    {(!enrolled || !finalUnlocked) && <Lock className="h-3.5 w-3.5" />}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* player + tabs */}
        <div className="order-1 min-w-0 space-y-4 xl:order-2">
          <div ref={boxRef} className="relative overflow-hidden rounded-2xl bg-slate-950 shadow-xl">
            <div className="relative flex aspect-video flex-col justify-between p-5 sm:p-7" style={{ background: `linear-gradient(135deg, ${cat.c1}E6, ${cat.c2}E6), radial-gradient(circle at 80% 20%, rgba(255,255,255,0.15), transparent)` }}>
              <div className="bg-grid absolute inset-0 opacity-10" />
              <div className="relative flex items-center justify-between">
                <span className="rounded-lg bg-black/30 px-2.5 py-1 font-mono text-[10.5px] font-bold tracking-wider text-white/90">{course.code} · LESSON {currentIdx + 1}/{total}</span>
                {captions && <span className="rounded bg-black/40 px-1.5 py-0.5 text-[10px] font-bold text-white/80">CC</span>}
              </div>
              <div className="relative">
                <AnimatePresence mode="wait">
                  <motion.p key={slide} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.3 }}
                    className="max-w-2xl font-display text-[17px] font-bold leading-snug text-white sm:text-[22px]">
                    {slideText || current.lesson.title}
                  </motion.p>
                </AnimatePresence>
                <div className="mt-3 flex gap-1.5">
                  {current.lesson.points.map((_, i) => (
                    <span key={i} className={cx("h-1 rounded-full transition-all", i === slide ? "w-6 bg-white" : "w-2.5 bg-white/35")} />
                  ))}
                </div>
              </div>
              <AnimatePresence>
                {xpPop && (
                  <motion.span initial={{ opacity: 0, y: 14, scale: 0.7 }} animate={{ opacity: 1, y: -22, scale: 1.08 }} exit={{ opacity: 0, y: -44 }}
                    transition={{ duration: 0.7, ease: "easeOut" }}
                    className="pointer-events-none absolute right-4 top-6 z-30 inline-flex items-center gap-1.5 rounded-full bg-amber-400 px-3.5 py-1.5 font-display text-[13px] font-bold text-slate-900 shadow-[0_10px_30px_-8px_rgba(251,191,36,0.8)]">
                    <Zap className="h-3.5 w-3.5" /> +10 XP
                  </motion.span>
                )}
              </AnimatePresence>
              {!playing && pct < 100 && (
                <button onClick={() => setPlaying(true)} aria-label="Play lesson"
                  className="absolute inset-0 flex items-center justify-center bg-black/25 transition-colors hover:bg-black/15">
                  <motion.span initial={{ scale: 0.8 }} animate={{ scale: 1 }} className="flex h-16 w-16 items-center justify-center rounded-full bg-white/95 shadow-2xl transition-transform hover:scale-105">
                    <Play className="ml-1 h-7 w-7 text-slate-900" />
                  </motion.span>
                </button>
              )}
              {pct >= 100 && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/45">
                  <CheckCircle2 className="h-10 w-10 text-emerald-400" />
                  <p className="font-display text-[16px] font-bold text-white">Lesson complete — nice work!</p>
                  {nextLesson && <Button size="sm" onClick={() => goLesson(nextLesson.lesson.id)}>Next lesson <ArrowRight className="h-3.5 w-3.5" /></Button>}
                </div>
              )}
            </div>
            {/* control bar */}
            <div className="bg-slate-900 px-3.5 py-2.5">
              <input type="range" min={0} max={100} step={0.5} value={pct} aria-label="Seek"
                onChange={(e) => { setPct(Number(e.target.value)); setPlaying(false); }}
                className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-slate-700 accent-indigo-400" />
              <div className="mt-2 flex items-center gap-1.5 text-slate-200">
                <button onClick={() => prevLesson && goLesson(prevLesson.lesson.id)} disabled={!prevLesson} aria-label="Previous lesson" className="rounded-lg p-1.5 transition-colors hover:bg-slate-800 disabled:opacity-30"><SkipBack className="h-4 w-4" /></button>
                <button onClick={() => setPlaying((p) => !p)} aria-label={playing ? "Pause" : "Play"} className="rounded-lg bg-indigo-500 p-2 text-white transition-colors hover:bg-indigo-400">
                  {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                </button>
                <button onClick={() => { setPct(0); setSlide(0); }} aria-label="Restart" className="rounded-lg p-1.5 transition-colors hover:bg-slate-800"><RotateCcw className="h-4 w-4" /></button>
                <button onClick={() => nextLesson && goLesson(nextLesson.lesson.id)} disabled={!nextLesson} aria-label="Next lesson" className="rounded-lg p-1.5 transition-colors hover:bg-slate-800 disabled:opacity-30"><SkipForward className="h-4 w-4" /></button>
                <button onClick={() => setMuted((m) => !m)} aria-label={muted ? "Unmute" : "Mute"} className="rounded-lg p-1.5 transition-colors hover:bg-slate-800">
                  {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                </button>
                <span className="ml-1 font-mono text-[11px] font-semibold text-slate-400">
                  {Math.floor((pct / 100) * current.lesson.minutes)}:00 / {current.lesson.minutes}:00
                </span>
                <div className="ml-auto flex items-center gap-1.5">
                  <button onClick={() => setCaptions((c) => !c)} aria-label="Toggle captions"
                    className={cx("rounded-lg px-2 py-1 text-[10.5px] font-bold transition-colors", captions ? "bg-indigo-500 text-white" : "text-slate-400 hover:bg-slate-800")}>CC</button>
                  <select value={speed} onChange={(e) => setSpeed(Number(e.target.value))} aria-label="Playback speed"
                    className="rounded-lg bg-slate-800 px-1.5 py-1 text-[11px] font-bold text-slate-200 focus:outline-none">
                    {[0.75, 1, 1.25, 1.5, 2].map((v) => <option key={v} value={v}>{v}x</option>)}
                  </select>
                  <button onClick={fullscreen} aria-label="Fullscreen" className="rounded-lg p-1.5 transition-colors hover:bg-slate-800"><Maximize2 className="h-4 w-4" /></button>
                </div>
              </div>
            </div>
          </div>

          {/* lesson header */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h1 className="font-display text-[18px] font-bold text-ink">{current.lesson.title}</h1>
              <p className="text-[12.5px] font-medium text-ink3">{current.module.title} · {current.lesson.minutes} min · taught by {ins.name}</p>
            </div>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={downloadTranscript}><Download className="h-3.5 w-3.5" /> Transcript</Button>
              {!isDone(current.lesson) ? (
                <Button size="sm" onClick={() => { setPct(100); }}>
                  <Check className="h-3.5 w-3.5" /> Mark completed
                </Button>
              ) : (
                <Badge tone="green"><CheckCircle2 className="h-3 w-3" /> Completed</Badge>
              )}
            </div>
          </div>

          {/* tabs */}
          <div className="card overflow-hidden">
            <div className="flex gap-1 overflow-x-auto border-b border-line px-3 pt-2.5">
              {([["overview", "Overview", BookOpen], ["resources", "Resources", FileText], ["notes", "My notes", StickyNote], ["ai", "AI Assistant", Sparkles]] as const).map(([id, label, Icon]) => (
                <button key={id} onClick={() => setTab(id)}
                  className={cx("flex shrink-0 items-center gap-1.5 rounded-t-lg border-b-2 px-3 py-2.5 text-[12.5px] font-bold transition-colors", tab === id ? "border-royal text-royal" : "border-transparent text-ink3 hover:text-ink")}>
                  <Icon className="h-3.5 w-3.5" /> {label}
                </button>
              ))}
            </div>
            <div className="p-4.5">
              {tab === "overview" && (
                <div className="space-y-3">
                  <p className="text-[13.5px] leading-relaxed text-ink2">{current.module.title} — in this lesson you'll learn:</p>
                  <ul className="space-y-2">
                    {current.lesson.points.map((p, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-[13.5px] leading-snug text-ink2">
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md grad-primary font-mono text-[10px] font-bold text-white">{i + 1}</span> {p}
                      </li>
                    ))}
                  </ul>
                  <div className="flex flex-wrap gap-2 border-t border-linesoft pt-3">
                    <Button size="sm" variant="secondary" onClick={() => enrolled && setQuiz({ title: `Lesson check — ${current.lesson.title}`, questions: lessonQuiz(course, current.lesson), kind: "lesson", id: current.lesson.id })}>
                      <ListChecks className="h-3.5 w-3.5" /> Mini quiz (3 questions)
                    </Button>
                    <Button size="sm" variant="outline" onClick={makeFlashcards}><Sparkles className="h-3.5 w-3.5 text-vio" /> Make flashcards</Button>
                  </div>
                </div>
              )}
              {tab === "resources" && (
                <div className="space-y-2">
                  {[
                    { name: `${current.lesson.title} — transcript`, size: "MD · generated", fn: downloadTranscript },
                    { name: `${current.module.title} — module cheat-sheet`, size: "MD · key points", fn: () => { const m = current.module; const md = `# ${course.title} — ${m.title}\n\n${m.lessons.map((l, i) => `## ${i + 1}. ${l.title}\n${l.points.map((p) => `- ${p}`).join("\n")}`).join("\n\n")}`; const blob = new Blob([md], { type: "text/markdown" }); const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = `${course.code}-module-cheatsheet.md`; a.click(); URL.revokeObjectURL(url); s.toast("success", "Cheat-sheet downloaded"); } },
                    { name: `${course.code} syllabus`, size: "MD · full course", fn: () => { const md = `# ${course.title} (${course.code})\n\nInstructor: ${ins.name}\n\n${course.modules.map((m, i) => `## Module ${i + 1}: ${m.title}\n${m.lessons.map((l) => `- ${l.title} (${l.minutes}m)`).join("\n")}`).join("\n\n")}`; const blob = new Blob([md], { type: "text/markdown" }); const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = `${course.code}-syllabus.md`; a.click(); URL.revokeObjectURL(url); s.toast("success", "Syllabus downloaded"); } },
                  ].map((r) => (
                    <button key={r.name} onClick={r.fn} className="flex w-full items-center gap-3 rounded-xl border border-line p-3 text-left transition-colors hover:border-royal/40 hover:bg-raised">
                      <span className="rounded-lg bg-royalsoft p-2 text-royal"><FileText className="h-4 w-4" /></span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13px] font-bold text-ink">{r.name}</span>
                        <span className="text-[11px] font-semibold text-ink3">{r.size}</span>
                      </span>
                      <Download className="h-4 w-4 text-ink3" />
                    </button>
                  ))}
                </div>
              )}
              {tab === "notes" && (
                <div>
                  <textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder={`Your private notes for “${current.lesson.title}”…`}
                    className="min-h-[140px] w-full rounded-xl border border-line bg-surface p-3.5 text-[13.5px] leading-relaxed text-ink placeholder:text-ink3 focus:border-royal focus:outline-none focus:ring-2 focus:ring-royal/20" />
                  <div className="mt-2 flex justify-end">
                    <Button size="sm" onClick={() => { academy.setLessonNote(current.lesson.id, note); s.toast("success", "Notes saved"); }}>Save notes</Button>
                  </div>
                </div>
              )}
              {tab === "ai" && (
                <div>
                  <div className="flex flex-wrap gap-1.5">
                    {["Explain this lesson", "Summarize this chapter", "Give me examples", "Explain like I'm a beginner", "What should I revise?"].map((chip) => (
                      <button key={chip} onClick={() => askAi(chip)} disabled={aiBusy}
                        className="rounded-full border border-line bg-surface px-3 py-1.5 text-[11.5px] font-bold text-ink2 transition-colors hover:border-royal/40 hover:text-royal disabled:opacity-50">
                        {chip}
                      </button>
                    ))}
                  </div>
                  <div className="mt-3 max-h-[340px] space-y-3 overflow-y-auto pr-1">
                    {chat.length === 0 && !aiBusy && (
                      <div className="rounded-xl border border-dashed border-line px-4 py-8 text-center">
                        <Sparkles className="mx-auto h-6 w-6 text-vio" />
                        <p className="mt-2 text-[13px] font-bold text-ink">Ask AI about this lesson</p>
                        <p className="mt-0.5 text-[12px] text-ink3">The assistant knows the context: {course.title} → {current.lesson.title}.</p>
                      </div>
                    )}
                    {chat.map((m, i) => (
                      <div key={i} className={cx("flex", m.role === "user" ? "justify-end" : "justify-start")}>
                        <div className={cx("max-w-[85%] rounded-2xl px-3.5 py-2.5", m.role === "user" ? "grad-primary rounded-tr-sm text-white" : "rounded-tl-sm bg-linesoft text-ink2")}>
                          {m.role === "ai" ? <Markdown content={m.text} /> : <p className="text-[13px] leading-relaxed">{m.text}</p>}
                        </div>
                      </div>
                    ))}
                    {aiBusy && (
                      <div className="flex justify-start"><span className="flex gap-1 rounded-2xl rounded-tl-sm bg-linesoft px-4 py-3">
                        {[0, 1, 2].map((i) => <motion.span key={i} animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1, delay: i * 0.15 }} className="h-1.5 w-1.5 rounded-full bg-royal" />)}
                      </span></div>
                    )}
                    <div ref={chatEndRef} />
                  </div>
                  <div className="mt-3 flex gap-2">
                    <input value={aiInput} onChange={(e) => setAiInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && askAi(aiInput)}
                      placeholder={`Ask about “${current.lesson.title}”…`}
                      className="h-10 flex-1 rounded-xl border border-line bg-surface px-3.5 text-[13px] text-ink placeholder:text-ink3 focus:border-royal focus:outline-none focus:ring-2 focus:ring-royal/20" />
                    <Button onClick={() => askAi(aiInput)} disabled={!aiInput.trim() || aiBusy} aria-label="Send"><Send className="h-4 w-4" /></Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* right rail */}
        <div className="order-3 space-y-3.5">
          <div className="card p-4">
            <p className="text-[11.5px] font-bold uppercase tracking-wide text-ink3">Course progress</p>
            <div className="mt-2.5 flex items-center gap-3">
              <div className="relative h-16 w-16">
                <svg viewBox="0 0 36 36" className="h-16 w-16 -rotate-90">
                  <circle cx="18" cy="18" r="15.5" fill="none" strokeWidth="3.5" className="stroke-linesoft" />
                  <motion.circle cx="18" cy="18" r="15.5" fill="none" strokeWidth="3.5" strokeLinecap="round" className="stroke-royal"
                    strokeDasharray={2 * Math.PI * 15.5} initial={{ strokeDashoffset: 2 * Math.PI * 15.5 }}
                    animate={{ strokeDashoffset: 2 * Math.PI * 15.5 * (1 - prog.pct / 100) }} transition={{ duration: 0.6 }} />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center font-display text-[13px] font-bold text-ink">{prog.pct}%</span>
              </div>
              <div className="text-[12px] font-semibold text-ink2">
                <p>{prog.done} of {total} lessons</p>
                <p className="text-ink3">{Math.round(prog.seconds / 60)} min watched</p>
                <p className="text-ink3">Last: {current.lesson.title.slice(0, 22)}…</p>
              </div>
            </div>
          </div>
          <div className="card p-4">
            <p className="text-[11.5px] font-bold uppercase tracking-wide text-ink3">Certificate</p>
            {hasCert ? (
              <Link to={`/certificate/${academy.certificates.find((c) => c.userId === meId && c.courseId === course.id)?.id}`} className="mt-2 block">
                <span className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-[12.5px] font-bold text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
                  <Award className="h-4 w-4" /> View certificate
                </span>
              </Link>
            ) : (
              <>
                <p className="mt-1.5 text-[12px] leading-snug text-ink3">Finish 80% of lessons, then pass the final assessment at 70%+.</p>
                <div className="mt-2 space-y-1.5 text-[11.5px] font-semibold">
                  <p className={cx("flex items-center gap-1.5", prog.pct >= 80 ? "text-emerald-600" : "text-ink3")}>{prog.pct >= 80 ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Clock className="h-3.5 w-3.5" />} Lessons ≥ 80% ({prog.pct}%)</p>
                  <p className={cx("flex items-center gap-1.5", academy.quizAttempts.some((a) => a.userId === meId && a.courseId === course.id && a.kind === "final" && a.percent >= 70) ? "text-emerald-600" : "text-ink3")}>
                    {academy.quizAttempts.some((a) => a.userId === meId && a.courseId === course.id && a.kind === "final" && a.percent >= 70) ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Clock className="h-3.5 w-3.5" />} Final assessment ≥ 70%
                  </p>
                </div>
              </>
            )}
          </div>
          <div className="card p-4">
            <p className="text-[11.5px] font-bold uppercase tracking-wide text-ink3">Up next</p>
            {nextLesson ? (
              <button onClick={() => goLesson(nextLesson.lesson.id)} className="mt-2 flex w-full items-center gap-2.5 rounded-xl border border-line p-2.5 text-left transition-colors hover:border-royal/40 hover:bg-raised">
                <span className="rounded-lg bg-royalsoft p-1.5 text-royal"><Play className="h-3.5 w-3.5" /></span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[12.5px] font-bold text-ink">{nextLesson.lesson.title}</span>
                  <span className="text-[10.5px] font-semibold text-ink3">{nextLesson.module.title} · {nextLesson.lesson.minutes}m</span>
                </span>
              </button>
            ) : (
              <p className="mt-1.5 text-[12px] text-ink3">You're at the last lesson. Finish the final assessment to earn your certificate!</p>
            )}
          </div>
        </div>
      </div>

      <AnimatePresence>{quiz && <QuizModal title={quiz.title} questions={quiz.questions} onClose={() => setQuiz(null)} onFinish={(a) => finishQuiz(quiz.kind, quiz.id, a)} />}</AnimatePresence>
      <AnimatePresence>{certId && <CertReveal certId={certId} onClose={() => setCertId(null)} />}</AnimatePresence>
      <span className="hidden"><Star className="h-3 w-3" /><MessageSquare className="h-3 w-3" /><Trophy className="h-3 w-3" /><motion.span animate={{ opacity: 1 }} className="hidden">{uid().slice(0, 0)}</motion.span></span>
    </div>
  );
}
