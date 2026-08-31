import { AnimatePresence, motion } from "framer-motion";
import { Brain, Check, Eye, Heart, Layers, PencilLine, Plus, RotateCcw, Shuffle, Sparkles, Trash2, X, Zap } from "lucide-react";
import { useMemo, useState } from "react";
import { Badge, Button, ConfirmModal, EmptyState, Field, Input, Modal, Select, Textarea } from "../components/ui";
import { generateFlashcards } from "../lib/ai";
import { aiLimitFor, todayUsageCount, useMe, useStore, type Flashcard } from "../lib/store";
import { addDaysKey, cx, todayKey } from "../lib/utils";

type StudyMode = "normal" | "quick" | "exam";

export default function FlashcardsPage() {
  const me = useMe();
  const s = useStore();
  const [deck, setDeck] = useState("all");
  const [view, setView] = useState<"manage" | "study">("manage");
  const [mode, setMode] = useState<StudyMode>("normal");
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [examScore, setExamScore] = useState<{ known: number; total: number } | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const [editing, setEditing] = useState<Flashcard | null>(null);
  const [toDelete, setToDelete] = useState<Flashcard | null>(null);
  const used = todayUsageCount(s, me?.id ?? "");
  const limit = aiLimitFor(s, me);

  const myCards = useMemo(() => s.cards.filter((c) => c.userId === me?.id), [s.cards, me]);
  const decks = useMemo(() => [...new Set(myCards.map((c) => c.deck))], [myCards]);

  const deckCards = useMemo(() => {
    let list = myCards;
    if (deck === "favorites") list = list.filter((c) => c.favorite);
    else if (deck === "due") list = list.filter((c) => c.due <= todayKey());
    else if (deck !== "all") list = list.filter((c) => c.deck === deck);
    return list;
  }, [myCards, deck]);

  const studyQueue = useMemo(() => {
    let list = deckCards;
    if (mode === "quick") list = list.filter((c) => c.due <= todayKey() || c.status === "unknown" || c.status === "review");
    if (mode === "exam") list = [...list].sort(() => Math.random() - 0.5).slice(0, Math.min(10, list.length));
    return list;
  }, [deckCards, mode]);

  const current = studyQueue[Math.min(idx, studyQueue.length - 1)];
  const dueCount = myCards.filter((c) => c.due <= todayKey()).length;
  const counts = {
    known: myCards.filter((c) => c.status === "known").length,
    review: myCards.filter((c) => c.status === "review").length,
    unknown: myCards.filter((c) => c.status === "unknown").length,
  };

  const startStudy = (m: StudyMode) => {
    setMode(m); setIdx(0); setFlipped(false); setExamScore(null); setView("study");
  };

  const grade = (status: "known" | "review" | "unknown") => {
    if (!current) return;
    if (mode === "exam") {
      if (status === "known") setExamScore((e) => ({ known: (e?.known ?? 0) + 1, total: (e?.total ?? 0) + 1 }));
      else setExamScore((e) => ({ known: e?.known ?? 0, total: (e?.total ?? 0) + 1 }));
    } else {
      const due = status === "known" ? addDaysKey(todayKey(), 3) : status === "review" ? addDaysKey(todayKey(), 1) : todayKey();
      s.updateCard(current.id, { status, due });
    }
    advance();
  };

  const advance = () => {
    setFlipped(false);
    setTimeout(() => setIdx((i) => i + 1), 180);
  };

  const finish = () => { setView("manage"); setIdx(0); setExamScore(null); };

  return (
    <div className="flex gap-4">
      {/* deck rail */}
      <aside className="card h-fit w-[190px] shrink-0 p-2.5 max-md:hidden">
        {[
          { key: "all", label: "All cards", count: myCards.length },
          { key: "due", label: "Due today", count: dueCount },
          { key: "favorites", label: "Favorites", count: myCards.filter((c) => c.favorite).length },
          ...decks.map((d) => ({ key: d, label: d, count: myCards.filter((c) => c.deck === d).length })),
        ].map((d) => (
          <button key={d.key} onClick={() => { setDeck(d.key); setView("manage"); }}
            className={cx("flex w-full items-center justify-between rounded-[10px] px-3 py-2 text-[13px] font-bold transition-colors", deck === d.key ? "bg-royalsoft text-royal" : "text-ink2 hover:bg-linesoft hover:text-ink")}>
            <span className="flex items-center gap-2 truncate"><Layers className="h-3.5 w-3.5 shrink-0" /> <span className="truncate">{d.label}</span></span>
            <span className="text-[11px] text-ink3">{d.count}</span>
          </button>
        ))}
        <div className="mt-3 space-y-2 border-t border-line pt-3">
          <Button size="sm" className="w-full" onClick={() => setCreateOpen(true)}><Plus className="h-3.5 w-3.5" /> New card</Button>
          <Button size="sm" variant="violet" className="w-full" onClick={() => setAiOpen(true)}><Sparkles className="h-3.5 w-3.5" /> AI generate</Button>
        </div>
        <div className="mt-3 border-t border-line pt-3">
          <p className="px-1 text-[10.5px] font-bold uppercase tracking-wider text-ink3">Mastery</p>
          <div className="mt-2 space-y-1.5 px-1">
            <MeterRow label="Known" value={counts.known} total={myCards.length} cls="bg-emerald-500" />
            <MeterRow label="Review" value={counts.review} total={myCards.length} cls="bg-amber-500" />
            <MeterRow label="Learning" value={counts.unknown} total={myCards.length} cls="bg-rose-500" />
          </div>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        {view === "manage" && (
          <>
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <div>
                <h2 className="font-display text-[18px] font-bold text-ink">{deck === "all" ? "All cards" : deck === "due" ? "Due today" : deck}</h2>
                <p className="text-[12.5px] text-ink3">{deckCards.length} cards · {dueCount} due for review</p>
              </div>
              <div className="ml-auto flex gap-2">
                <Button variant="outline" size="sm" className="md:hidden" onClick={() => setAiOpen(true)}><Sparkles className="h-3.5 w-3.5" /></Button>
                <Button variant="outline" size="sm" className="md:hidden" onClick={() => setCreateOpen(true)}><Plus className="h-3.5 w-3.5" /></Button>
                <Button size="sm" onClick={() => startStudy("normal")} disabled={deckCards.length === 0}><Brain className="h-3.5 w-3.5" /> Study</Button>
                <Button size="sm" variant="secondary" onClick={() => startStudy("quick")} disabled={deckCards.filter((c) => c.due <= todayKey() || c.status !== "known").length === 0}><Zap className="h-3.5 w-3.5" /> Quick review</Button>
                <Button size="sm" variant="violet" onClick={() => startStudy("exam")} disabled={deckCards.length < 3}><Shuffle className="h-3.5 w-3.5" /> Exam mode</Button>
              </div>
            </div>
            {deckCards.length === 0 ? (
              <EmptyState icon={<Layers className="h-6 w-6" />} title="No flashcards here"
                body="Create cards manually or let the AI generate a deck from any topic."
                action={<Button variant="violet" onClick={() => setAiOpen(true)}><Sparkles className="h-4 w-4" /> Generate with AI</Button>} />
            ) : (
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {deckCards.map((c, i) => (
                  <motion.div key={c.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i * 0.03, 0.2) }}
                    className="card group p-4 transition-shadow hover:shadow-lg">
                    <div className="flex items-center justify-between">
                      <Badge tone={c.status === "known" ? "green" : c.status === "review" ? "amber" : c.status === "unknown" ? "red" : "gray"}>
                        {c.status === "new" ? "new" : c.status}
                      </Badge>
                      <div className="flex items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100">
                        <button onClick={() => s.updateCard(c.id, { favorite: !c.favorite })} aria-label="Toggle favorite" className={cx("rounded p-1.5", c.favorite ? "text-amber-500" : "text-ink3 hover:text-amber-500")}>
                          <Heart className={cx("h-3.5 w-3.5", c.favorite && "fill-current")} />
                        </button>
                        <button onClick={() => setEditing(c)} aria-label="Edit card" className="rounded p-1.5 text-ink3 hover:text-royal"><PencilLine className="h-3.5 w-3.5" /></button>
                        <button onClick={() => setToDelete(c)} aria-label="Delete card" className="rounded p-1.5 text-ink3 hover:text-rose-500"><Trash2 className="h-3.5 w-3.5" /></button>
                      </div>
                    </div>
                    <p className="mt-3 text-[13.5px] font-bold leading-snug text-ink">{c.front}</p>
                    <p className="mt-1.5 line-clamp-2 text-[12.5px] leading-relaxed text-ink3">{c.back}</p>
                    <p className="mt-3 border-t border-linesoft pt-2 text-[10.5px] font-semibold text-ink3">{c.deck} · due {c.due <= todayKey() ? "today" : c.due.slice(5)}</p>
                  </motion.div>
                ))}
              </div>
            )}
          </>
        )}

        {view === "study" && (
          <div className="mx-auto max-w-xl">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="font-display text-[18px] font-bold capitalize text-ink">{mode === "quick" ? "Quick review" : mode === "exam" ? "Exam mode" : "Study session"}</h2>
                <p className="text-[12.5px] text-ink3">{mode === "exam" ? "Shuffled cards — no status changes" : "Grade yourself honestly — spacing does the rest"}</p>
              </div>
              <Button variant="ghost" size="sm" onClick={finish}><X className="h-4 w-4" /> End</Button>
            </div>

            {!current || idx >= studyQueue.length ? (
              <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="card flex flex-col items-center px-6 py-14 text-center">
                <span className="rounded-2xl bg-emerald-100 p-4 text-emerald-600 dark:bg-emerald-500/15"><Check className="h-7 w-7" /></span>
                <h3 className="mt-4 font-display text-[20px] font-bold text-ink">Session complete!</h3>
                {mode === "exam" && examScore && (
                  <p className="mt-2 text-[14px] font-semibold text-ink2">You knew <span className="text-emerald-600 dark:text-emerald-400">{examScore.known}</span> of {examScore.total} cards ({Math.round((examScore.known / Math.max(1, examScore.total)) * 100)}%).</p>
                )}
                {mode !== "exam" && <p className="mt-2 text-[13.5px] text-ink3">Cards you missed will resurface sooner thanks to spaced scheduling.</p>}
                <div className="mt-5 flex gap-2">
                  <Button variant="outline" onClick={() => startStudy(mode)}><RotateCcw className="h-4 w-4" /> Again</Button>
                  <Button onClick={finish}>Done</Button>
                </div>
              </motion.div>
            ) : (
              <>
                <div className="mb-3 flex items-center gap-2">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-linesoft">
                    <motion.div className="grad-primary h-full" animate={{ width: `${(idx / studyQueue.length) * 100}%` }} transition={{ duration: 0.3 }} />
                  </div>
                  <span className="font-mono text-[11.5px] font-bold text-ink3">{idx + 1}/{studyQueue.length}</span>
                </div>
                <div className="persp h-[300px] cursor-pointer select-none" onClick={() => setFlipped((f) => !f)} role="button" tabIndex={0}
                  onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setFlipped((f) => !f); } }} aria-label={flipped ? "Show question" : "Show answer"}>
                  <div className={cx("flip-inner", flipped && "flipped")}>
                    <div className="flip-face card flex flex-col items-center justify-center gap-3 p-8 text-center">
                      <span className="rounded-full bg-royalsoft px-3 py-1 text-[10.5px] font-bold uppercase tracking-wider text-royal">Question</span>
                      <p className="font-display text-[19px] font-bold leading-snug text-ink">{current.front}</p>
                      <span className="mt-2 flex items-center gap-1.5 text-[11.5px] font-semibold text-ink3"><RotateCcw className="h-3 w-3" /> Click to flip</span>
                    </div>
                    <div className="flip-back grad-primary flex flex-col items-center justify-center gap-3 rounded-[14px] p-8 text-center shadow-lg">
                      <span className="rounded-full bg-white/15 px-3 py-1 text-[10.5px] font-bold uppercase tracking-wider text-white">Answer</span>
                      <p className="text-[16.5px] font-semibold leading-relaxed text-white">{current.back}</p>
                    </div>
                  </div>
                </div>
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-5 grid grid-cols-3 gap-2.5">
                  <button onClick={() => grade("unknown")} className="card group py-3.5 text-center transition-all hover:-translate-y-0.5 hover:border-rose-300">
                    <X className="mx-auto h-5 w-5 text-rose-500" />
                    <span className="mt-1 block text-[12.5px] font-bold text-ink">Didn't know</span>
                    <span className="text-[10.5px] text-ink3">again today</span>
                  </button>
                  <button onClick={() => grade("review")} className="card group py-3.5 text-center transition-all hover:-translate-y-0.5 hover:border-amber-300">
                    <Eye className="mx-auto h-5 w-5 text-amber-500" />
                    <span className="mt-1 block text-[12.5px] font-bold text-ink">Needs review</span>
                    <span className="text-[10.5px] text-ink3">tomorrow</span>
                  </button>
                  <button onClick={() => grade("known")} className="card group py-3.5 text-center transition-all hover:-translate-y-0.5 hover:border-emerald-300">
                    <Check className="mx-auto h-5 w-5 text-emerald-500" />
                    <span className="mt-1 block text-[12.5px] font-bold text-ink">Knew it</span>
                    <span className="text-[10.5px] text-ink3">in 3 days</span>
                  </button>
                </motion.div>
              </>
            )}
          </div>
        )}
      </div>

      <CreateCardModal open={createOpen} onClose={() => setCreateOpen(false)} editing={editing} defaultDeck={deck === "all" || deck === "due" || deck === "favorites" ? (decks[0] ?? "General") : deck} onDone={() => setEditing(null)} />
      <AiGenModal open={aiOpen} onClose={() => setAiOpen(false)} usedLeft={limit - used} />
      <ConfirmModal open={!!toDelete} onClose={() => setToDelete(null)} title="Delete flashcard?" body={`“${toDelete?.front}” will be removed.`}
        onConfirm={() => { if (toDelete) { s.deleteCard(toDelete.id); s.toast("info", "Card deleted"); } }} />
    </div>
  );
}

