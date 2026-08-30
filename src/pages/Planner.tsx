import { motion } from "framer-motion";
import { BookOpen, CalendarDays, Check, ChevronLeft, ChevronRight, ClipboardList, FileQuestion, PencilLine, Plus, Sparkles, Target, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { Badge, Button, ConfirmModal, EmptyState, Field, Input, Modal, PageHead, Ring, Segmented, Select } from "../components/ui";
import { generateStudyPlan } from "../lib/ai";
import { useMe, useStore, type Task, type TaskType } from "../lib/store";
import { addDaysKey, cx, dateKey, parseKey, todayKey, weekStart } from "../lib/utils";

const TYPE_META: Record<TaskType, { label: string; icon: typeof BookOpen; cls: string }> = {
  study: { label: "Study", icon: BookOpen, cls: "bg-royalsoft text-royal" },
  revision: { label: "Revision", icon: Target, cls: "bg-violet-100 text-vio dark:bg-violet-500/15" },
  quiz: { label: "Quiz", icon: FileQuestion, cls: "bg-sky-100 text-sky-600 dark:bg-sky-500/15" },
  assignment: { label: "Assignment", icon: ClipboardList, cls: "bg-amber-100 text-amber-600 dark:bg-amber-500/15" },
  exam: { label: "Exam", icon: CalendarDays, cls: "bg-rose-100 text-rose-600 dark:bg-rose-500/15" },
};

export default function Planner() {
  const me = useMe();
  const s = useStore();
  const [view, setView] = useState<"day" | "week" | "month">("week");
  const [weekOffset, setWeekOffset] = useState(0);
  const [selectedDate, setSelectedDate] = useState(todayKey());
  const [editing, setEditing] = useState<Task | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const [toDelete, setToDelete] = useState<Task | null>(null);

  const myTasks = useMemo(() => s.tasks.filter((t) => t.userId === me?.id), [s.tasks, me]);
  const ws = weekStart(weekOffset);
  const weekDays = useMemo(() => [...Array(7)].map((_, i) => addDaysKey(ws, i)), [ws]);
  const monthStart = useMemo(() => {
    const d = parseKey(selectedDate);
    return new Date(d.getFullYear(), d.getMonth(), 1);
  }, [selectedDate]);

  const rangeTasks = useMemo(() => {
    if (view === "day") return myTasks.filter((t) => t.date === selectedDate);
    if (view === "week") return myTasks.filter((t) => t.date >= weekDays[0] && t.date <= weekDays[6]);
    const end = new Date(monthStart.getFullYear(), monthStart.getMonth() + 1, 0);
    return myTasks.filter((t) => t.date >= dateKey(monthStart) && t.date <= dateKey(end));
  }, [myTasks, view, selectedDate, weekDays, monthStart]);

  const donePct = rangeTasks.length ? (rangeTasks.filter((t) => t.done).length / rangeTasks.length) * 100 : 0;

  return (
    <div>
      <PageHead title="Study Planner" sub="Plan sessions, let AI build exam schedules, and keep the streak alive."
        right={
          <>
            <Segmented options={[{ value: "day" as const, label: "Day" }, { value: "week" as const, label: "Week" }, { value: "month" as const, label: "Month" }]} value={view} onChange={setView} />
            <Button variant="violet" size="sm" onClick={() => setAiOpen(true)}><Sparkles className="h-3.5 w-3.5" /> AI plan</Button>
            <Button size="sm" onClick={() => setCreateOpen(true)}><Plus className="h-3.5 w-3.5" /> Task</Button>
          </>
        } />

      {/* summary strip */}
      <div className="card mb-4 flex flex-wrap items-center gap-6 p-4">
        <Ring value={donePct} size={64} stroke={7} label="done" />
        <div>
          <p className="font-display text-[15px] font-bold text-ink">{view === "day" ? parseKey(selectedDate).toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" }) : view === "week" ? `Week of ${parseKey(weekDays[0]).toLocaleDateString(undefined, { month: "short", day: "numeric" })}` : monthStart.toLocaleDateString(undefined, { month: "long", year: "numeric" })}</p>
          <p className="text-[12.5px] text-ink3">{rangeTasks.filter((t) => !t.done).length} open · {rangeTasks.filter((t) => t.done).length} completed · {rangeTasks.reduce((a, t) => a + (t.done ? t.duration : 0), 0)} min done</p>
        </div>
        {view !== "day" && (
          <div className="ml-auto flex items-center gap-1.5">
            <button onClick={() => (view === "week" ? setWeekOffset((w) => w - 1) : shiftMonth(-1))} aria-label="Previous" className="rounded-lg border border-line p-2 text-ink2 transition-colors hover:bg-raised"><ChevronLeft className="h-4 w-4" /></button>
            <Button variant="ghost" size="sm" onClick={() => { setWeekOffset(0); setSelectedDate(todayKey()); }}>Today</Button>
            <button onClick={() => (view === "week" ? setWeekOffset((w) => w + 1) : shiftMonth(1))} aria-label="Next" className="rounded-lg border border-line p-2 text-ink2 transition-colors hover:bg-raised"><ChevronRight className="h-4 w-4" /></button>
          </div>
        )}
      </div>

      {view === "week" && (
        <div className="grid gap-2 overflow-x-auto pb-2 md:grid-cols-7 md:overflow-visible">
          {weekDays.map((day) => {
            const tasks = myTasks.filter((t) => t.date === day).sort((a, b) => a.title.localeCompare(b.title));
            const isToday = day === todayKey();
            return (
              <div key={day} className={cx("card min-w-[150px] p-2.5", isToday && "border-royal/50 ring-1 ring-royal/30")}>
                <button onClick={() => { setSelectedDate(day); setView("day"); }} className="mb-2 flex w-full items-baseline justify-between px-1">
                  <span className={cx("text-[11px] font-bold uppercase tracking-wider", isToday ? "text-royal" : "text-ink3")}>{parseKey(day).toLocaleDateString(undefined, { weekday: "short" })}</span>
                  <span className={cx("font-display text-[15px] font-bold", isToday ? "text-royal" : "text-ink")}>{parseKey(day).getDate()}</span>
                </button>
                <div className="space-y-1.5">
                  {tasks.map((t) => <TaskChip key={t.id} task={t} onEdit={() => setEditing(t)} onDelete={() => setToDelete(t)} />)}
                  {tasks.length === 0 && <p className="px-1 py-3 text-center text-[10.5px] font-semibold text-ink3/70">—</p>}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {view === "day" && (
        <div className="card p-4">
          <div className="mb-3 flex items-center gap-2">
            <button onClick={() => setSelectedDate(addDaysKey(selectedDate, -1))} aria-label="Previous day" className="rounded-lg border border-line p-1.5 text-ink2 hover:bg-raised"><ChevronLeft className="h-4 w-4" /></button>
            <button onClick={() => setSelectedDate(addDaysKey(selectedDate, 1))} aria-label="Next day" className="rounded-lg border border-line p-1.5 text-ink2 hover:bg-raised"><ChevronRight className="h-4 w-4" /></button>
          </div>
          {rangeTasks.length === 0 ? (
            <EmptyState icon={<CalendarDays className="h-6 w-6" />} title="A free day" body="No tasks scheduled — add one, or let the AI plan your week."
              action={<Button size="sm" onClick={() => setCreateOpen(true)}><Plus className="h-4 w-4" /> Add task</Button>} />
          ) : (
            <div className="space-y-2">
              {rangeTasks.map((t) => (
                <TaskRow key={t.id} task={t} onEdit={() => setEditing(t)} onDelete={() => setToDelete(t)} />
              ))}
            </div>
          )}
        </div>
      )}

      {view === "month" && (
        <div className="card p-4">
          <div className="grid grid-cols-7 gap-1.5">
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
              <p key={d} className="pb-1 text-center text-[11px] font-bold uppercase tracking-wider text-ink3">{d}</p>
            ))}
            {[...Array((monthStart.getDay() + 6) % 7)].map((_, i) => <span key={`e${i}`} />)}
            {[...Array(new Date(monthStart.getFullYear(), monthStart.getMonth() + 1, 0).getDate())].map((_, i) => {
              const key = dateKey(new Date(monthStart.getFullYear(), monthStart.getMonth(), i + 1));
              const tasks = myTasks.filter((t) => t.date === key);
              const isToday = key === todayKey();
              return (
                <button key={key} onClick={() => { setSelectedDate(key); setView("day"); }}
                  className={cx("flex min-h-[54px] flex-col items-center gap-1 rounded-xl border p-1.5 transition-colors", isToday ? "border-royal/60 bg-royalsoft/50" : "border-linesoft hover:bg-raised")}>
                  <span className={cx("font-display text-[13px] font-bold", isToday ? "text-royal" : "text-ink2")}>{i + 1}</span>
                  <span className="flex flex-wrap justify-center gap-0.5">
                    {tasks.slice(0, 4).map((t) => <span key={t.id} className={cx("h-1.5 w-1.5 rounded-full", t.done ? "bg-emerald-500" : "bg-royal")} />)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <TaskModal open={createOpen || !!editing} task={editing} defaultDate={view === "day" ? selectedDate : weekDays[0]} onClose={() => { setCreateOpen(false); setEditing(null); }} />
      <AiPlanModal open={aiOpen} onClose={() => setAiOpen(false)} />
      <ConfirmModal open={!!toDelete} onClose={() => setToDelete(null)} title="Delete task?" body={`“${toDelete?.title}” will be removed from your plan.`}
        onConfirm={() => { if (toDelete) { s.deleteTask(toDelete.id); s.toast("info", "Task deleted"); } }} />
    </div>
  );

  function shiftMonth(dir: number) {
    const d = parseKey(selectedDate);
    setSelectedDate(dateKey(new Date(d.getFullYear(), d.getMonth() + dir, 1)));
  }
}

function TaskChip({ task, onEdit, onDelete }: { task: Task; onEdit: () => void; onDelete: () => void }) {
  const updateTask = useStore((s) => s.updateTask);
  const meta = TYPE_META[task.type];
  return (
    <div className={cx("group/chip rounded-lg border border-linesoft p-2 transition-colors hover:border-royal/30", task.done && "opacity-50")}>
      <div className="flex items-start gap-1.5">
        <button onClick={() => updateTask(task.id, { done: !task.done })} role="checkbox" aria-checked={task.done} aria-label="Toggle done"
          className={cx("mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors", task.done ? "grad-primary border-transparent text-white" : "border-line hover:border-royal")}>
          {task.done && <Check className="h-2.5 w-2.5" />}
        </button>
        <div className="min-w-0 flex-1">
          <p className={cx("text-[11.5px] font-bold leading-tight", task.done ? "text-ink3 line-through" : "text-ink")}>{task.title}</p>
          <div className="mt-1 flex items-center gap-1">
            <span className={cx("rounded px-1.5 py-px text-[9.5px] font-bold uppercase", meta.cls)}>{meta.label}</span>
            <span className="text-[9.5px] font-bold text-ink3">{task.duration}m</span>
          </div>
        </div>
        <div className="flex shrink-0 flex-col gap-0.5 opacity-0 transition-opacity group-hover/chip:opacity-100">
          <button onClick={onEdit} aria-label="Edit task" className="rounded p-0.5 text-ink3 hover:text-royal"><PencilLine className="h-3 w-3" /></button>
          <button onClick={onDelete} aria-label="Delete task" className="rounded p-0.5 text-ink3 hover:text-rose-500"><Trash2 className="h-3 w-3" /></button>
        </div>
      </div>
    </div>
  );
}

function TaskRow({ task, onEdit, onDelete }: { task: Task; onEdit: () => void; onDelete: () => void }) {
  const updateTask = useStore((s) => s.updateTask);
  const meta = TYPE_META[task.type];
  const I = meta.icon;
  return (
    <motion.div layout className={cx("flex items-center gap-3 rounded-xl border border-linesoft p-3 transition-colors hover:border-royal/30", task.done && "opacity-55")}>
      <button onClick={() => updateTask(task.id, { done: !task.done })} role="checkbox" aria-checked={task.done} aria-label="Toggle done"
        className={cx("flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors", task.done ? "grad-primary border-transparent text-white" : "border-line hover:border-royal")}>
        {task.done && <Check className="h-3 w-3" />}
      </button>
      <span className={cx("rounded-lg p-2", meta.cls)}><I className="h-4 w-4" /></span>
      <div className="min-w-0 flex-1">
        <p className={cx("truncate text-[13.5px] font-bold", task.done ? "text-ink3 line-through" : "text-ink")}>{task.title}</p>
        <p className="text-[11.5px] text-ink3">{meta.label} · {task.duration} min</p>
      </div>
      <button onClick={onEdit} aria-label="Edit" className="rounded-lg p-2 text-ink3 hover:text-royal"><PencilLine className="h-4 w-4" /></button>
      <button onClick={onDelete} aria-label="Delete" className="rounded-lg p-2 text-ink3 hover:text-rose-500"><Trash2 className="h-4 w-4" /></button>
    </motion.div>
  );
}

function TaskModal({ open, task, defaultDate, onClose }: { open: boolean; task: Task | null; defaultDate: string; onClose: () => void }) {
  const me = useMe();
  const s = useStore();
  const [title, setTitle] = useState("");
  const [type, setType] = useState<TaskType>("study");
  const [date, setDate] = useState(defaultDate);
  const [duration, setDuration] = useState(45);
  const [courseId, setCourseId] = useState("");

  const save = () => {
    if (title.trim().length < 2) return s.toast("error", "Add a title");
    if (task) {
      s.updateTask(task.id, { title: title.trim(), type, date, duration, courseId: courseId || null });
      s.toast("success", "Task updated");
    } else {
      s.addTask({ title: title.trim(), type, date, duration, courseId: courseId || null, done: false });
      s.toast("success", "Task scheduled");
    }
    setTitle(""); onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title={task ? "Edit task" : "New task"}>
      <div className="space-y-4">
        <Field label="Title"><Input autoFocus value={task ? task.title : title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Review hash tables" /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Type">
            <Select value={task ? task.type : type} onChange={(e) => setType(e.target.value as TaskType)}>
              {(Object.keys(TYPE_META) as TaskType[]).map((t) => <option key={t} value={t}>{TYPE_META[t].label}</option>)}
            </Select>
          </Field>
          <Field label="Date"><Input type="date" value={task ? task.date : date} onChange={(e) => setDate(e.target.value)} /></Field>
          <Field label={`Duration — ${task ? task.duration : duration} min`}>
            <input type="range" min={10} max={180} step={5} value={task ? task.duration : duration} onChange={(e) => setDuration(+e.target.value)} className="w-full accent-[#4338CA]" aria-label="Duration" />
          </Field>
          <Field label="Course">
            <Select value={task ? task.courseId ?? "" : courseId} onChange={(e) => setCourseId(e.target.value)}>
              <option value="">None</option>
              {s.courses.filter((c) => c.userId === me?.id).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </Select>
          </Field>
        </div>
        <div className="flex justify-end gap-2"><Button variant="outline" onClick={onClose}>Cancel</Button><Button onClick={save}>{task ? "Save" : "Add task"}</Button></div>
      </div>
    </Modal>
  );
}

function AiPlanModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const me = useMe();
  const s = useStore();
  const courses = s.courses.filter((c) => c.userId === me?.id);
  const [selected, setSelected] = useState<string[]>([]);
  const [examDate, setExamDate] = useState(addDaysKey(todayKey(), 7));
  const [hours, setHours] = useState(2);
  const [difficulty, setDifficulty] = useState("Medium");
  const [busy, setBusy] = useState(false);

  const generate = async () => {
    if (selected.length === 0) return s.toast("error", "Pick at least one course");
    setBusy(true);
    const subjects = selected.map((id) => ({ id, name: courses.find((c) => c.id === id)?.name ?? "" }));
    const tasks = await generateStudyPlan({ subjects, examDate, hoursPerDay: hours, difficulty });
    tasks.forEach((t) => s.addTask(t));
    s.trackUsage("studyplan", tasks.length * 40);
    s.toast("success", `Plan created — ${tasks.length} sessions scheduled`, "Interleaved study, revision and quizzes up to your exam.");
    setBusy(false);
    setSelected([]);
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="AI study plan generator">
      <div className="space-y-4">
        <div>
          <p className="mb-1.5 text-[13px] font-semibold text-ink2">Courses to include</p>
          {courses.length === 0 && <p className="text-[13px] text-ink3">Add courses first (Courses page).</p>}
          <div className="flex flex-wrap gap-2">
            {courses.map((c) => (
              <button key={c.id} onClick={() => setSelected((sel) => (sel.includes(c.id) ? sel.filter((x) => x !== c.id) : [...sel, c.id]))}
                className={cx("rounded-full border px-3 py-1.5 text-[12.5px] font-bold transition-all", selected.includes(c.id) ? "border-transparent grad-primary text-white" : "border-line bg-surface text-ink2 hover:border-royal/40")}>
                {c.name}
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Exam date"><Input type="date" min={todayKey()} value={examDate} onChange={(e) => setExamDate(e.target.value)} /></Field>
          <Field label="Difficulty">
            <Select value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>{["Easy", "Medium", "Hard"].map((d) => <option key={d}>{d}</option>)}</Select>
          </Field>
        </div>
        <Field label={`Available study time — ${hours}h/day`}>
          <input type="range" min={1} max={6} value={hours} onChange={(e) => setHours(+e.target.value)} className="w-full accent-[#4338CA]" aria-label="Hours per day" />
        </Field>
        <Button className="w-full" onClick={generate} loading={busy}><Sparkles className="h-4 w-4" /> Generate plan</Button>
        <p className="text-[11.5px] leading-relaxed text-ink3">The AI interleaves subjects, schedules revision before the exam, and adds practice quizzes every third day. You can edit or reschedule anything afterwards.</p>
      </div>
    </Modal>
  );
}
