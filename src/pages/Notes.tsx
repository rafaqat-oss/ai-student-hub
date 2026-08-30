import { AnimatePresence, motion } from "framer-motion";
import { BookOpenText, Eye, FileText, FileUp, FolderOpen, Heart, Layers, ListChecks, MoreHorizontal, PencilLine, Plus, Search, Sparkles, Star, StickyNote, Trash2, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Markdown } from "../components/markdown";
import { Badge, Button, ConfirmModal, EmptyState, Field, Input, Modal, Select, Textarea } from "../components/ui";
import { analyzeDocument } from "../lib/ai";
import { NOTE_FOLDERS, aiLimitFor, todayUsageCount, useMe, useStore, type Note } from "../lib/store";
import { cx, fmtRelative, formatBytes } from "../lib/utils";

const AI_ACTIONS = [
  { key: "summarize", label: "Summarize", icon: FileText },
  { key: "keypoints", label: "Key points", icon: ListChecks },
  { key: "explain", label: "Explain", icon: BookOpenText },
  { key: "questions", label: "Generate questions", icon: Search },
  { key: "quiz", label: "Generate quiz", icon: Layers },
  { key: "flashcards", label: "Generate flashcards", icon: Star },
] as const;

type AiAction = (typeof AI_ACTIONS)[number]["key"];