function MeterRow({ label, value, total, cls }: { label: string; value: number; total: number; cls: string }) {
  return (
    <div>
      <div className="flex justify-between text-[10.5px] font-bold text-ink3"><span>{label}</span><span>{value}</span></div>
      <div className="mt-0.5 h-1.5 overflow-hidden rounded-full bg-linesoft">
        <div className={cx("h-full rounded-full", cls)} style={{ width: `${total ? (value / total) * 100 : 0}%` }} />
      </div>
    </div>
  );
}

function CreateCardModal({ open, onClose, editing, defaultDeck, onDone }: { open: boolean; onClose: () => void; editing: Flashcard | null; defaultDeck: string; onDone: () => void }) {
  const me = useMe();
  const s = useStore();
  const [front, setFront] = useState("");
  const [back, setBack] = useState("");
  const [deckName, setDeckName] = useState(defaultDeck);
  const [courseId, setCourseId] = useState("");

  const save = () => {
    if (front.trim().length < 2 || back.trim().length < 2) return s.toast("error", "Both sides required", "Add a question and an answer.");
    if (editing) {
      s.updateCard(editing.id, { front: front.trim(), back: back.trim(), deck: deckName.trim() || "General", courseId: courseId || null });
      s.toast("success", "Card updated");
    } else {
      s.addCards([{ courseId: courseId || null, deck: deckName.trim() || "General", front: front.trim(), back: back.trim(), status: "new", favorite: false, due: todayKey() }]);
      s.toast("success", "Card created");
    }
    setFront(""); setBack(""); onDone(); onClose();
  };

  return (
    <Modal open={open || !!editing} onClose={() => { onClose(); onDone(); }} title={editing ? "Edit flashcard" : "New flashcard"}>
      <div className="space-y-4">
        <Field label="Front (question)"><Textarea rows={2} autoFocus value={editing ? editing.front : front} onChange={(e) => setFront(e.target.value)} placeholder="What is the time complexity of binary search?" /></Field>
        <Field label="Back (answer)"><Textarea rows={3} value={editing ? editing.back : back} onChange={(e) => setBack(e.target.value)} placeholder="O(log n) — the search space halves each step." /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Deck"><Input value={editing ? editing.deck : deckName} onChange={(e) => setDeckName(e.target.value)} placeholder="e.g. Data Structures" /></Field>
          <Field label="Course">
            <Select value={courseId} onChange={(e) => setCourseId(e.target.value)}>
              <option value="">None</option>
              {s.courses.filter((c) => c.userId === me?.id).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </Select>
          </Field>
        </div>
        <div className="flex justify-end gap-2"><Button variant="outline" onClick={() => { onClose(); onDone(); }}>Cancel</Button><Button onClick={save}>{editing ? "Save" : "Create card"}</Button></div>
      </div>
    </Modal>
  );
}

function AiGenModal({ open, onClose, usedLeft }: { open: boolean; onClose: () => void; usedLeft: number }) {
  const me = useMe();
  const s = useStore();
  const [topic, setTopic] = useState("");
  const [count, setCount] = useState(6);
  const [courseId, setCourseId] = useState("");
  const [busy, setBusy] = useState(false);

  const generate = async () => {
    if (topic.trim().length < 3) return s.toast("error", "Enter a topic", "e.g. “Binary search trees” or “Memory models”.");
    if (usedLeft <= 0) return s.toast("error", "Daily AI limit reached", "Upgrade to Premium for more.");
    setBusy(true);
    const cards = await generateFlashcards({ topic, subject: s.courses.find((c) => c.id === courseId)?.name ?? "", count });
    const course = s.courses.find((c) => c.id === courseId);
    s.addCards(cards.map((c) => ({ courseId: courseId || null, deck: course?.name ?? topic, front: c.front, back: c.back, status: "new" as const, favorite: false, due: todayKey() })));
    s.trackUsage("flashcards", cards.length * 60);
    s.toast("success", `${cards.length} flashcards generated`, `Added to deck “${course?.name ?? topic}”.`);
    setBusy(false);
    setTopic("");
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="Generate flashcards with AI">
      <div className="space-y-4">
        <Field label="Topic"><Input autoFocus value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="e.g. Photosynthesis, Hash tables, Supply & demand" /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label={`Cards — ${count}`}>
            <input type="range" min={4} max={8} value={count} onChange={(e) => setCount(+e.target.value)} className="w-full accent-[#4338CA]" aria-label="Number of cards" />
          </Field>
          <Field label="Course / deck">
            <Select value={courseId} onChange={(e) => setCourseId(e.target.value)}>
              <option value="">Standalone topic</option>
              {s.courses.filter((c) => c.userId === me?.id).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </Select>
          </Field>
        </div>
        <p className="text-[11.5px] text-ink3">{usedLeft > 0 ? `${usedLeft} AI requests left today.` : "No AI requests left today."}</p>
        <Button className="w-full" onClick={generate} loading={busy}><Sparkles className="h-4 w-4" /> Generate deck</Button>
      </div>
    </Modal>
  );
}
