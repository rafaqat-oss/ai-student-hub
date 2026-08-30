import { Award, Flame, Pencil, Plus, Search, Star, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { useAcademy } from "../lib/academy";
import { CATALOG, CATEGORIES, INSTRUCTORS, catById, lessonCount, trendingScore, type CatalogCourse } from "../lib/catalog";
import { useStore } from "../lib/store";
import { cx, uid } from "../lib/utils";
import { Badge, Button, ConfirmModal, Field, Input, Modal, Select, Textarea } from "../components/ui";
import { CourseThumb, useVisibleCatalog } from "./Academy";

const STATUSES = ["published", "draft", "review", "archived"] as const;

export default function AdminAcademyTab() {
  const academy = useAcademy();
  const toast = useStore((s) => s.toast);
  const all = useVisibleCatalog();

  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");
  const [editing, setEditing] = useState<CatalogCourse | null>(null);
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState<CatalogCourse | null>(null);

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return allCourses(academy).filter((c) => {
      const st = academy.meta[c.id]?.status ?? "published";
      if (status !== "all" && st !== status) return false;
      if (needle && !`${c.title} ${c.code} ${catById(c.category).name}`.toLowerCase().includes(needle)) return false;
      return true;
    });
  }, [q, status, academy]);

  const enrollCount = (id: string) => academy.enrollments.filter((e) => e.courseId === id).length;
  const certCount = (id: string) => academy.certificates.filter((c) => c.courseId === id).length;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {[
          { label: "Catalog courses", value: all.length },
          { label: "Total enrollments", value: academy.enrollments.length },
          { label: "Certificates issued", value: academy.certificates.length },
          { label: "Quiz attempts", value: academy.quizAttempts.length },
        ].map((s) => (
          <div key={s.label} className="card p-4">
            <p className="text-[11px] font-bold uppercase tracking-wide text-ink3">{s.label}</p>
            <p className="mt-1 font-display text-[24px] font-bold text-ink">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="flex flex-wrap items-center gap-2 border-b border-line p-3.5">
          <div className="relative min-w-[200px] flex-1">
            <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink3" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search catalog…"
              className="h-9.5 w-full rounded-lg border border-line bg-surface pl-8.5 pr-3 text-[13px] text-ink placeholder:text-ink3 focus:border-royal focus:outline-none" />
          </div>
          <Select value={status} onChange={(e) => setStatus(e.target.value)} className="w-[150px]">
            <option value="all">All statuses</option>
            {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </Select>
          <Button size="sm" onClick={() => setCreating(true)}><Plus className="h-3.5 w-3.5" /> New course</Button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-[12.5px]">
            <thead>
              <tr className="border-b border-linesoft text-[10.5px] font-bold uppercase tracking-wider text-ink3">
                <th className="px-4 py-2.5">Course</th><th className="px-2 py-2.5">Status</th><th className="px-2 py-2.5">Price</th>
                <th className="px-2 py-2.5">Enrolled</th><th className="px-2 py-2.5">Certs</th><th className="px-2 py-2.5">Trending</th>
                <th className="px-2 py-2.5">Featured</th><th className="px-4 py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.slice(0, 40).map((c) => {
                const meta = academy.meta[c.id] ?? { status: "published" as const };
                const featured = meta.featured ?? false;
                const isCustom = academy.custom.some((x) => x.id === c.id);
                const score = Math.round(trendingScore(c, enrollCount(c.id), 0, featured, 0));
                return (
                  <tr key={c.id} className="border-b border-linesoft transition-colors last:border-0 hover:bg-raised">
                    <td className="px-4 py-2.5">
                      <div className="flex items-center gap-2.5">
                        <CourseThumb course={c} className="h-9 w-14 shrink-0 rounded-lg" />
                        <div className="min-w-0">
                          <p className="truncate font-bold text-ink">{c.title} {isCustom && <Badge tone="sky">custom</Badge>}</p>
                          <p className="text-[10.5px] font-semibold text-ink3">{c.code} · {catById(c.category).short} · {lessonCount(c)} lessons</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-2 py-2.5">
                      <select value={meta.status} aria-label={`Status for ${c.title}`}
                        onChange={(e) => { academy.setMeta(c.id, { status: e.target.value as (typeof STATUSES)[number] }); toast("success", `Status → ${e.target.value}`, c.title); }}
                        className={cx("rounded-lg border border-line bg-surface px-2 py-1 text-[11px] font-bold capitalize focus:outline-none",
                          meta.status === "published" ? "text-emerald-600" : meta.status === "archived" ? "text-ink3" : "text-amber-600")}>
                        {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </td>
                    <td className="px-2 py-2.5 font-mono font-bold text-ink">{c.price === 0 ? <Badge tone="green">Free</Badge> : `$${meta.price ?? c.price}`}</td>
                    <td className="px-2 py-2.5 font-mono font-semibold text-ink2">{enrollCount(c.id)}</td>
                    <td className="px-2 py-2.5 font-mono font-semibold text-ink2">{certCount(c.id)}</td>
                    <td className="px-2 py-2.5"><span className="inline-flex items-center gap-1 font-mono font-bold text-rose-500"><Flame className="h-3.5 w-3.5" /> {score}</span></td>
                    <td className="px-2 py-2.5">
                      <button onClick={() => { academy.setMeta(c.id, { featured: !featured }); toast("info", featured ? "Removed from featured" : "Course featured", c.title); }}
                        aria-label="Toggle featured" className={cx("rounded-lg border p-1.5 transition-colors", featured ? "border-amber-300 bg-amber-100 text-amber-600 dark:border-amber-500/40 dark:bg-amber-500/15" : "border-line bg-surface text-ink3 hover:text-ink")}>
                        <Star className={cx("h-3.5 w-3.5", featured && "fill-amber-400 text-amber-400")} />
                      </button>
                    </td>
                    <td className="px-4 py-2.5">
                      <div className="flex justify-end gap-1.5">
                        <button onClick={() => setEditing(c)} aria-label={`Edit ${c.title}`} className="rounded-lg border border-line p-1.5 text-ink3 transition-colors hover:border-royal/40 hover:text-royal"><Pencil className="h-3.5 w-3.5" /></button>
                        {isCustom && (
                          <button onClick={() => setDeleting(c)} aria-label={`Delete ${c.title}`} className="rounded-lg border border-line p-1.5 text-ink3 transition-colors hover:border-rose-300 hover:text-rose-500"><Trash2 className="h-3.5 w-3.5" /></button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {rows.length === 0 && <p className="px-4 py-10 text-center text-[13px] text-ink3">No courses match your filters.</p>}
        <p className="border-t border-linesoft px-4 py-2.5 text-[11px] font-medium text-ink3">
          Draft and archived courses are hidden from students. Publish to make them visible. Status changes apply instantly (RLS-safe admin scope).
        </p>
      </div>

      <EditCourseModal course={editing} onClose={() => setEditing(null)} />
      <CreateCourseModal open={creating} onClose={() => setCreating(false)} />
      <ConfirmModal open={!!deleting} onClose={() => setDeleting(null)} title="Delete course?"
        body={`“${deleting?.title}” will be permanently removed from the catalog. Enrollments referencing it will show as unavailable.`}
        onConfirm={() => { if (deleting) { academy.removeCustom(deleting.id); toast("success", "Course deleted", deleting.title); } setDeleting(null); }} />
    </div>
  );
}

function allCourses(academy: { meta: Record<string, { status?: string }>; custom: CatalogCourse[] }): CatalogCourse[] {
  return [...academy.custom, ...CATALOG];
}

/* ---------------- edit modal ---------------- */

function EditCourseModal({ course, onClose }: { course: CatalogCourse | null; onClose: () => void }) {
  const academy = useAcademy();
  const toast = useStore((s) => s.toast);
  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("0");
  const [level, setLevel] = useState("Beginner");
  const [instructor, setInstructor] = useState("in-1");
  const [open, setOpen] = useState(false);

  // sync when opened
  if (course && !open) {
    setOpen(true);
    setTitle(course.title);
    setPrice(String(academy.meta[course.id]?.price ?? course.price));
    setLevel(course.level);
    setInstructor(course.instructorId);
  }
  if (!course && open) setOpen(false);

  if (!course) return null;
  const isCustom = academy.custom.some((c) => c.id === course.id);

  const save = () => {
    const p = Math.max(0, Math.round(Number(price) || 0));
    if (isCustom) {
      academy.addCustom({ ...course, title: title.trim() || course.title, price: p, level: level as CatalogCourse["level"], instructorId: instructor });
      academy.removeCustom(course.id);
    } else {
      academy.setMeta(course.id, { price: p });
    }
    toast("success", "Course updated", title.trim() || course.title);
    onClose();
    setOpen(false);
  };

  return (
    <Modal open={!!course} onClose={() => { onClose(); setOpen(false); }} title={`Edit — ${course.code}`}>
      <div className="space-y-3.5">
        <Field label="Title"><Input value={title} onChange={(e) => setTitle(e.target.value)} /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Price (0 = free)"><Input type="number" min={0} value={price} onChange={(e) => setPrice(e.target.value)} /></Field>
          <Field label="Level"><Select value={level} onChange={(e) => setLevel(e.target.value)}><option>Beginner</option><option>Intermediate</option><option>Advanced</option></Select></Field>
        </div>
        <Field label="Instructor">
          <Select value={instructor} onChange={(e) => setInstructor(e.target.value)}>
            {INSTRUCTORS.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}
          </Select>
        </Field>
        {!isCustom && <p className="rounded-lg bg-linesoft px-3 py-2 text-[11.5px] font-semibold text-ink3">Built-in catalog course: title/level edits apply to custom copies; price & status apply live.</p>}
        <div className="flex justify-end gap-2 pt-1">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={save}>Save changes</Button>
        </div>
      </div>
    </Modal>
  );
}

/* ---------------- create modal ---------------- */

function CreateCourseModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const academy = useAcademy();
  const toast = useStore((s) => s.toast);
  const [title, setTitle] = useState("");
  const [code, setCode] = useState("");
  const [category, setCategory] = useState("ai");
  const [level, setLevel] = useState("Beginner");
  const [price, setPrice] = useState("0");
  const [instructor, setInstructor] = useState("in-1");
  const [skills, setSkills] = useState("");
  const [desc, setDesc] = useState("");
  const [err, setErr] = useState<string | null>(null);

  const create = () => {
    setErr(null);
    if (title.trim().length < 4) return setErr("Course title must be at least 4 characters.");
    if (code.trim().length < 2) return setErr("Course code required (e.g. AI900).");
    const skillList = skills.split(",").map((x) => x.trim()).filter(Boolean).slice(0, 8);
    if (skillList.length < 3) return setErr("Add at least 3 skills, separated by commas.");
    const id = `custom-${uid().slice(0, 8)}`;
    const course: CatalogCourse = {
      id, title: title.trim(), code: code.trim().toUpperCase(), category, level: level as CatalogCourse["level"],
      price: Math.max(0, Math.round(Number(price) || 0)), rating: 0, ratingCount: 0, students: 0, hours: 3,
      tags: [catById(category).short.toLowerCase()], skills: skillList,
      about: desc.trim() || `A new course on ${title.trim()}. Curriculum is being authored — first lessons drop soon.`,
      learn: skillList.map((k) => `${k} — applied in guided exercises`),
      requirements: ["No prior experience needed", "A laptop with internet access"],
      faqs: [{ q: "Is there a certificate?", a: "Yes — pass the final assessment to earn a verified certificate." }],
      instructorId: instructor, createdAt: new Date().toISOString(), baseHeat: 40,
      modules: [
        { id: `${id}-m0`, title: "Getting started", lessons: skillList.slice(0, 3).map((sk, i) => ({ id: `${id}-m0-l${i}`, title: `${sk} — introduction`, minutes: 8, preview: i === 0, points: [`What ${sk.toLowerCase()} solves`, `Core building blocks of ${sk.toLowerCase()}`, `A worked example`, `Common pitfalls`] })) },
        { id: `${id}-m1`, title: "Going deeper", lessons: skillList.slice(3, 6).map((sk, i) => ({ id: `${id}-m1-l${i}`, title: `${sk} — in practice`, minutes: 10, points: [`Applying ${sk.toLowerCase()} step by step`, `Mental models experts use`, `Trade-offs and limits`, `Practice exercise`] })) },
        { id: `${id}-m2`, title: "Capstone", lessons: [{ id: `${id}-m2-l0`, title: `Capstone project — ${title.trim()}`, minutes: 15, points: ["Scope your project", "Build the core feature", "Review & polish", "Share your work"] }] },
      ],
    };
    academy.addCustom(course);
    academy.setMeta(id, { status: "review" });
    toast("success", "Course created (in review)", `${course.title} is visible in the admin catalog.`);
    setTitle(""); setCode(""); setSkills(""); setDesc(""); setPrice("0");
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="Create academy course">
      <div className="space-y-3.5">
        {err && <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-[12.5px] font-semibold text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">{err}</div>}
        <Field label="Course title"><Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Kubernetes for Beginners" /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Code"><Input value={code} onChange={(e) => setCode(e.target.value)} placeholder="K8S101" /></Field>
          <Field label="Category">
            <Select value={category} onChange={(e) => setCategory(e.target.value)}>
              {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </Select>
          </Field>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <Field label="Level"><Select value={level} onChange={(e) => setLevel(e.target.value)}><option>Beginner</option><option>Intermediate</option><option>Advanced</option></Select></Field>
          <Field label="Price ($)"><Input type="number" min={0} value={price} onChange={(e) => setPrice(e.target.value)} /></Field>
          <Field label="Instructor">
            <Select value={instructor} onChange={(e) => setInstructor(e.target.value)}>
              {INSTRUCTORS.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}
            </Select>
          </Field>
        </div>
        <Field label="Skills (comma separated, 3–8)"><Input value={skills} onChange={(e) => setSkills(e.target.value)} placeholder="Pods, Deployments, Services…" /></Field>
        <Field label="Description (optional)"><Textarea value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="What will students learn?" className="min-h-[70px]" /></Field>
        <p className="rounded-lg bg-linesoft px-3 py-2 text-[11.5px] font-semibold text-ink3">A 3-module curriculum scaffold is generated automatically — lessons, quizzes and resources included. Status starts as “review”.</p>
        <div className="flex justify-end gap-2 pt-1">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={create}><Plus className="h-4 w-4" /> Create course</Button>
        </div>
      </div>
    </Modal>
  );
}

export { Award };
