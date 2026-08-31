import { motion } from "framer-motion";
import { FileText, GraduationCap, History, ImagePlus, Info, Search, Send, Sparkles, Trash2, X } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { Markdown } from "../components/markdown";
import { PageHead } from "../components/ui";
import { Button, ConfirmModal, EmptyState, Field, Input, Select, Textarea } from "../components/ui";
import { solveHomework } from "../lib/ai";
import { aiLimitFor, todayUsageCount, useMe, useStore } from "../lib/store";
import { cx, fmtRelative, formatBytes } from "../lib/utils";

const ACCEPTED = [".pdf", ".png", ".jpg", ".jpeg", ".txt"];

export default function Homework() {
  const me = useMe();
  const s = useStore();
  const [question, setQuestion] = useState("");
  const [subject, setSubject] = useState("");
  const [difficulty, setDifficulty] = useState("Intermediate");
  const [file, setFile] = useState<{ name: string; size: number } | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [answer, setAnswer] = useState<string | null>(null);
  const [tab, setTab] = useState<"ask" | "history">("ask");
  const [search, setSearch] = useState("");
  const [toDelete, setToDelete] = useState<string | null>(null);
  const [viewing, setViewing] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const used = todayUsageCount(s, me?.id ?? "");
  const limit = aiLimitFor(s, me);

  const history = useMemo(
    () => s.homework.filter((h) => h.userId === me?.id && (h.question + h.subject).toLowerCase().includes(search.toLowerCase())),
    [s.homework, me, search]
  );
  const viewed = history.find((h) => h.id === viewing);

  const onFile = (f: File | undefined) => {
    setFileError(null);
    if (!f) return;
    const ext = "." + (f.name.split(".").pop() ?? "").toLowerCase();
    if (!ACCEPTED.includes(ext)) return setFileError("Unsupported file type. Use PDF, PNG, JPG or TXT.");
    if (f.size > 10 * 1024 * 1024) return setFileError("File is larger than the 10 MB limit.");
    setFile({ name: f.name, size: f.size });
  };

  const ask = async () => {
    const q = question.trim();
    if (q.length < 8) return s.toast("error", "Add a bit more detail", "Describe the question in at least a sentence so the AI can help properly.");
    if (used >= limit) {
      s.trackUsage("homework", 0, "limited");
      return s.toast("error", "Daily AI limit reached", "Upgrade to Premium for a higher limit.");
    }
    setLoading(true);
    setAnswer(null);
    try {
      const result = await solveHomework({ subject, difficulty, question: q, attachment: file?.name ?? null });
      setAnswer(result);
      s.addHomework({ subject: subject || "General", question: q, answer: result });
      s.trackUsage("homework", Math.round(result.length / 4));
      s.addSession(5, null);
      s.toast("success", "Explanation ready", "Saved to your homework history.");
    } catch {
      s.toast("error", "Something went wrong", "The AI couldn't process that. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <PageHead title="Homework Helper" sub="Step-by-step reasoning that teaches the concept — not just the answer."
        right={
          <div className="flex rounded-xl border border-line bg-raised p-1">
            {(["ask", "history"] as const).map((t) => (
              <button key={t} onClick={() => setTab(t)} className={cx("flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-[13px] font-bold transition-colors", tab === t ? "grad-primary text-white" : "text-ink2 hover:text-ink")}>
                {t === "ask" ? <Sparkles className="h-3.5 w-3.5" /> : <History className="h-3.5 w-3.5" />}
                {t === "ask" ? "Ask" : `History (${s.homework.filter((h) => h.userId === me?.id).length})`}
              </button>
            ))}
          </div>
        } />

      {tab === "ask" && (
        <div className="grid gap-4 lg:grid-cols-[420px_1fr]">
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="card h-fit space-y-4 p-5">
            <Field label="Your question">
              <Textarea rows={5} value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="e.g. How do I find the inverse of a 3×3 matrix using row reduction?" />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Subject">
                <Select value={subject} onChange={(e) => setSubject(e.target.value)}>
                  <option value="">General</option>
                  {s.courses.filter((c) => c.userId === me?.id).map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
                </Select>
              </Field>
              <Field label="Difficulty">
                <Select value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
                  {["Beginner", "Intermediate", "Advanced"].map((d) => <option key={d}>{d}</option>)}
                </Select>
              </Field>
            </div>

            <div>
              <p className="mb-1.5 text-[13px] font-semibold text-ink2">Attachment (optional)</p>
              <input ref={fileRef} type="file" accept={ACCEPTED.join(",")} className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
              {file ? (
                <div className="flex items-center gap-3 rounded-xl border border-line bg-raised px-3 py-2.5">
                  <span className="rounded-lg bg-royalsoft p-2 text-royal"><FileText className="h-4 w-4" /></span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-bold text-ink">{file.name}</p>
                    <p className="text-[11px] text-ink3">{formatBytes(file.size)}</p>
                  </div>
                  <button onClick={() => setFile(null)} aria-label="Remove attachment" className="rounded p-1 text-ink3 hover:text-rose-500"><X className="h-4 w-4" /></button>
                </div>
              ) : (
                <button onClick={() => fileRef.current?.click()}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-line px-3 py-5 text-[13px] font-semibold text-ink3 transition-colors hover:border-royal/50 hover:text-royal">
                  <ImagePlus className="h-4 w-4" /> Upload image or PDF (max 10 MB)
                </button>
              )}
              {fileError && <p className="mt-1.5 text-xs font-semibold text-rose-600">{fileError}</p>}
            </div>

            <Button size="lg" className="w-full" onClick={ask} loading={loading}><Send className="h-4 w-4" /> Explain this problem</Button>

            <div className="flex items-start gap-2.5 rounded-xl bg-amber-50 px-3.5 py-3 dark:bg-amber-500/10">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
              <p className="text-[12px] font-medium leading-relaxed text-amber-800 dark:text-amber-200">
                Use this explanation to learn the concept rather than simply submitting the answer. Understanding beats copying — every time.
              </p>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }} className="card min-h-[420px] p-5 sm:p-6">
            {loading ? (
              <div className="flex h-full flex-col items-center justify-center py-16">
                <div className="relative">
                  <div className="grad-primary flex h-16 w-16 items-center justify-center rounded-2xl text-white shadow-lg shadow-indigo-900/25">
                    <GraduationCap className="h-7 w-7" />
                  </div>
                  <span className="absolute -right-2 -top-2 h-4 w-4 animate-ping rounded-full bg-vio/60" />
                </div>
                <p className="mt-5 font-display text-[15px] font-bold text-ink">Working through the problem…</p>
                <div className="mt-4 w-full max-w-sm space-y-2">
                  {["Reading the question", "Identifying the concepts", "Building the step-by-step", "Checking the reasoning"].map((step, i) => (
                    <motion.div key={step} initial={{ opacity: 0.25 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.5, repeat: Infinity, repeatType: "reverse", duration: 0.5 }}
                      className="flex items-center gap-2 text-[12.5px] font-semibold text-ink3">
                      <span className="h-1.5 w-1.5 rounded-full bg-royal" /> {step}
                    </motion.div>
                  ))}
                </div>
              </div>
            ) : answer ? (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                <Markdown content={answer} />
                <div className="mt-4 flex gap-2 border-t border-line pt-4">
                  <Button variant="outline" size="sm" onClick={() => { setAnswer(null); setQuestion(""); setFile(null); }}>Ask another</Button>
                </div>
              </motion.div>
            ) : (
              <EmptyState icon={<GraduationCap className="h-6 w-6" />} title="Stuck on a problem?"
                body="Paste the question, optionally attach a photo or PDF, and get a full walkthrough — concepts, reasoning, final answer and why it works." />
            )}
          </motion.div>
        </div>
      )}

      {tab === "history" && (
        <div className="card p-5">
          <div className="relative mb-4 max-w-sm">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink3" />
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search previous questions…" className="pl-9" />
          </div>
          {history.length === 0 ? (
            <EmptyState icon={<History className="h-6 w-6" />} title="No homework history yet" body="Questions you ask will appear here so you can revisit the explanations before exams." />
          ) : (
            <div className="divide-y divide-linesoft">
              {history.map((h) => (
                <div key={h.id} className="group py-3">
                  <div className="flex items-center gap-3">
                    <button className="min-w-0 flex-1 text-left" onClick={() => setViewing(viewing === h.id ? null : h.id)}>
                      <p className="truncate text-[13.5px] font-bold text-ink group-hover:text-royal">{h.question}</p>
                      <p className="mt-0.5 text-[11.5px] text-ink3">{h.subject} · {fmtRelative(h.createdAt)}</p>
                    </button>
                    <Button size="sm" variant="ghost" onClick={() => setViewing(viewing === h.id ? null : h.id)}>{viewing === h.id ? "Hide" : "View"}</Button>
                    <button onClick={() => setToDelete(h.id)} aria-label="Delete entry" className="rounded-lg p-2 text-ink3 opacity-0 transition-all hover:bg-rose-50 hover:text-rose-500 group-hover:opacity-100 dark:hover:bg-rose-500/10">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  {viewing === h.id && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="overflow-hidden">
                      <div className="mt-2 rounded-xl border border-line bg-raised p-4"><Markdown content={h.answer} /></div>
                    </motion.div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <ConfirmModal open={!!toDelete} onClose={() => setToDelete(null)} title="Delete this entry?" body="The question and its explanation will be removed from your history."
        onConfirm={() => { if (toDelete) { s.deleteHomework(toDelete); s.toast("info", "Entry deleted"); } }} />
    </div>
  );
}