export default function NotesPage() {
  const me = useMe();
  const s = useStore();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [folder, setFolder] = useState("All Notes");
  const [search, setSearch] = useState("");
  const [tagFilter, setTagFilter] = useState<string | null>(null);
  const [editing, setEditing] = useState<Note | "new" | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Note | null>(null);
  const [aiBusy, setAiBusy] = useState<{ noteId: string; action: AiAction } | null>(null);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const used = todayUsageCount(s, me?.id ?? "");
  const limit = aiLimitFor(s, me);

  useEffect(() => {
    if (params.get("new") === "1") { setEditing("new"); setParams({}, { replace: true }); }
  }, [params, setParams]);

  const notes = useMemo(() => {
    return s.notes
      .filter((n) => n.userId === me?.id)
      .filter((n) => (folder === "All Notes" ? true : folder === "Favorites" ? n.favorite : n.folder === folder))
      .filter((n) => !tagFilter || n.tags.includes(tagFilter))
      .filter((n) => (n.title + n.content + n.tags.join(" ")).toLowerCase().includes(search.toLowerCase()))
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }, [s.notes, me, folder, search, tagFilter]);

  const allTags = useMemo(() => [...new Set(s.notes.filter((n) => n.userId === me?.id).flatMap((n) => n.tags))].slice(0, 12), [s.notes, me]);

  const runAi = async (note: Note, action: AiAction) => {
    setOpenMenu(null);
    if (used >= limit) { s.trackUsage("summary", 0, "limited"); return s.toast("error", "Daily AI limit reached", "Upgrade to Premium for more AI actions."); }
    setAiBusy({ noteId: note.id, action });
    try {
      const result = await analyzeDocument({ title: note.title, text: note.content });
      s.trackUsage("summary", Math.round(note.content.length / 4));
      if (action === "quiz") {
        s.addQuiz({ title: `From note — ${note.title}`, subject: s.courses.find((c) => c.id === note.courseId)?.name ?? "General", topic: note.title, difficulty: "Intermediate", questions: result.quiz });
        s.toast("success", "Quiz generated", "Opening the quiz player…");
        navigate("/app/quiz");
        return;
      }
      if (action === "flashcards") {
        s.addCards(result.flashcards.map((f) => ({ courseId: note.courseId, deck: note.title, front: f.front, back: f.back, status: "new" as const, favorite: false, due: new Date().toISOString().slice(0, 10) })));
        s.toast("success", `${result.flashcards.length} flashcards created`, "Opening flashcards…");
        navigate("/app/flashcards");
        return;
      }
      const bodies: Record<string, string> = {
        summarize: result.summary,
        keypoints: `## Key points — ${note.title}\n\n${result.concepts.map((c) => `- ${c}`).join("\n")}\n\n### Formulas to verify\n${result.formulas.map((f) => `- ${f}`).join("\n")}`,
        explain: `## Explaining: ${note.title}\n\n### Core idea\nThis note is built around **${result.concepts[0] ?? "its central topic"}**. Everything else supports that idea.\n\n### How the pieces fit\n1. The definitions establish vocabulary.\n2. The examples show the mechanics.\n3. The edge cases reveal where intuition breaks.\n\n### Study move\nClose the note and rewrite its main claim from memory — then diff against the original.\n\n> ${result.examQuestions[0] ?? "Try answering one exam question on this topic."}`,
        questions: `## Practice questions — ${note.title}\n\n${result.examQuestions.map((q, i) => `${i + 1}. ${q}`).join("\n")}`,
      };
      s.addNote({ courseId: note.courseId, title: `${action === "summarize" ? "Summary" : action === "keypoints" ? "Key points" : action === "explain" ? "Explanation" : "Questions"} — ${note.title}`, content: bodies[action], tags: [action], folder: note.folder, favorite: false, fileName: null });
      s.toast("success", "AI note created", `Saved as a new note in ${note.folder}.`);
    } catch {
      s.toast("error", "AI action failed", "Something went wrong while processing. Try again.");
    } finally {
      setAiBusy(null);
    }
  };

  const onUpload = (f: File | undefined) => {
    if (!f) return;
    const ext = "." + (f.name.split(".").pop() ?? "").toLowerCase();
    if (![".pdf", ".txt", ".md", ".docx", ".png", ".jpg", ".jpeg"].includes(ext)) return s.toast("error", "Unsupported file", "Use PDF, TXT, MD, DOCX or images.");
    if (f.size > 10 * 1024 * 1024) return s.toast("error", "File too large", "Maximum upload size is 10 MB.");
    const baseName = f.name.replace(/\.[^.]+$/, "");
    if (ext === ".txt" || ext === ".md") {
      const reader = new FileReader();
      reader.onload = () => setEditing({ id: "", userId: me!.id, courseId: null, title: baseName, content: String(reader.result ?? ""), tags: [], folder: "My Notes", favorite: false, fileName: f.name, createdAt: "", updatedAt: "" } as Note);
      reader.readAsText(f);
    } else {
      setEditing({ id: "", userId: me!.id, courseId: null, title: baseName, content: `# ${baseName}\n\n*Attached file: ${f.name} (${formatBytes(f.size)})*\n\nRun **Summarize** from the note menu to extract key points with AI.`, tags: [], folder: "My Notes", favorite: false, fileName: f.name, createdAt: "", updatedAt: "" } as Note);
    }
  };

  const folders = ["All Notes", "Favorites", ...NOTE_FOLDERS];

  return (
    <div className="flex gap-4">
      {/* folder rail */}
      <aside className="card hidden h-fit w-[190px] shrink-0 p-2.5 md:block">
        {folders.map((f) => {
          const count = f === "All Notes" ? s.notes.filter((n) => n.userId === me?.id).length : f === "Favorites" ? s.notes.filter((n) => n.userId === me?.id && n.favorite).length : s.notes.filter((n) => n.userId === me?.id && n.folder === f).length;
          return (
            <button key={f} onClick={() => { setFolder(f); setTagFilter(null); }}
              className={cx("flex w-full items-center justify-between rounded-[10px] px-3 py-2 text-[13px] font-bold transition-colors", folder === f ? "bg-royalsoft text-royal" : "text-ink2 hover:bg-linesoft hover:text-ink")}>
              <span className="flex items-center gap-2"><FolderOpen className="h-3.5 w-3.5" /> {f}</span>
              <span className="text-[11px] font-bold text-ink3">{count}</span>
            </button>
          );
        })}
        <input ref={fileRef} type="file" className="hidden" accept=".pdf,.txt,.md,.docx,.png,.jpg,.jpeg" onChange={(e) => { onUpload(e.target.files?.[0]); e.target.value = ""; }} />
        <Button variant="outline" size="sm" className="mt-3 w-full" onClick={() => fileRef.current?.click()}><FileUp className="h-3.5 w-3.5" /> Upload file</Button>
      </aside>

      <div className="min-w-0 flex-1">
        {/* toolbar */}
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <div className="relative min-w-[200px] flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink3" />
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search notes, tags, content…" className="pl-9" />
          </div>
          <Button variant="outline" size="md" className="md:hidden" onClick={() => fileRef.current?.click()}><FileUp className="h-4 w-4" /></Button>
          <Button onClick={() => setEditing("new")}><Plus className="h-4 w-4" /> New note</Button>
        </div>
        {allTags.length > 0 && (
          <div className="mb-4 flex flex-wrap gap-1.5">
            {allTags.map((t) => (
              <button key={t} onClick={() => setTagFilter(tagFilter === t ? null : t)}
                className={cx("rounded-full border px-2.5 py-1 text-[11.5px] font-bold transition-colors", tagFilter === t ? "border-transparent grad-primary text-white" : "border-line bg-surface text-ink3 hover:text-royal")}>
                #{t}
              </button>
            ))}
          </div>
        )}

        {notes.length === 0 ? (
          <EmptyState icon={<StickyNote className="h-6 w-6" />} title={search || tagFilter ? "No matching notes" : "No notes here yet"}
            body={search || tagFilter ? "Try a different search term or clear the tag filter." : "Create your first note or upload a lecture file — AI can summarize it for you."}
            action={<Button onClick={() => setEditing("new")}><Plus className="h-4 w-4" /> Create note</Button>} />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {notes.map((n, i) => (
                <motion.article key={n.id} layout initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ delay: Math.min(i * 0.04, 0.2) }}
                  className="card group relative flex flex-col p-4 transition-shadow hover:shadow-lg">
                  <div className="flex items-start justify-between gap-2">
                    <Badge tone="gray">{n.folder}</Badge>
                    <div className="flex items-center gap-0.5">
                      <button onClick={() => s.updateNote(n.id, { favorite: !n.favorite })} aria-label={n.favorite ? "Unfavorite" : "Favorite"}
                        className={cx("rounded-lg p-1.5 transition-colors", n.favorite ? "text-amber-500" : "text-ink3 hover:text-amber-500")}>
                        <Heart className={cx("h-4 w-4", n.favorite && "fill-current")} />
                      </button>
                      <div className="relative">
                        <button onClick={() => setOpenMenu(openMenu === n.id ? null : n.id)} aria-label="Note actions" className="rounded-lg p-1.5 text-ink3 hover:bg-linesoft hover:text-ink">
                          <MoreHorizontal className="h-4 w-4" />
                        </button>
                        <AnimatePresence>
                          {openMenu === n.id && (
                            <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 4 }} transition={{ duration: 0.14 }}
                              className="card absolute right-0 z-30 mt-1 w-52 py-1.5 shadow-xl">
                              <p className="px-3.5 pb-1 pt-0.5 text-[10.5px] font-bold uppercase tracking-wider text-ink3">AI actions</p>
                              {AI_ACTIONS.map((a) => (
                                <button key={a.key} disabled={!!aiBusy} onClick={() => runAi(n, a.key)}
                                  className="flex w-full items-center gap-2.5 px-3.5 py-1.5 text-left text-[12.5px] font-semibold text-ink2 transition-colors hover:bg-linesoft hover:text-ink disabled:opacity-50">
                                  <a.icon className="h-3.5 w-3.5 text-vio" /> {a.label}
                                  {aiBusy?.noteId === n.id && aiBusy.action === a.key && <span className="ml-auto typing-dot" />}
                                </button>
                              ))}
                              <div className="my-1 border-t border-linesoft" />
                              <button onClick={() => { setEditing(n); setOpenMenu(null); }} className="flex w-full items-center gap-2.5 px-3.5 py-1.5 text-left text-[12.5px] font-semibold text-ink2 hover:bg-linesoft hover:text-ink">
                                <PencilLine className="h-3.5 w-3.5" /> Edit note
                              </button>
                              <button onClick={() => { setConfirmDelete(n); setOpenMenu(null); }} className="flex w-full items-center gap-2.5 px-3.5 py-1.5 text-left text-[12.5px] font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10">
                                <Trash2 className="h-3.5 w-3.5" /> Delete
                              </button>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>
                  </div>
                  <button className="flex-1 text-left" onClick={() => setEditing(n)}>
                    <h3 className="mt-2.5 font-display text-[14.5px] font-bold leading-snug text-ink group-hover:text-royal">{n.title}</h3>
                    <p className="mt-1.5 line-clamp-3 text-[12.5px] leading-relaxed text-ink3">{n.content.replace(/[#*`>\-\[\]()]/g, "").slice(0, 160)}</p>
                  </button>
                  <div className="mt-3 flex items-center gap-1.5 border-t border-linesoft pt-2.5">
                    {n.tags.slice(0, 3).map((t) => <span key={t} className="text-[10.5px] font-bold text-royal">#{t}</span>)}
                    {n.fileName && <span className="flex items-center gap-1 text-[10.5px] font-bold text-ink3"><FileText className="h-3 w-3" /> {n.fileName}</span>}
                    <span className="ml-auto text-[10.5px] font-semibold text-ink3">{fmtRelative(n.updatedAt)}</span>
                  </div>
                </motion.article>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      <EditorModal editing={editing} onClose={() => setEditing(null)} />
      <ConfirmModal open={!!confirmDelete} onClose={() => setConfirmDelete(null)} title="Delete note?"
        body={`“${confirmDelete?.title}” will be permanently deleted.`}
        onConfirm={() => { if (confirmDelete) { s.deleteNote(confirmDelete.id); s.toast("info", "Note deleted"); } }} />
    </div>
  );
}

/* ---------------- editor ---------------- */

function EditorModal({ editing, onClose }: { editing: Note | "new" | null; onClose: () => void }) {
  const me = useMe();
  const s = useStore();
  const isNew = editing === "new" || editing?.id === "";
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [folderSel, setFolderSel] = useState(NOTE_FOLDERS[0]);
  const [courseId, setCourseId] = useState<string>("");
  const [tags, setTags] = useState("");
  const [preview, setPreview] = useState(false);

  useEffect(() => {
    if (editing && editing !== "new") {
      setTitle(editing.title); setContent(editing.content); setFolderSel(editing.folder); setCourseId(editing.courseId ?? ""); setTags(editing.tags.join(", ")); setPreview(false);
    } else if (editing === "new") {
      setTitle(""); setContent(""); setFolderSel(NOTE_FOLDERS[0]); setCourseId(""); setTags(""); setPreview(false);
    }
  }, [editing]);

  const save = () => {
    if (title.trim().length < 2) return s.toast("error", "Add a title", "Notes need at least a short title.");
    const data = { title: title.trim(), content, folder: folderSel, courseId: courseId || null, tags: tags.split(",").map((t) => t.trim().toLowerCase()).filter(Boolean).slice(0, 6), fileName: editing && editing !== "new" ? editing.fileName : null };
    if (isNew) {
      s.addNote({ ...data, favorite: false });
      s.toast("success", "Note created");
    } else if (editing && typeof editing === "object" && editing.id) {
      s.updateNote(editing.id, data);
      s.toast("success", "Note updated");
    }
    onClose();
  };

  const insert = (before: string, after = "") => {
    setContent((c) => c + (c.endsWith("\n") || c === "" ? "" : "\n") + before + after);
  };

  return (
    <Modal open={!!editing} onClose={onClose} title={isNew ? "Create note" : "Edit note"} wide>
      <div className="space-y-4">
        <Field label="Title"><Input autoFocus value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Lecture 7 — Graph traversal" /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Folder">
            <Select value={folderSel} onChange={(e) => setFolderSel(e.target.value)}>{NOTE_FOLDERS.map((f) => <option key={f}>{f}</option>)}</Select>
          </Field>
          <Field label="Course">
            <Select value={courseId} onChange={(e) => setCourseId(e.target.value)}>
              <option value="">None</option>
              {s.courses.filter((c) => c.userId === me?.id).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </Select>
          </Field>
        </div>
        <Field label="Tags" hint="Comma-separated, up to 6"><Input value={tags} onChange={(e) => setTags(e.target.value)} placeholder="algorithms, trees" /></Field>
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <span className="text-[13px] font-semibold text-ink2">Content <span className="font-normal text-ink3">(markdown supported)</span></span>
            <div className="flex items-center gap-1">
              <button onClick={() => insert("## ")} className="rounded-md bg-linesoft px-2 py-1 font-mono text-[11px] font-bold text-ink2 hover:text-ink" aria-label="Heading">H2</button>
              <button onClick={() => insert("- ")} className="rounded-md bg-linesoft px-2 py-1 text-[11px] font-bold text-ink2 hover:text-ink" aria-label="Bullet list">• List</button>
              <button onClick={() => insert("`", "`")} className="rounded-md bg-linesoft px-2 py-1 font-mono text-[11px] font-bold text-ink2 hover:text-ink" aria-label="Inline code">code</button>
              <button onClick={() => insert("```\n", "\n```")} className="rounded-md bg-linesoft px-2 py-1 font-mono text-[11px] font-bold text-ink2 hover:text-ink" aria-label="Code block">```</button>
              <span className="mx-1 h-4 w-px bg-line" />
              <button onClick={() => setPreview((p) => !p)} className={cx("flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-bold transition-colors", preview ? "grad-primary text-white" : "bg-linesoft text-ink2 hover:text-ink")}>
                <Eye className="h-3 w-3" /> {preview ? "Write" : "Preview"}
              </button>
            </div>
          </div>
          {preview ? (
            <div className="min-h-[220px] rounded-[10px] border border-line bg-raised p-4">
              {content ? <Markdown content={content} /> : <p className="text-[13px] text-ink3">Nothing to preview yet.</p>}
            </div>
          ) : (
            <Textarea rows={11} value={content} onChange={(e) => setContent(e.target.value)} placeholder={"# Heading\n\nWrite your note in markdown…"} className="font-mono text-[13px]" />
          )}
        </div>
        <div className="flex justify-end gap-2 border-t border-line pt-4">
          <Button variant="outline" onClick={onClose}><X className="h-4 w-4" /> Cancel</Button>
          <Button onClick={save}>{isNew ? "Create note" : "Save changes"}</Button>
        </div>
      </div>
    </Modal>
  );
}
