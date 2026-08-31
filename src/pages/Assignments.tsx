import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, CalendarClock, Check, CheckCircle2, Circle, ClipboardList, Clock, PencilLine, Plus, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Badge, Button, ConfirmModal, EmptyState, Field, Input, Modal, PageHead, Select, Textarea, priorityTone, statusTone } from "../components/ui";
import { useMe, useStore, type Assignment, type AssignStatus, type Priority } from "../lib/store";
import { cx, dueLabel, fmtDate } from "../lib/utils";

const FILTERS = ["All", "Today", "Upcoming", "Overdue", "Completed"] as const;
type Filter = (typeof FILTERS)[number];

export default function AssignmentsPage() {
  const me = useMe();
  const s = useStore();
  const [params, setParams] = useSearchParams();
  const [filter, setFilter] = useState<Filter>("All");
  const [editing, setEditing] = useState<Assignment | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [toDelete, setToDelete] = useState<Assignment | null>(null);

  useEffect(() => {
    if (params.get("new") === "1") { setCreateOpen(true); setParams({}, { replace: true }); }
  }, [params, setParams]);

  const mine = useMemo(() => s.assignments.filter((a) => a.userId === me?.id), [s.assignments, me]);
  const todayIso = new Date().toDateString();
  const filtered = useMemo(() => {
    return mine
      .filter((a) => {
        if (filter === "Completed") return a.status === "completed";
        if (a.status === "completed") return false;
        if (filter === "Today") return new Date(a.dueDate).toDateString() === todayIso;
        if (filter === "Overdue") return new Date(a.dueDate) < new Date() && new Date(a.dueDate).toDateString() !== todayIso;
        if (filter === "Upcoming") return new Date(a.dueDate) >= new Date();
        return true;
      })
      .sort((a, b) => +new Date(a.dueDate) - +new Date(b.dueDate));
  }, [mine, filter, todayIso]);

  const counts: Record<Filter, number> = {
    All: mine.length,
    Today: mine.filter((a) => a.status !== "completed" && new Date(a.dueDate).toDateString() === todayIso).length,
    Upcoming: mine.filter((a) => a.status !== "completed" && new Date(a.dueDate) >= new Date()).length,
    Overdue: mine.filter((a) => a.status !== "completed" && new Date(a.dueDate) < new Date() && new Date(a.dueDate).toDateString() !== todayIso).length,
    Completed: mine.filter((a) => a.status === "completed").length,
  };

  const setStatus = (a: Assignment, status: AssignStatus) => {
    s.updateAssignment(a.id, { status });
    if (status === "completed") s.toast("success", "Assignment completed 🎉", `“${a.title}” marked done.`);
  };

  return (
    <div>
      <PageHead title="Assignments" sub="Track every deadline across your courses — never miss one."
        right={<Button onClick={() => setCreateOpen(true)}><Plus className="h-4 w-4" /> New assignment</Button>} />

      <div className="mb-4 flex flex-wrap gap-1.5">
        {FILTERS.map((f) => (
          <button key={f} onClick={() => setFilter(f)}
            className={cx("rounded-full border px-3.5 py-1.5 text-[12.5px] font-bold transition-all", filter === f ? "border-transparent grad-primary text-white shadow-md" : "border-line bg-surface text-ink2 hover:border-royal/40 hover:text-ink")}>
            {f} <span className={cx("ml-1", filter === f ? "text-indigo-200" : "text-ink3")}>{counts[f]}</span>
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={<ClipboardList className="h-6 w-6" />} title={filter === "Completed" ? "Nothing completed yet" : "No assignments here"}
          body={filter === "All" ? "Add your first assignment and get deadline reminders automatically." : `Nothing matches the ${filter.toLowerCase()} filter — nice and clear.`}
          action={filter === "All" ? <Button onClick={() => setCreateOpen(true)}><Plus className="h-4 w-4" /> Add assignment</Button> : undefined} />
      ) : (
        <div className="space-y-2.5">
          <AnimatePresence mode="popLayout">
            {filtered.map((a, i) => {
              const course = s.courses.find((c) => c.id === a.courseId);
              const dl = dueLabel(a.dueDate);
              const done = a.status === "completed";
              return (
                <motion.div key={a.id} layout initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ delay: Math.min(i * 0.03, 0.15) }}
                  className={cx("card group flex flex-wrap items-center gap-3 p-4 transition-shadow hover:shadow-md sm:flex-nowrap", done && "opacity-60")}>
                  <button onClick={() => setStatus(a, done ? "pending" : "completed")} role="checkbox" aria-checked={done} aria-label="Toggle completed"
                    className={cx("flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border-2 transition-all", done ? "border-emerald-500 bg-emerald-500 text-white" : "border-line hover:border-emerald-500")}>
                    {done ? <Check className="h-3.5 w-3.5" /> : <Circle className="h-2 w-2 text-transparent" />}
                  </button>
                  <span className="hidden h-10 w-1.5 shrink-0 rounded-full sm:block" style={{ background: course?.color ?? "var(--c-line)" }} />
                  <div className="min-w-0 flex-1">
                    <p className={cx("truncate text-[14px] font-bold", done ? "text-ink3 line-through" : "text-ink")}>{a.title}</p>
                    <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11.5px] font-medium text-ink3">
                      {course && <span style={{ color: course.color }} className="font-bold">{course.code}</span>}
                      <span className="inline-flex items-center gap-1"><CalendarClock className="h-3 w-3" /> {fmtDate(a.dueDate)}</span>
                      {a.description && <span className="hidden truncate md:inline">{a.description.slice(0, 60)}</span>}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge tone={priorityTone(a.priority)}>{a.priority}</Badge>
                    {!done ? (
                      <Badge tone={dl.tone === "danger" ? "red" : dl.tone === "warning" ? "amber" : "green"}>
                        {dl.tone === "danger" && <AlertTriangle className="h-3 w-3" />} {dl.label}
                      </Badge>
                    ) : (
                      <Badge tone="green"><CheckCircle2 className="h-3 w-3" /> done</Badge>
                    )}
                    <select value={a.status} onChange={(e) => setStatus(a, e.target.value as AssignStatus)} aria-label="Status"
                      className="h-8 rounded-lg border border-line bg-raised px-2 text-[12px] font-bold text-ink2">
                      <option value="pending">Pending</option>
                      <option value="inprogress">In progress</option>
                      <option value="completed">Completed</option>
                    </select>
                  </div>
                  <div className="flex shrink-0 gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                    <button onClick={() => setEditing(a)} aria-label="Edit assignment" className="rounded-lg p-2 text-ink3 hover:text-royal"><PencilLine className="h-4 w-4" /></button>
                    <button onClick={() => setToDelete(a)} aria-label="Delete assignment" className="rounded-lg p-2 text-ink3 hover:text-rose-500"><Trash2 className="h-4 w-4" /></button>
                  </div>
                  {a.status === "inprogress" && <Clock className="hidden" />}
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      <AssignModal open={createOpen || !!editing} assignment={editing} onClose={() => { setCreateOpen(false); setEditing(null); }} />
      <ConfirmModal open={!!toDelete} onClose={() => setToDelete(null)} title="Delete assignment?" body={`“${toDelete?.title}” and its reminders will be removed.`}
        onConfirm={() => { if (toDelete) { s.deleteAssignment(toDelete.id); s.toast("info", "Assignment deleted"); } }} />
    </div>
  );
}

function AssignModal({ open, assignment, onClose }: { open: boolean; assignment: Assignment | null; onClose: () => void }) {
  const me = useMe();
  const s = useStore();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [courseId, setCourseId] = useState("");
  const [dueDate, setDueDate] = useState(() => new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10));
  const [priority, setPriority] = useState<Priority>("medium");
  const [status, setStatus] = useState<AssignStatus>("pending");
  const [error, setError] = useState<string | null>(null);

  const save = () => {
    if (title.trim().length < 3) return setError("Give the assignment a title (3+ characters).");
    setError(null);
    const due = new Date(dueDate + "T23:59:00").toISOString();
    if (assignment) {
      s.updateAssignment(assignment.id, { title: title.trim(), description: description.trim(), courseId: courseId || null, dueDate: due, priority, status });
      s.toast("success", "Assignment updated");
    } else {
      s.addAssignment({ title: title.trim(), description: description.trim(), courseId: courseId || null, dueDate: due, priority, status: "pending" });
      s.toast("success", "Assignment added", "You'll get a reminder as the deadline approaches.");
    }
    setTitle(""); setDescription(""); onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title={assignment ? "Edit assignment" : "New assignment"}>
      <div className="space-y-4">
        {error && <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-[13px] font-semibold text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">{error}</div>}
        <Field label="Title"><Input autoFocus value={assignment ? assignment.title : title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Problem Set 8 — Series convergence" /></Field>
        <Field label="Description"><Textarea rows={3} value={assignment ? assignment.description : description} onChange={(e) => setDescription(e.target.value)} placeholder="What needs to be done?" /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Course">
            <Select value={assignment ? assignment.courseId ?? "" : courseId} onChange={(e) => setCourseId(e.target.value)}>
              <option value="">General</option>
              {s.courses.filter((c) => c.userId === me?.id).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </Select>
          </Field>
          <Field label="Due date"><Input type="date" value={assignment ? assignment.dueDate.slice(0, 10) : dueDate} onChange={(e) => setDueDate(e.target.value)} /></Field>
          <Field label="Priority">
            <Select value={assignment ? assignment.priority : priority} onChange={(e) => setPriority(e.target.value as Priority)}>
              {["low", "medium", "high", "urgent"].map((p) => <option key={p} value={p}>{p[0].toUpperCase() + p.slice(1)}</option>)}
            </Select>
          </Field>
          {assignment && (
            <Field label="Status">
              <Select value={assignment.status} onChange={(e) => setStatus(e.target.value as AssignStatus)}>
                <option value="pending">Pending</option>
                <option value="inprogress">In progress</option>
                <option value="completed">Completed</option>
              </Select>
            </Field>
          )}
        </div>
        <div className="flex justify-end gap-2"><Button variant="outline" onClick={onClose}>Cancel</Button><Button onClick={save}>{assignment ? "Save changes" : "Add assignment"}</Button></div>
      </div>
    </Modal>
  );
}
