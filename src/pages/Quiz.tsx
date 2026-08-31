import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Award, Check, CheckCircle2, ChevronRight, Clock, FileQuestion, ListChecks, Play, RotateCcw, Save, Sparkles, Trash2, X, XCircle } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Badge, Button, ConfirmModal, EmptyState, Field, Input, PageHead, ProgressBar, Ring, Segmented, Select } from "../components/ui";
import { generateQuiz, gradeShort } from "../lib/ai";
import { aiLimitFor, todayUsageCount, useMe, useStore, type Attempt, type QKind, type Question, type Quiz } from "../lib/store";
import { cx, fmtRelative } from "../lib/utils";

type Phase = "setup" | "generating" | "taking" | "results";

export default function QuizPage() {
  const me = useMe();
  const s = useStore();
  const [tab, setTab] = useState<"create" | "history">("create");
  const [phase, setPhase] = useState<Phase>("setup");
  const [form, setForm] = useState({ subject: "", topic: "", difficulty: "Intermediate", count: 5, type: "mixed" as QKind | "mixed" });
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [current, setCurrent] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [result, setResult] = useState<Attempt | null>(null);
  const [savedQuiz, setSavedQuiz] = useState<Quiz | null>(null);
  const [historyTab, setHistoryTab] = useState<"attempts" | "saved">("attempts");
  const [toDelete, setToDelete] = useState<{ kind: "quiz" | "attempt"; id: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const used = todayUsageCount(s, me?.id ?? "");
  const limit = aiLimitFor(s, me);

  const myAttempts = useMemo(() => s.attempts.filter((a) => a.userId === me?.id), [s.attempts, me]);
  const myQuizzes = useMemo(() => s.quizzes.filter((q) => q.userId === me?.id), [s.quizzes, me]);

  useEffect(() => {
    if (phase === "taking") {
      timerRef.current = setInterval(() => setSeconds((x) => x + 1), 1000);
      return () => { if (timerRef.current) clearInterval(timerRef.current); };
    }
  }, [phase]);

  const generate = async () => {
    setError(null);
    if (!form.topic.trim() && !form.subject) return setError("Enter a subject or topic to generate questions.");
    if (used >= limit) { s.trackUsage("quiz", 0, "limited"); return setError("Daily AI limit reached — upgrade for more."); }
    setPhase("generating");
    const qs = await generateQuiz({ subject: form.subject, topic: form.topic, difficulty: form.difficulty, count: form.count, type: form.type });
    setQuestions(qs);
    setAnswers({});
    setCurrent(0);
    setSeconds(0);
    s.trackUsage("quiz", qs.length * 120);
    setPhase("taking");
  };

  const startSaved = (quiz: Quiz) => {
    setForm({ subject: quiz.subject, topic: quiz.topic, difficulty: quiz.difficulty, count: quiz.questions.length, type: "mixed" });
    setQuestions(quiz.questions);
    setSavedQuiz(quiz);
    setAnswers({});
    setCurrent(0);
    setSeconds(0);
    setTab("create");
    setPhase("taking");
  };

  const submit = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    const graded = questions.map((q) => {
      const given = answers[q.id] ?? "";
      const correct = q.kind === "short" ? gradeShort(given, q) : given === q.answer;
      return { questionId: q.id, prompt: q.prompt, given: given || "(no answer)", correct, explanation: q.explanation };
    });
    const score = graded.filter((g) => g.correct).length;
    const percent = Math.round((score / questions.length) * 100);
    const attempt: Omit<Attempt, "id" | "userId" | "createdAt"> = {
      quizId: savedQuiz?.id ?? null,
      quizTitle: savedQuiz?.title ?? `${form.subject || "General"} — ${form.topic || form.type} quiz`,
      subject: form.subject || "General",
      score, total: questions.length, percent, durationSec: seconds, answers: graded,
    };
    s.addAttempt(attempt);
    setResult({ ...attempt, id: "local", userId: me?.id ?? "", createdAt: new Date().toISOString() });
    s.addSession(Math.max(3, Math.round(seconds / 60)), null);
    s.addNotif({ kind: "result", title: "Quiz finished", body: `${percent}% on ${attempt.quizTitle}.` });
    s.toast(percent >= 70 ? "success" : "info", percent >= 70 ? "Great score! 🎉" : "Keep practicing", `You scored ${percent}% (${score}/${questions.length}).`);
    setPhase("results");
  };

  const saveAsQuiz = () => {
    const q = s.addQuiz({ title: `${form.subject || "General"} — ${form.topic || "Custom"} (${form.difficulty})`, subject: form.subject || "General", topic: form.topic, difficulty: form.difficulty, questions });
    setSavedQuiz(q);
    s.toast("success", "Quiz saved", "Find it under History → Saved quizzes to retake anytime.");
  };

  const reset = () => { setPhase("setup"); setQuestions([]); setAnswers({}); setResult(null); setSavedQuiz(null); };

  return (
    <div>
      <PageHead title="Quiz Generator" sub="AI-built quizzes with instant grading and explanations."
        right={
          <Segmented options={[{ value: "create" as const, label: "Generate & Take" }, { value: "history" as const, label: `History (${myAttempts.length})` }]} value={tab}
            onChange={(t) => { setTab(t); if (t === "history") reset(); }} />
        } />

      {tab === "create" && phase === "setup" && (
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="card mx-auto max-w-2xl space-y-4 p-6">
          {error && <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-[13px] font-semibold text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">{error}</div>}
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Subject">
              <Select value={form.subject} onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}>
                <option value="">General</option>
                {s.courses.filter((c) => c.userId === me?.id).map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
              </Select>
            </Field>
            <Field label="Topic">
              <Input value={form.topic} onChange={(e) => setForm((f) => ({ ...f, topic: e.target.value }))} placeholder="e.g. Binary search trees" />
            </Field>
            <Field label="Difficulty">
              <Select value={form.difficulty} onChange={(e) => setForm((f) => ({ ...f, difficulty: e.target.value }))}>
                {["Beginner", "Intermediate", "Advanced"].map((d) => <option key={d}>{d}</option>)}
              </Select>
            </Field>
            <Field label="Question type">
              <Select value={form.type} onChange={(e) => setForm((f) => ({ ...f, type: e.target.value as QKind | "mixed" }))}>
                <option value="mixed">Mixed</option>
                <option value="mcq">Multiple choice</option>
                <option value="tf">True / False</option>
                <option value="short">Short answer</option>
              </Select>
            </Field>
          </div>
          <Field label={`Number of questions — ${form.count}`}>
            <input type="range" min={3} max={10} value={form.count} onChange={(e) => setForm((f) => ({ ...f, count: +e.target.value }))} className="w-full accent-[#4338CA]" aria-label="Number of questions" />
            <div className="flex justify-between text-[11px] font-bold text-ink3"><span>3</span><span>10</span></div>
          </Field>
          <Button size="lg" className="w-full" onClick={generate}><Sparkles className="h-4 w-4" /> Generate quiz</Button>
        </motion.div>
      )}

      {phase === "generating" && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card mx-auto flex max-w-2xl flex-col items-center px-6 py-16">
          <div className="relative">
            <motion.div animate={{ rotate: 360 }} transition={{ duration: 2.4, repeat: Infinity, ease: "linear" }}
              className="grad-primary flex h-16 w-16 items-center justify-center rounded-2xl text-white shadow-lg shadow-indigo-900/25">
              <FileQuestion className="h-7 w-7" />
            </motion.div>
          </div>
          <p className="mt-5 font-display text-[16px] font-bold text-ink">Generating your quiz…</p>
          <p className="mt-1 text-[13px] text-ink3">{form.count} questions · {form.difficulty} · {form.topic || form.subject}</p>
          <div className="mt-5 flex gap-2">
            {[0, 1, 2].map((i) => <motion.span key={i} animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2 }} className="h-2 w-2 rounded-full bg-royal" />)}
          </div>
        </motion.div>
      )}

      {phase === "taking" && questions.length > 0 && (
        <TakingView questions={questions} answers={answers} setAnswers={setAnswers} current={current} setCurrent={setCurrent}
          seconds={seconds} onSubmit={submit} onExit={reset} progressPct={((current + 1) / questions.length) * 100} />
      )}

      {phase === "results" && result && (
        <ResultsView result={result} questions={questions} onRetake={() => { setAnswers({}); setCurrent(0); setSeconds(0); setPhase("taking"); }} onNew={reset} onSave={savedQuiz ? undefined : saveAsQuiz} />
      )}

      {tab === "history" && (
        <div className="space-y-4">
          <Segmented options={[{ value: "attempts" as const, label: "Attempts" }, { value: "saved" as const, label: "Saved quizzes" }]} value={historyTab} onChange={setHistoryTab} />
          {historyTab === "attempts" && (
            <div className="card divide-y divide-linesoft">
              {myAttempts.length === 0 && <div className="p-4"><EmptyState icon={<ListChecks className="h-6 w-6" />} title="No attempts yet" body="Generated quizzes and their results will appear here." /></div>}
              {myAttempts.map((a) => (
                <div key={a.id} className="group flex items-center gap-4 px-5 py-4">
                  <span className={cx("flex h-11 w-11 shrink-0 items-center justify-center rounded-xl font-display text-[13px] font-bold", a.percent >= 80 ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300" : a.percent >= 60 ? "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300" : "bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300")}>
                    {a.percent}%
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13.5px] font-bold text-ink">{a.quizTitle}</p>
                    <p className="text-[11.5px] text-ink3">{a.score}/{a.total} correct · {Math.floor(a.durationSec / 60)}m {a.durationSec % 60}s · {fmtRelative(a.createdAt)}</p>
                  </div>
                  <button onClick={() => setToDelete({ kind: "attempt", id: a.id })} aria-label="Delete attempt" className="rounded-lg p-2 text-ink3 opacity-0 transition-all hover:text-rose-500 group-hover:opacity-100">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
          {historyTab === "saved" && (
            <div className="grid gap-3 sm:grid-cols-2">
              {myQuizzes.length === 0 && <div className="sm:col-span-2"><EmptyState icon={<Save className="h-6 w-6" />} title="No saved quizzes" body="Save a generated quiz after finishing it, then retake it here." /></div>}
              {myQuizzes.map((q) => (
                <motion.div key={q.id} whileHover={{ y: -3 }} className="card group p-5">
                  <div className="flex items-start justify-between">
                    <Badge tone="royal">{q.difficulty}</Badge>
                    <button onClick={() => setToDelete({ kind: "quiz", id: q.id })} aria-label="Delete quiz" className="rounded-lg p-1.5 text-ink3 opacity-0 transition-all hover:text-rose-500 group-hover:opacity-100"><Trash2 className="h-4 w-4" /></button>
                  </div>
                  <h3 className="mt-3 font-display text-[15px] font-bold text-ink">{q.title}</h3>
                  <p className="mt-1 text-[12px] text-ink3">{q.questions.length} questions · created {fmtRelative(q.createdAt)}</p>
                  <Button size="sm" className="mt-4 w-full" variant="secondary" onClick={() => startSaved(q)}><Play className="h-3.5 w-3.5" /> Retake quiz</Button>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      )}

      <ConfirmModal open={!!toDelete} onClose={() => setToDelete(null)} title={`Delete ${toDelete?.kind === "quiz" ? "quiz" : "attempt"}?`}
        body="This will be permanently removed from your history."
        onConfirm={() => { if (toDelete) { if (toDelete.kind === "quiz") s.deleteQuiz(toDelete.id); else s.deleteAttempt(toDelete.id); s.toast("info", "Deleted"); } }} />
    </div>
  );
}

/* ---------------- taking view ---------------- */

function TakingView({ questions, answers, setAnswers, current, setCurrent, seconds, onSubmit, onExit, progressPct }: {
  questions: Question[]; answers: Record<string, string>; setAnswers: (fn: (a: Record<string, string>) => Record<string, string>) => void;
  current: number; setCurrent: (n: number) => void; seconds: number; onSubmit: () => void; onExit: () => void; progressPct: number;
}) {
  const q = questions[current];
  const answered = Object.keys(answers).filter((k) => answers[k]?.trim()).length;
  const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
  const ss = String(seconds % 60).padStart(2, "0");

  return (
    <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="card mx-auto max-w-2xl overflow-hidden">
      <div className="flex items-center justify-between border-b border-line px-5 py-3">
        <span className="text-[13px] font-bold text-ink2">Question {current + 1} <span className="text-ink3">of {questions.length}</span></span>
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1.5 rounded-lg bg-linesoft px-2.5 py-1 font-mono text-[12px] font-bold text-ink2"><Clock className="h-3.5 w-3.5" /> {mm}:{ss}</span>
          <button onClick={onExit} aria-label="Exit quiz" className="rounded-lg p-1.5 text-ink3 hover:bg-linesoft hover:text-rose-500"><X className="h-4 w-4" /></button>
        </div>
      </div>
      <ProgressBar value={progressPct} className="h-1.5 rounded-none" />
      <div className="p-6">
        <AnimatePresence mode="wait">
          <motion.div key={q.id} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -18 }} transition={{ duration: 0.22 }}>
            <Badge tone={q.kind === "mcq" ? "royal" : q.kind === "tf" ? "sky" : "violet"}>{q.kind === "mcq" ? "Multiple choice" : q.kind === "tf" ? "True / False" : "Short answer"}</Badge>
            <h2 className="mt-3 font-display text-[18px] font-bold leading-snug text-ink">{q.prompt}</h2>
            {q.kind !== "short" ? (
              <div className="mt-5 space-y-2.5">
                {q.options.map((opt, i) => {
                  const selected = answers[q.id] === opt;
                  return (
                    <motion.button key={opt} whileTap={{ scale: 0.985 }}
                      onClick={() => setAnswers((a) => ({ ...a, [q.id]: opt }))}
                      className={cx("flex w-full items-center gap-3 rounded-xl border-2 px-4 py-3 text-left text-[14px] font-semibold transition-all",
                        selected ? "border-royal bg-royalsoft text-royal" : "border-line bg-surface text-ink2 hover:border-royal/40 hover:bg-raised")}>
                      <span className={cx("flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono text-[12px] font-bold", selected ? "grad-primary text-white" : "bg-linesoft text-ink3")}>
                        {String.fromCharCode(65 + i)}
                      </span>
                      {opt}
                    </motion.button>
                  );
                })}
              </div>
            ) : (
              <textarea value={answers[q.id] ?? ""} onChange={(e) => setAnswers((a) => ({ ...a, [q.id]: e.target.value }))} rows={4}
                placeholder="Write your answer — include the key terms…"
                className="mt-5 w-full rounded-xl border-2 border-line bg-surface p-3.5 text-[14px] text-ink placeholder:text-ink3 focus:border-royal focus:outline-none" />
            )}
          </motion.div>
        </AnimatePresence>

        <div className="mt-7 flex items-center justify-between border-t border-linesoft pt-4">
          <Button variant="outline" size="sm" onClick={() => setCurrent(Math.max(0, current - 1))} disabled={current === 0}><ArrowLeft className="h-3.5 w-3.5" /> Previous</Button>
          <span className="text-[12px] font-bold text-ink3">{answered}/{questions.length} answered</span>
          {current < questions.length - 1 ? (
            <Button size="sm" onClick={() => setCurrent(current + 1)}>Next <ArrowRight className="h-3.5 w-3.5" /></Button>
          ) : (
            <Button size="sm" variant="violet" onClick={onSubmit}><Check className="h-3.5 w-3.5" /> Submit quiz</Button>
          )}
        </div>
      </div>
    </motion.div>
  );
}

/* ---------------- results view ---------------- */

function ResultsView({ result, questions, onRetake, onNew, onSave }: { result: Attempt; questions: Question[]; onRetake: () => void; onNew: () => void; onSave?: () => void }) {
  const weak = useMemo(() => {
    const wrong = result.answers.filter((a) => !a.correct);
    if (!wrong.length) return null;
    return `${wrong.length} question${wrong.length > 1 ? "s" : ""} missed — review the explanations below and retest in 24h.`;
  }, [result]);

  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mx-auto max-w-2xl space-y-4">
      <div className="card flex flex-col items-center gap-5 p-7 sm:flex-row sm:justify-between">
        <div className="flex items-center gap-5">
          <Ring value={result.percent} size={96} label="score" />
          <div>
            <h2 className="font-display text-[20px] font-bold text-ink">{result.percent >= 80 ? "Excellent work!" : result.percent >= 60 ? "Solid effort" : "Room to grow"}</h2>
            <p className="mt-1 text-[13px] text-ink3">{result.score} of {result.total} correct · {Math.floor(result.durationSec / 60)}m {result.durationSec % 60}s</p>
            <div className="mt-2 flex gap-2">
              <Badge tone="green"><CheckCircle2 className="h-3 w-3" /> {result.score} correct</Badge>
              <Badge tone="red"><XCircle className="h-3 w-3" /> {result.total - result.score} wrong</Badge>
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-2">
          {onSave && <Button size="sm" variant="secondary" onClick={onSave}><Save className="h-3.5 w-3.5" /> Save quiz</Button>}
          <Button size="sm" onClick={onRetake}><RotateCcw className="h-3.5 w-3.5" /> Retake</Button>
          <Button size="sm" variant="ghost" onClick={onNew}>New quiz <ChevronRight className="h-3.5 w-3.5" /></Button>
        </div>
      </div>

      {weak && (
        <div className="flex items-start gap-3 rounded-[14px] border border-amber-200 bg-amber-50 px-4 py-3.5 dark:border-amber-500/25 dark:bg-amber-500/10">
          <Award className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <p className="text-[13px] font-semibold leading-relaxed text-amber-800 dark:text-amber-200">{weak}</p>
        </div>
      )}

      <div className="card divide-y divide-linesoft">
        <div className="px-5 py-3.5"><h3 className="font-display text-[14px] font-bold text-ink">Answer review</h3></div>
        {result.answers.map((a, i) => (
          <div key={a.questionId} className="px-5 py-4">
            <div className="flex items-start gap-3">
              <span className={cx("mt-0.5 rounded-lg p-1.5", a.correct ? "bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400" : "bg-rose-100 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400")}>
                {a.correct ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[13.5px] font-bold text-ink">{i + 1}. {a.prompt}</p>
                <p className={cx("mt-1 text-[12.5px] font-semibold", a.correct ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400")}>
                  Your answer: {a.given}
                </p>
                {!a.correct && (
                  <p className="mt-0.5 text-[12.5px] font-semibold text-emerald-600 dark:text-emerald-400">
                    Correct: {questions.find((q) => q.id === a.questionId)?.answer || "see explanation"}
                  </p>
                )}
                <p className="mt-1.5 rounded-lg bg-linesoft px-3 py-2 text-[12.5px] leading-relaxed text-ink2"><span className="font-bold">Why:</span> {a.explanation}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
