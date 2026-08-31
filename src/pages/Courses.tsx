import { motion } from "framer-motion";
import { ArrowLeft, BarChart3, BookOpen, Brain, Calculator, ClipboardList, Code2, FlaskConical, Globe2, Layers, PencilLine, Plus, StickyNote, Trash2, TrendingUp } from "lucide-react";
import { useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Badge, Button, ConfirmModal, EmptyState, Field, Input, Modal, PageHead, ProgressBar, Ring, Select } from "../components/ui";
import { useMe, useStore, type Course } from "../lib/store";
import { COURSE_COLORS, cx, fmtRelative } from "../lib/utils";

const COURSE_ICONS: Record<string, typeof BookOpen> = {
  book: BookOpen, code: Code2, calculator: Calculator, brain: Brain, flask: FlaskConical, globe: Globe2, chart: BarChart3,
};

export default function CoursesPage() {
  const { courseId } = useParams();
  if (courseId) return <CourseDetail courseId={courseId} />;
  return <CourseGrid />;
}

function CourseGrid() {
  const me = useMe();
  const s = useStore();
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState<Course | null>(null);
  const [toDelete, setToDelete] = useState<Course | null>(null);
  const navigate = useNavigate();
  const mine = useMemo(() => s.courses.filter((c) => c.userId === me?.id), [s.courses, me]);

  return (
    <div>
      <PageHead title="Courses" sub="Everything organized around your semester." right={<Button onClick={() => setModal(true)}><Plus className="h-4 w-4" /> Add course</Button>} />
      {mine.length === 0 ? (
        <EmptyState icon={<BookOpen className="h-6 w-6" />} title="No courses yet" body="Add your semester's courses — notes, assignments, quizzes and flashcards all attach to them."
          action={<Button onClick={() => setModal(true)}><Plus className="h-4 w-4" /> Add your first course</Button>} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {mine.map((c, i) => {
            const Icon = COURSE_ICONS[c.icon] ?? BookOpen;
            const notes = s.notes.filter((n) => n.courseId === c.id).length;
            const tasks = s.tasks.filter((t) => t.courseId === c.id);
            const donePct = tasks.length ? (tasks.filter((t) => t.done).length / tasks.length) * 100 : 0;
            const attempts = s.attempts.filter((a) => a.subject.toLowerCase().includes(c.name.split(" ")[0].toLowerCase()));
            const avg = attempts.length ? Math.round(attempts.reduce((x, y) => x + y.percent, 0) / attempts.length) : null;
            return (
              <motion.div key={c.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} whileHover={{ y: -4 }}
                className="card group cursor-pointer overflow-hidden transition-shadow hover:shadow-xl" onClick={() => navigate(`/app/my-courses/${c.id}`)}>
                <div className="h-2" style={{ background: c.color }} />
                <div className="p-5">
                  <div className="flex items-start justify-between">
                    <span className="rounded-xl p-2.5" style={{ background: c.color + "1f", color: c.color }}><Icon className="h-5 w-5" /></span>
                    <div className="flex gap-0.5 opacity-0 transition-opacity group-hover:opacity-100" onClick={(e) => e.stopPropagation()}>
                      <button onClick={() => setEditing(c)} aria-label="Edit course" className="rounded-lg p-1.5 text-ink3 hover:text-royal"><PencilLine className="h-4 w-4" /></button>
                      <button onClick={() => setToDelete(c)} aria-label="Delete course" className="rounded-lg p-1.5 text-ink3 hover:text-rose-500"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </div>
                  <h3 className="mt-3 font-display text-[16px] font-bold text-ink group-hover:text-royal">{c.name}</h3>
                  <p className="text-[12px] font-semibold text-ink3">{c.code} · {c.instructor || c.semester}</p>
                  <div className="mt-4 flex items-center gap-2 text-[11.5px] font-bold text-ink3">
                    <span className="inline-flex items-center gap-1"><StickyNote className="h-3.5 w-3.5" /> {notes} notes</span>
                    <span className="inline-flex items-center gap-1"><Layers className="h-3.5 w-3.5" /> {s.cards.filter((f) => f.courseId === c.id).length} cards</span>
                    {avg !== null && <span className="inline-flex items-center gap-1"><TrendingUp className="h-3.5 w-3.5" /> {avg}% avg</span>}
                  </div>
                  <ProgressBar value={donePct} className="mt-3 h-1.5" tone="royal" />
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
      <CourseModal open={modal || !!editing} course={editing} onClose={() => { setModal(false); setEditing(null); }} />
      <ConfirmModal open={!!toDelete} onClose={() => setToDelete(null)} title="Delete course?"
        body={`“${toDelete?.name}” will be removed. Its notes and cards stay, but become unlinked.`}
        onConfirm={() => { if (toDelete) { s.deleteCourse(toDelete.id); s.toast("info", "Course deleted"); } }} />
    </div>
  );
}

function CourseModal({ open, course, onClose }: { open: boolean; course: Course | null; onClose: () => void }) {
  const s = useStore();
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [instructor, setInstructor] = useState("");
  const [semester, setSemester] = useState("");
  const [color, setColor] = useState(COURSE_COLORS[0]);
  const [icon, setIcon] = useState("book");

  const save = () => {
    if (name.trim().length < 2) return s.toast("error", "Course name required");
    if (course) {
      s.updateCourse(course.id, { name: name.trim(), code: code.trim().toUpperCase(), instructor: instructor.trim(), semester: semester.trim(), color, icon });
      s.toast("success", "Course updated");
    } else {
      s.addCourse({ name: name.trim(), code: code.trim().toUpperCase() || "GEN101", instructor: instructor.trim(), semester: semester.trim() || "—", color, icon });
      s.toast("success", "Course added", "It now appears across Notes, Quizzes, Planner and Flashcards.");
    }
    setName(""); setCode(""); setInstructor(""); setSemester(""); onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title={course ? "Edit course" : "Add course"}>
      <div className="space-y-4">
        <Field label="Course name"><Input autoFocus value={course ? course.name : name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Data Structures" /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Course code"><Input value={course ? course.code : code} onChange={(e) => setCode(e.target.value)} placeholder="CS201" /></Field>
          <Field label="Semester"><Input value={course ? course.semester : semester} onChange={(e) => setSemester(e.target.value)} placeholder="4th Semester" /></Field>
        </div>
        <Field label="Instructor"><Input value={course ? course.instructor : instructor} onChange={(e) => setInstructor(e.target.value)} placeholder="Prof. …" /></Field>
        <div>
          <p className="mb-1.5 text-[13px] font-semibold text-ink2">Color</p>
          <div className="flex gap-2">
            {COURSE_COLORS.map((c) => (
              <button key={c} onClick={() => setColor(c)} aria-label={`Color ${c}`}
                className={cx("h-8 w-8 rounded-full transition-transform", (course ? course.color : color) === c && "scale-110 ring-2 ring-ink ring-offset-2 ring-offset-surface")} style={{ background: c }} />
            ))}
          </div>
        </div>
        <div>
          <p className="mb-1.5 text-[13px] font-semibold text-ink2">Icon</p>
          <div className="flex gap-2">
            {Object.entries(COURSE_ICONS).map(([key, I]) => (
              <button key={key} onClick={() => setIcon(key)} aria-label={`Icon ${key}`}
                className={cx("rounded-xl border p-2.5 transition-colors", (course ? course.icon : icon) === key ? "border-royal bg-royalsoft text-royal" : "border-line text-ink3 hover:text-ink")}>
                <I className="h-4 w-4" />
              </button>
            ))}
          </div>
        </div>
        <div className="flex justify-end gap-2"><Button variant="outline" onClick={onClose}>Cancel</Button><Button onClick={save}>{course ? "Save" : "Add course"}</Button></div>
      </div>
    </Modal>
  );
}

/* ---------------- course detail ---------------- */

function CourseDetail({ courseId }: { courseId: string }) {
  const me = useMe();
  const s = useStore();
  const navigate = useNavigate();
  const course = s.courses.find((c) => c.id === courseId);
  const [tab, setTab] = useState<"overview" | "notes" | "assignments" | "cards">("overview");

  const data = useMemo(() => {
    const notes = s.notes.filter((n) => n.courseId === courseId);
    const assignments = s.assignments.filter((a) => a.courseId === courseId);
    const cards = s.cards.filter((c) => c.courseId === courseId);
    const tasks = s.tasks.filter((t) => t.courseId === courseId);
    const quizzes = s.quizzes.filter((q) => q.subject.toLowerCase().includes((course?.name ?? "").split(" ")[0].toLowerCase()));
    const attempts = s.attempts.filter((a) => a.subject.toLowerCase().includes((course?.name ?? "").split(" ")[0].toLowerCase()));
    const sessions = s.sessions.filter((x) => x.courseId === courseId);
    return { notes, assignments, cards, tasks, quizzes, attempts, sessions };
  }, [s, courseId, course]);

  if (!course) {
    return <EmptyState icon={<BookOpen className="h-6 w-6" />} title="Course not found" body="It may have been deleted."
      action={<Link to="/app/my-courses"><Button variant="outline">Back to courses</Button></Link>} />;
  }

  const Icon = COURSE_ICONS[course.icon] ?? BookOpen;
  const donePct = data.tasks.length ? (data.tasks.filter((t) => t.done).length / data.tasks.length) * 100 : 0;
  const totalMin = data.sessions.reduce((a, b) => a + b.minutes, 0);

  return (
    <div>
      <button onClick={() => navigate("/app/my-courses")} className="mb-3 inline-flex items-center gap-1.5 text-[13px] font-bold text-ink3 transition-colors hover:text-royal">
        <ArrowLeft className="h-4 w-4" /> All courses
      </button>
      <div className="card overflow-hidden">
        <div className="h-2.5" style={{ background: course.color }} />
        <div className="flex flex-wrap items-center gap-4 p-5 sm:p-6">
          <span className="rounded-2xl p-3.5" style={{ background: course.color + "1f", color: course.color }}><Icon className="h-7 w-7" /></span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-[22px] font-bold tracking-tight text-ink">{course.name}</h1>
              <Badge tone="royal">{course.code}</Badge>
            </div>
            <p className="mt-0.5 text-[13px] text-ink3">{course.instructor || "No instructor set"} · {course.semester} · added {fmtRelative(course.createdAt)}</p>
          </div>
          <div className="flex items-center gap-6">
            <div className="text-center"><p className="font-display text-[22px] font-bold text-ink">{data.notes.length}</p><p className="text-[11px] font-bold uppercase tracking-wide text-ink3">Notes</p></div>
            <div className="text-center"><p className="font-display text-[22px] font-bold text-ink">{data.cards.length}</p><p className="text-[11px] font-bold uppercase tracking-wide text-ink3">Cards</p></div>
            <div className="hidden text-center sm:block"><p className="font-display text-[22px] font-bold text-ink">{Math.round(totalMin / 6) / 10}h</p><p className="text-[11px] font-bold uppercase tracking-wide text-ink3">Studied</p></div>
          </div>
        </div>
        <div className="flex gap-1 border-t border-line px-4">
          {(["overview", "notes", "assignments", "cards"] as const).map((t) => (
            <button key={t} onClick={() => setTab(t)}
              className={cx("relative px-3.5 py-3 text-[13px] font-bold capitalize transition-colors", tab === t ? "text-royal" : "text-ink3 hover:text-ink")}>
              {t}
              {tab === t && <motion.span layoutId="course-tab" className="absolute inset-x-2 -bottom-px h-[2.5px] rounded-full grad-primary" />}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4">
        {tab === "overview" && (
          <div className="grid gap-4 lg:grid-cols-3">
            <div className="card flex items-center gap-5 p-5">
              <Ring value={donePct} size={84} label="tasks done" />
              <div>
                <p className="font-display text-[15px] font-bold text-ink">Course progress</p>
                <p className="mt-1 text-[12.5px] text-ink3">{data.tasks.filter((t) => t.done).length} of {data.tasks.length} planner tasks completed.</p>
              </div>
            </div>
            <div className="card p-5">
              <p className="font-display text-[15px] font-bold text-ink">Quiz performance</p>
              {data.attempts.length === 0 ? <p className="mt-2 text-[13px] text-ink3">No attempts yet for this course.</p> : (
                <div className="mt-3 space-y-2">
                  {data.attempts.slice(0, 3).map((a) => (
                    <div key={a.id}>
                      <div className="flex justify-between text-[12px] font-bold"><span className="truncate text-ink2">{a.quizTitle}</span><span className={a.percent >= 70 ? "text-emerald-600" : "text-amber-600"}>{a.percent}%</span></div>
                      <ProgressBar value={a.percent} className="mt-1 h-1.5" tone={a.percent >= 70 ? "green" : "amber"} />
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="card p-5">
              <p className="font-display text-[15px] font-bold text-ink">Quick actions</p>
              <div className="mt-3 grid gap-2">
                <Button size="sm" variant="secondary" onClick={() => navigate("/app/notes")}><StickyNote className="h-3.5 w-3.5" /> Course notes</Button>
                <Button size="sm" variant="secondary" onClick={() => navigate("/app/quiz")}><ClipboardList className="h-3.5 w-3.5" /> Generate a quiz</Button>
                <Button size="sm" variant="secondary" onClick={() => navigate("/app/flashcards")}><Layers className="h-3.5 w-3.5" /> Flashcard deck</Button>
              </div>
            </div>
            {data.assignments.filter((a) => a.status !== "completed").length > 0 && (
              <div className="card p-5 lg:col-span-3">
                <p className="font-display text-[15px] font-bold text-ink">Open assignments</p>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {data.assignments.filter((a) => a.status !== "completed").map((a) => (
                    <button key={a.id} onClick={() => navigate("/app/assignments")} className="flex items-center gap-3 rounded-xl border border-linesoft p-3 text-left transition-colors hover:border-royal/30 hover:bg-raised">
                      <Badge tone={priorityToneSafe(a.priority)}>{a.priority}</Badge>
                      <span className="min-w-0 flex-1 truncate text-[13px] font-bold text-ink">{a.title}</span>
                      <span className="text-[11px] font-semibold text-ink3">{new Date(a.dueDate).toLocaleDateString(undefined, { month: "short", day: "numeric" })}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
        {tab === "notes" && (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {data.notes.length === 0 && <div className="sm:col-span-2 lg:col-span-3"><EmptyState icon={<StickyNote className="h-6 w-6" />} title="No notes in this course" body="Create a note and link it to this course." action={<Button size="sm" onClick={() => navigate("/app/notes?new=1")}><Plus className="h-3.5 w-3.5" /> New note</Button>} /></div>}
            {data.notes.map((n) => (
              <button key={n.id} onClick={() => navigate("/app/notes")} className="card p-4 text-left transition-shadow hover:shadow-lg">
                <p className="font-display text-[14px] font-bold text-ink">{n.title}</p>
                <p className="mt-1 line-clamp-2 text-[12.5px] text-ink3">{n.content.replace(/[#*`>]/g, "").slice(0, 120)}</p>
                <p className="mt-2 text-[10.5px] font-bold text-ink3">{n.folder} · {fmtRelative(n.updatedAt)}</p>
              </button>
            ))}
          </div>
        )}
        {tab === "assignments" && (
          <div className="card divide-y divide-linesoft">
            {data.assignments.length === 0 && <div className="p-4"><EmptyState icon={<ClipboardList className="h-6 w-6" />} title="No assignments" body="Assignments linked to this course appear here." /></div>}
            {data.assignments.map((a) => (
              <div key={a.id} className="flex items-center gap-3 px-5 py-3.5">
                <Badge tone={priorityToneSafe(a.priority)}>{a.priority}</Badge>
                <span className="min-w-0 flex-1 truncate text-[13.5px] font-bold text-ink">{a.title}</span>
                <Badge tone={a.status === "completed" ? "green" : "gray"}>{a.status}</Badge>
                <span className="text-[11.5px] font-semibold text-ink3">{new Date(a.dueDate).toLocaleDateString(undefined, { month: "short", day: "numeric" })}</span>
              </div>
            ))}
          </div>
        )}
        {tab === "cards" && (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {data.cards.length === 0 && <div className="sm:col-span-2 lg:col-span-3"><EmptyState icon={<Layers className="h-6 w-6" />} title="No flashcards yet" body="Generate a deck for this course with AI." action={<Button size="sm" variant="violet" onClick={() => navigate("/app/flashcards")}>Open flashcards</Button>} /></div>}
            {data.cards.map((c) => (
              <div key={c.id} className="card p-4">
                <Badge tone={c.status === "known" ? "green" : c.status === "review" ? "amber" : c.status === "unknown" ? "red" : "gray"}>{c.status}</Badge>
                <p className="mt-2 text-[13.5px] font-bold text-ink">{c.front}</p>
                <p className="mt-1 line-clamp-2 text-[12.5px] text-ink3">{c.back}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function priorityToneSafe(p: string): "red" | "amber" | "sky" | "gray" {
  return p === "urgent" ? "red" : p === "high" ? "amber" : p === "medium" ? "sky" : "gray";
}
