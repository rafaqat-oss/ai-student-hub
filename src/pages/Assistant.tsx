import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown, Copy, MessageSquare, PanelLeftClose, PanelLeftOpen, Pencil, Plus, RefreshCw, Send, Sparkles, Square, Trash2 } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Markdown } from "../components/markdown";
import { Button, ConfirmModal, EmptyState, Input } from "../components/ui";
import { streamChat } from "../lib/ai";
import { AI_MODES, AI_STYLES, DIFFICULTIES, aiLimitFor, todayUsageCount, useMe, useSettings, useStore, type Convo } from "../lib/store";
import { copyText, cx, fmtRelative } from "../lib/utils";

const MODE_HINTS: Record<string, string> = {
  "Explain Topic": "Break a concept down thoroughly",
  "Summarize": "Condense material to key points",
  "Simplify": "Explain like I'm new to this",
  "Exam Preparation": "What will likely be tested",
  "Generate Examples": "Concrete worked examples",
  "Step-by-Step Solution": "Solve a problem with me",
  "Brainstorm": "Explore angles and connections",
  "Revision Mode": "Active recall session plan",
};

export default function Assistant() {
  const me = useMe();
  const settings = useSettings();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const s = useStore();

  const convos = useMemo(() => s.convos.filter((c) => c.userId === me?.id).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)), [s.convos, me]);
  const activeId = params.get("c");
  const active = convos.find((c) => c.id === activeId) ?? null;
  const messages = useMemo(() => s.messages.filter((m) => m.convoId === activeId), [s.messages, activeId]);

  const [input, setInput] = useState("");
  const [mode, setMode] = useState(AI_MODES[0]);
  const [subject, setSubject] = useState("");
  const [style, setStyle] = useState(settings.aiStyle);
  const [difficulty, setDifficulty] = useState(settings.aiDifficulty);
  const [railOpen, setRailOpen] = useState(true);
  const [search, setSearch] = useState("");
  const [streamingId, setStreamingId] = useState<string | null>(null);
  const [partial, setPartial] = useState("");
  const [confirmDelete, setConfirmDelete] = useState<Convo | null>(null);
  const [renaming, setRenaming] = useState<string | null>(null);
  const [renameVal, setRenameVal] = useState("");
  const stopRef = useRef<{ stop: () => void } | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const used = todayUsageCount(s, me?.id ?? "");
  const limit = aiLimitFor(s, me);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [messages.length, partial]);

  const filteredConvos = convos.filter((c) => c.title.toLowerCase().includes(search.toLowerCase()));

  const ensureConvo = (): string => {
    if (active) return active.id;
    const c = s.createConvo({ title: "New conversation", mode, subject: subject || "General", style });
    setParams({ c: c.id }, { replace: true });
    return c.id;
  };

  const cancelledRef = useRef(false);
  const runAssistant = (convoId: string, prompt: string, opts: { regenerateAfter?: string }) => {
    if (opts.regenerateAfter) s.deleteMessagesAfter(convoId, opts.regenerateAfter);
    const started = Date.now();
    cancelledRef.current = false;
    let latest = "";
    const stream = streamChat(
      { mode, subject: subject || active?.subject || "General", style, difficulty, topic: prompt, history: messages.slice(-4).map((m) => `${m.role}: ${m.content.slice(0, 200)}`).join("\n") },
      (full) => { latest = full; setPartial(full); }
    );
    stopRef.current = stream;
    setStreamingId("streaming-" + convoId);
    setPartial("");
    stream.done.then((finalText) => {
      setStreamingId(null);
      setPartial("");
      stopRef.current = null;
      if (cancelledRef.current) return; // user stopped — partial already saved by stopGeneration
      const content = finalText || latest;
      s.addMessage({ convoId, role: "ai", content });
      if (!active || active.title === "New conversation") {
        s.updateConvo(convoId, { title: prompt.slice(0, 48) + (prompt.length > 48 ? "…" : ""), mode, subject: subject || "General", style });
      }
      s.trackUsage("chat", Math.round(content.length / 4));
      s.addSession(Math.max(2, Math.round((Date.now() - started) / 60000)), null);
    });
  };

  const send = () => {
    const text = input.trim();
    if (!text || streamingId) return;
    if (used >= limit) {
      s.toast("error", "Daily AI limit reached", me?.plan === "premium" ? "Try again tomorrow." : "Upgrade to Premium for 200 requests/day.");
      s.trackUsage("chat", 0, "limited");
      return;
    }
    const convoId = ensureConvo();
    s.addMessage({ convoId, role: "user", content: text });
    setInput("");
    runAssistant(convoId, text, {});
  };

  const regenerate = (userMsgId: string, prompt: string) => {
    if (streamingId || !activeId) return;
    runAssistant(activeId, prompt, { regenerateAfter: userMsgId });
  };

  const stopGeneration = () => {
    cancelledRef.current = true;
    stopRef.current?.stop();
    if (activeId && partial.trim()) {
      s.addMessage({ convoId: activeId, role: "ai", content: partial.trim() + "\n\n*(generation stopped)*" });
    }
    setStreamingId(null);
    setPartial("");
    stopRef.current = null;
  };

  const newConvo = () => {
    setParams({}, { replace: true });
    setInput("");
  };

  return (
    <div className="flex h-[calc(100vh-60px-7rem)] min-h-[520px] gap-4 lg:h-[calc(100vh-60px-3rem)]">
      {/* conversation rail */}
      <AnimatePresence initial={false}>
        {railOpen && (
          <motion.aside initial={{ width: 0, opacity: 0 }} animate={{ width: 264, opacity: 1 }} exit={{ width: 0, opacity: 0 }} transition={{ duration: 0.22 }}
            className="card hidden h-full shrink-0 flex-col overflow-hidden md:flex">
            <div className="border-b border-line p-3">
              <Button className="w-full" onClick={newConvo}><Plus className="h-4 w-4" /> New conversation</Button>
              <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search conversations…" className="mt-2.5 h-9 text-[13px]" />
            </div>
            <div className="flex-1 space-y-1 overflow-y-auto p-2">
              {filteredConvos.length === 0 && <p className="px-3 py-8 text-center text-[12.5px] text-ink3">No conversations yet.</p>}
              {filteredConvos.map((c) => (
                <div key={c.id} className={cx("group flex items-center gap-1 rounded-xl px-2 py-2 transition-colors", c.id === activeId ? "bg-royalsoft" : "hover:bg-linesoft")}>
                  <button className="min-w-0 flex-1 text-left" onClick={() => setParams({ c: c.id })}>
                    <p className={cx("truncate text-[12.5px] font-bold", c.id === activeId ? "text-royal" : "text-ink")}>{c.title}</p>
                    <p className="truncate text-[10.5px] text-ink3">{c.mode} · {fmtRelative(c.updatedAt)}</p>
                  </button>
                  <div className="flex shrink-0 opacity-0 transition-opacity group-hover:opacity-100">
                    <button aria-label="Rename conversation" className="rounded p-1 text-ink3 hover:text-royal"
                      onClick={() => { setRenaming(c.id); setRenameVal(c.title); }}>
                      <Pencil className="h-3 w-3" />
                    </button>
                    <button aria-label="Delete conversation" className="rounded p-1 text-ink3 hover:text-rose-500" onClick={() => setConfirmDelete(c)}>
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <div className="border-t border-line px-3 py-2.5">
              <p className="text-[11px] font-bold text-ink3">AI usage today</p>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-linesoft">
                <div className={cx("h-full", used / limit > 0.9 ? "bg-rose-500" : "grad-primary")} style={{ width: `${Math.min(100, (used / limit) * 100)}%` }} />
              </div>
              <p className="mt-1 text-[10.5px] text-ink3">{used} of {limit} requests used</p>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* chat area */}
      <div className="card flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* toolbar */}
        <div className="flex flex-wrap items-center gap-2 border-b border-line px-4 py-2.5">
          <button onClick={() => setRailOpen((o) => !o)} aria-label="Toggle conversation list" className="rounded-lg p-1.5 text-ink3 transition-colors hover:bg-linesoft hover:text-ink">
            {railOpen ? <PanelLeftClose className="h-4 w-4" /> : <PanelLeftOpen className="h-4 w-4" />}
          </button>
          <div className="relative">
            <select value={mode} onChange={(e) => setMode(e.target.value)} aria-label="AI mode"
              className="h-8 appearance-none rounded-lg border border-line bg-raised pl-2.5 pr-7 text-[12.5px] font-bold text-royal">
              {AI_MODES.map((m) => <option key={m}>{m}</option>)}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink3" />
          </div>
          <select value={subject} onChange={(e) => setSubject(e.target.value)} aria-label="Subject" className="h-8 rounded-lg border border-line bg-raised px-2.5 text-[12.5px] font-semibold text-ink2">
            <option value="">Any subject</option>
            {s.courses.filter((c) => c.userId === me?.id).map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
          </select>
          <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)} aria-label="Difficulty" className="hidden h-8 rounded-lg border border-line bg-raised px-2.5 text-[12.5px] font-semibold text-ink2 sm:block">
            {DIFFICULTIES.map((d) => <option key={d}>{d}</option>)}
          </select>
          <select value={style} onChange={(e) => setStyle(e.target.value)} aria-label="Response style" className="hidden h-8 rounded-lg border border-line bg-raised px-2.5 text-[12.5px] font-semibold text-ink2 sm:block">
            {AI_STYLES.map((st) => <option key={st}>{st}</option>)}
          </select>
          <span className="ml-auto hidden text-[11.5px] font-medium text-ink3 lg:block">{MODE_HINTS[mode]}</span>
        </div>

        {/* messages */}
        <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-6">
          {messages.length === 0 && !streamingId && (
            <div className="mx-auto max-w-lg pt-6">
              <EmptyState icon={<Sparkles className="h-6 w-6" />} title="Ask anything about your studies"
                body={`Mode: ${mode} — ${MODE_HINTS[mode]}. Your conversation is saved automatically.`} />
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {["Explain Big-O notation with examples", "Summarize integration by parts", "Quiz me on BST edge cases", "Build a revision plan for finals"].map((p) => (
                  <button key={p} onClick={() => { setInput(p); }} className="card rounded-xl px-3.5 py-2.5 text-left text-[12.5px] font-semibold text-ink2 transition-all hover:-translate-y-0.5 hover:border-royal/40 hover:text-ink">
                    <MessageSquare className="mr-1.5 inline h-3.5 w-3.5 text-royal" /> {p}
                  </button>
                ))}
              </div>
            </div>
          )}
          <div className="mx-auto max-w-3xl space-y-5">
            {messages.map((m, i) => {
              const nextIsAi = messages[i + 1]?.role === "ai";
              return (
                <motion.div key={m.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.28 }}
                  className={cx("flex gap-3", m.role === "user" && "flex-row-reverse")}>
                  <div className={cx("flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-[11px] font-bold", m.role === "user" ? "text-white" : "grad-primary text-white")}
                    style={m.role === "user" ? { background: me?.color } : undefined}>
                    {m.role === "user" ? (me?.name ?? "U").slice(0, 1).toUpperCase() : <Sparkles className="h-4 w-4" />}
                  </div>
                  <div className={cx("min-w-0 max-w-[85%] rounded-2xl px-4 py-3", m.role === "user" ? "grad-primary rounded-tr-sm text-white" : "rounded-tl-sm border border-line bg-raised")}>
                    {m.role === "user" ? <p className="whitespace-pre-wrap text-[13.5px] font-medium leading-relaxed">{m.content}</p> : <Markdown content={m.content} />}
                    {m.role === "user" && !nextIsAi && !streamingId && messages.length > 0 && i === messages.length - 1 && (
                      <button onClick={() => regenerate(m.id, m.content)} className="mt-2 inline-flex items-center gap-1.5 text-[11.5px] font-bold text-indigo-200 hover:text-white">
                        <RefreshCw className="h-3 w-3" /> Regenerate response
                      </button>
                    )}
                    {m.role === "ai" && !streamingId && (
                      <div className="mt-2 flex items-center gap-2">
                        <CopyBtn text={m.content} />
                        <button onClick={() => { const prevUser = [...messages.slice(0, i)].reverse().find((x) => x.role === "user"); if (prevUser) regenerate(prevUser.id, prevUser.content); }}
                          className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-bold text-ink3 transition-colors hover:bg-linesoft hover:text-ink">
                          <RefreshCw className="h-3 w-3" /> Regenerate
                        </button>
                      </div>
                    )}
                  </div>
                </motion.div>
              );
            })}
            {streamingId && (
              <div className="flex gap-3">
                <div className="grad-primary flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-white"><Sparkles className="h-4 w-4" /></div>
                <div className="min-w-0 max-w-[85%] rounded-2xl rounded-tl-sm border border-line bg-raised px-4 py-3">
                  {partial ? <Markdown content={partial} /> : (
                    <div className="flex items-center gap-1.5 py-1" aria-label="AI is typing">
                      <span className="typing-dot" /><span className="typing-dot" /><span className="typing-dot" />
                    </div>
                  )}
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>
        </div>

        {/* composer */}
        <div className="border-t border-line p-3.5">
          <div className="mx-auto max-w-3xl">
            <div className="flex items-end gap-2 rounded-2xl border border-line bg-raised p-2 transition-colors focus-within:border-royal/50">
              <textarea value={input} onChange={(e) => setInput(e.target.value)} rows={1} placeholder={`Message the AI — ${mode} mode…`} aria-label="Message the AI"
                className="max-h-36 flex-1 resize-none bg-transparent px-2 py-1.5 text-[13.5px] text-ink placeholder:text-ink3 focus:outline-none"
                onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }} />
              {streamingId ? (
                <Button variant="danger" size="sm" onClick={stopGeneration} className="h-9"><Square className="h-3.5 w-3.5" /> Stop</Button>
              ) : (
                <Button size="sm" onClick={send} disabled={!input.trim()} className="h-9" aria-label="Send message"><Send className="h-3.5 w-3.5" /> Send</Button>
              )}
            </div>
            <p className="mt-1.5 px-1 text-[10.5px] text-ink3">AI can make mistakes — verify important information. Enter to send · Shift+Enter for a new line.</p>
          </div>
        </div>
      </div>

      {/* rename modal */}
      <AnimatePresence>
        {renaming && (
          <motion.div className="fixed inset-0 z-[90] flex items-center justify-center bg-[#0a0d1e]/55 p-5" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onMouseDown={(e) => e.target === e.currentTarget && setRenaming(null)}>
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.96, opacity: 0 }} className="card w-full max-w-sm p-5">
              <h3 className="font-display text-[15px] font-bold text-ink">Rename conversation</h3>
              <Input autoFocus className="mt-3" value={renameVal} onChange={(e) => setRenameVal(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") { s.updateConvo(renaming, { title: renameVal.trim() || "Untitled" }); setRenaming(null); } }} />
              <div className="mt-4 flex justify-end gap-2">
                <Button variant="outline" size="sm" onClick={() => setRenaming(null)}>Cancel</Button>
                <Button size="sm" onClick={() => { s.updateConvo(renaming, { title: renameVal.trim() || "Untitled" }); setRenaming(null); }}>Save</Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <ConfirmModal open={!!confirmDelete} onClose={() => setConfirmDelete(null)} title="Delete conversation?"
        body={`“${confirmDelete?.title}” and its messages will be permanently removed.`}
        onConfirm={() => { if (confirmDelete) { s.deleteConvo(confirmDelete.id); if (activeId === confirmDelete.id) setParams({}, { replace: true }); s.toast("info", "Conversation deleted"); } }} />
    </div>
  );
}

function CopyBtn({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button onClick={async () => { if (await copyText(text)) { setCopied(true); setTimeout(() => setCopied(false), 1500); } }}
      className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-bold text-ink3 transition-colors hover:bg-linesoft hover:text-ink">
      {copied ? <Check className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3" />} {copied ? "Copied" : "Copy"}
    </button>
  );
}
