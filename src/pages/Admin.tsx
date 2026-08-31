import { motion } from "framer-motion";
import { Activity, AlertTriangle, BookOpen, CheckCircle2, Cpu, Crown, Flag, LogOut, PencilLine, Plus, Search, ShieldAlert, SlidersHorizontal, Trash2, TrendingUp, Users } from "lucide-react";
import { useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { StatCard } from "../components/layout";
import { Avatar, Badge, Button, ConfirmModal, EmptyState, Field, Input, Modal, PageHead, Select } from "../components/ui";
import { useMe, useStore, type Role, type User } from "../lib/store";
import { cx, fmtRelative } from "../lib/utils";

const TABS = [
  { key: "", label: "Overview", icon: TrendingUp },
  { key: "users", label: "Users", icon: Users },
  { key: "courses", label: "Courses", icon: BookOpen },
  { key: "content", label: "Content & Reports", icon: Flag },
  { key: "ai-usage", label: "AI Usage", icon: Cpu },
  { key: "settings", label: "System Settings", icon: SlidersHorizontal },
];

export default function Admin() {
  const location = useLocation();
  const navigate = useNavigate();
  const me = useMe();
  const active = location.pathname.split("/").pop() ?? "";
  const tab = TABS.some((t) => t.key === active) ? active : "";

  if (!me || (me.role !== "admin" && me.role !== "superadmin" && me.role !== "moderator")) {
    return (
      <EmptyState icon={<ShieldAlert className="h-6 w-6" />} title="Admins only" body="Your account doesn't have permission to view this area. Role checks are enforced on every request." />
    );
  }

  return (
    <div>
      <PageHead title={TABS.find((t) => t.key === tab)?.label ?? "Admin"} sub="Platform administration — actions are logged."
        right={<Badge tone="royal"><ShieldAlert className="h-3 w-3" /> {me.role}</Badge>} />
      <div className="mb-5 flex gap-1.5 overflow-x-auto pb-1">
        {TABS.map((t) => (
          <button key={t.key} onClick={() => navigate(t.key ? `/app/admin/${t.key}` : "/app/admin")}
            className={cx("flex shrink-0 items-center gap-2 rounded-xl border px-3.5 py-2 text-[12.5px] font-bold transition-all", tab === t.key ? "grad-primary border-transparent text-white shadow-md" : "border-line bg-surface text-ink2 hover:border-royal/40 hover:text-ink")}>
            <t.icon className="h-3.5 w-3.5" /> {t.label}
          </button>
        ))}
      </div>
      {tab === "" && <Overview />}
      {tab === "users" && <UsersTab />}
      {tab === "courses" && <CoursesTab />}
      {tab === "content" && <ContentTab />}
      {tab === "ai-usage" && <AiUsageTab />}
      {tab === "settings" && <SystemTab />}
    </div>
  );
}

/* ---------------- overview ---------------- */

function Overview() {
  const s = useStore();
  const now = Date.now();
  const growth = useMemo(() => [...Array(8)].map((_, i) => {
    const cutoff = now - (7 - i) * 7 * 86400000;
    return { week: `W${i + 1}`, users: s.users.filter((u) => +new Date(u.createdAt) <= cutoff).length };
  }), [s.users, now]);
  const aiByDay = useMemo(() => [...Array(7)].map((_, i) => {
    const dayStart = new Date(); dayStart.setHours(0, 0, 0, 0); dayStart.setDate(dayStart.getDate() - (6 - i));
    const dayEnd = +dayStart + 86400000;
    return { day: dayStart.toLocaleDateString(undefined, { weekday: "short" }), requests: s.usage.filter((u) => { const t = +new Date(u.createdAt); return t >= +dayStart && t < dayEnd; }).length };
  }), [s.usage]);
  const coursePop = useMemo(() => {
    const map = new Map<string, number>();
    s.courses.forEach((c) => map.set(c.name, (map.get(c.name) ?? 0) + 1));
    return [...map.entries()].map(([name, count]) => ({ name: name.slice(0, 14), count })).sort((a, b) => b.count - a.count).slice(0, 6);
  }, [s.courses]);

  const activeUsers = s.users.filter((u) => now - +new Date(u.lastActive) < 7 * 86400000).length;
  const newRegs = s.users.filter((u) => now - +new Date(u.createdAt) < 30 * 86400000).length;
  const tooltipStyle = { background: "var(--c-surface)", border: "1px solid var(--c-line)", borderRadius: 12, fontSize: 12, color: "var(--c-ink)" };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        <StatCard icon={Users} label="Total users" value={s.users.length} sub={`${s.users.filter((u) => u.role === "student").length} students`} />
        <StatCard icon={Activity} label="Active (7d)" value={activeUsers} sub="last login < 7 days" tone="green" delay={0.04} />
        <StatCard icon={Cpu} label="AI requests" value={s.usage.length} sub="all time" tone="violet" delay={0.08} />
        <StatCard icon={Plus} label="New (30d)" value={newRegs} sub="registrations" delay={0.12} />
        <StatCard icon={CheckCircle2} label="Quiz attempts" value={s.attempts.length} sub="all users" tone="green" delay={0.16} />
        <StatCard icon={BookOpen} label="Notes uploaded" value={s.notes.length} sub="all users" tone="amber" delay={0.2} />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="card p-5">
          <h3 className="font-display text-[15px] font-bold text-ink">User growth</h3>
          <p className="text-[12px] text-ink3">Cumulative registrations by week</p>
          <div className="mt-3 h-[190px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={growth} margin={{ top: 4, right: 4, left: -26, bottom: 0 }}>
                <defs><linearGradient id="ug" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#4338CA" stopOpacity={0.3} /><stop offset="100%" stopColor="#4338CA" stopOpacity={0.02} /></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--c-linesoft)" vertical={false} />
                <XAxis dataKey="week" tick={{ fontSize: 11, fill: "var(--c-ink3)" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "var(--c-ink3)" }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Area type="monotone" dataKey="users" stroke="#4338CA" strokeWidth={2.5} fill="url(#ug)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="card p-5">
          <h3 className="font-display text-[15px] font-bold text-ink">AI usage — last 7 days</h3>
          <p className="text-[12px] text-ink3">Requests across all users</p>
          <div className="mt-3 h-[190px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={aiByDay} margin={{ top: 4, right: 4, left: -26, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--c-linesoft)" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: "var(--c-ink3)" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "var(--c-ink3)" }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "var(--c-linesoft)" }} />
                <Bar dataKey="requests" radius={[6, 6, 0, 0]} fill="#7C3AED" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="card p-5 lg:col-span-2">
          <h3 className="font-display text-[15px] font-bold text-ink">Course popularity</h3>
          <div className="mt-3 flex flex-wrap gap-2">
            {coursePop.map((c, i) => (
              <div key={c.name} className="flex items-center gap-2.5 rounded-xl border border-linesoft bg-raised px-3.5 py-2.5">
                <span className="font-display text-[16px] font-bold text-royal">#{i + 1}</span>
                <div>
                  <p className="text-[12.5px] font-bold text-ink">{c.name}</p>
                  <p className="text-[10.5px] font-semibold text-ink3">{c.count} enrollment{c.count > 1 ? "s" : ""}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------- users ---------------- */

const ROLE_TONES: Record<Role, "royal" | "violet" | "sky" | "gray"> = { superadmin: "violet", admin: "royal", moderator: "sky", student: "gray" };

function UsersTab() {
  const me = useMe();
  const s = useStore();
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<User | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [toDelete, setToDelete] = useState<User | null>(null);
  const canManageRoles = me?.role === "superadmin" || me?.role === "admin";

  const users = s.users.filter((u) => (u.name + u.email).toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="card overflow-hidden">
      <div className="flex flex-wrap items-center gap-2 border-b border-line p-4">
        <div className="relative min-w-[200px] flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink3" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search users…" className="pl-9" />
        </div>
        <Button size="sm" onClick={() => setCreateOpen(true)}><Plus className="h-3.5 w-3.5" /> Create user</Button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-left">
          <thead>
            <tr className="border-b border-line text-[11px] font-bold uppercase tracking-wider text-ink3">
              <th className="px-4 py-3">User</th><th className="px-4 py-3">Role</th><th className="px-4 py-3">Plan</th>
              <th className="px-4 py-3">Joined</th><th className="px-4 py-3">Last active</th><th className="px-4 py-3">Status</th><th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-linesoft">
            {users.map((u) => (
              <tr key={u.id} className="transition-colors hover:bg-raised">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <Avatar name={u.name} color={u.color} src={u.avatar} size={34} />
                    <div>
                      <p className="text-[13px] font-bold text-ink">{u.name} {u.id === me?.id && <span className="text-[10.5px] text-ink3">(you)</span>}</p>
                      <p className="text-[11.5px] text-ink3">{u.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3"><Badge tone={ROLE_TONES[u.role]}>{u.role}</Badge></td>
                <td className="px-4 py-3">{u.plan === "premium" ? <Badge tone="violet"><Crown className="h-3 w-3" /> premium</Badge> : <Badge tone="gray">free</Badge>}</td>
                <td className="px-4 py-3 text-[12px] font-semibold text-ink2">{fmtRelative(u.createdAt)}</td>
                <td className="px-4 py-3 text-[12px] font-semibold text-ink2">{fmtRelative(u.lastActive)}</td>
                <td className="px-4 py-3">
                  <button onClick={() => { s.adminUpdateUser(u.id, { active: !u.active }, me!.name); s.toast("info", u.active ? "User deactivated" : "User reactivated", u.email); }}
                    className={cx("rounded-full px-2.5 py-1 text-[11px] font-bold transition-colors", u.active ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300" : "bg-rose-100 text-rose-700 hover:bg-rose-200 dark:bg-rose-500/15 dark:text-rose-300")}>
                    {u.active ? "active" : "deactivated"}
                  </button>
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-1">
                    <button onClick={() => setEditing(u)} aria-label={`Edit ${u.name}`} className="rounded-lg p-2 text-ink3 hover:text-royal"><PencilLine className="h-4 w-4" /></button>
                    {u.id !== me?.id && (
                      <button onClick={() => setToDelete(u)} aria-label={`Delete ${u.name}`} className="rounded-lg p-2 text-ink3 hover:text-rose-500"><Trash2 className="h-4 w-4" /></button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <UserModal editing={editing} create={createOpen} canManageRoles={canManageRoles} onClose={() => { setEditing(null); setCreateOpen(false); }} actorName={me?.name ?? "Admin"} />
      <ConfirmModal open={!!toDelete} onClose={() => setToDelete(null)} title="Delete user?"
        body={`${toDelete?.name}'s account and all their notes, quizzes, cards and conversations will be permanently removed.`}
        onConfirm={() => { if (toDelete) { s.adminDeleteUser(toDelete.id, me!.name); s.toast("info", "User deleted"); } }} />
    </div>
  );
}

function UserModal({ editing, create, canManageRoles, onClose, actorName }: { editing: User | null; create: boolean; canManageRoles: boolean; onClose: () => void; actorName: string }) {
  const s = useStore();
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "student" as Role });
  const [error, setError] = useState<string | null>(null);
  const open = !!editing || create;

  const save = () => {
    if (editing) {
      const patch: Partial<User> = { name: form.name.trim() || editing.name, email: form.email.trim() || editing.email };
      if (canManageRoles) patch.role = form.role;
      s.adminUpdateUser(editing.id, patch, actorName);
      s.toast("success", "User updated");
      setError(null);
      onClose();
      return;
    }
    const err = s.adminAddUser(form, actorName);
    if (err) return setError(err);
    s.toast("success", "User created", form.email);
    setForm({ name: "", email: "", password: "", role: "student" });
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title={editing ? `Edit ${editing.name}` : "Create user"}>
      <div className="space-y-4">
        {error && <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-[13px] font-semibold text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">{error}</div>}
        <Field label="Name"><Input value={editing ? (form.name || editing.name) : form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="Full name" /></Field>
        <Field label="Email"><Input value={editing ? (form.email || editing.email) : form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} placeholder="user@university.edu" /></Field>
        {!editing && <Field label="Temporary password" hint="They'll be asked to change it at first login"><Input value={form.password} onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))} /></Field>}
        <Field label="Role" hint={!canManageRoles ? "Only admins/superadmins can change roles" : undefined}>
          <Select disabled={!canManageRoles} value={editing ? editing.role : form.role} onChange={(e) => setForm((f) => ({ ...f, role: e.target.value as Role }))}>
            <option value="student">Student</option>
            <option value="moderator">Moderator</option>
            {canManageRoles && <option value="admin">Admin</option>}
            {canManageRoles && <option value="superadmin">Super Admin</option>}
          </Select>
        </Field>
        <div className="flex justify-end gap-2"><Button variant="outline" onClick={onClose}>Cancel</Button><Button onClick={save}>{editing ? "Save" : "Create user"}</Button></div>
      </div>
    </Modal>
  );
}

/* ---------------- courses ---------------- */

function CoursesTab() {
  const me = useMe();
  const s = useStore();
  const [toDelete, setToDelete] = useState<string | null>(null);
  return (
    <div className="card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-left">
          <thead>
            <tr className="border-b border-line text-[11px] font-bold uppercase tracking-wider text-ink3">
              <th className="px-4 py-3">Course</th><th className="px-4 py-3">Owner</th><th className="px-4 py-3">Semester</th><th className="px-4 py-3">Created</th><th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-linesoft">
            {s.courses.map((c) => {
              const owner = s.users.find((u) => u.id === c.userId);
              return (
                <tr key={c.id} className="hover:bg-raised">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <span className="h-3 w-3 rounded-full" style={{ background: c.color }} />
                      <div>
                        <p className="text-[13px] font-bold text-ink">{c.name}</p>
                        <p className="text-[11px] text-ink3">{c.code} · {c.instructor || "—"}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-[12.5px] font-semibold text-ink2">{owner?.name ?? "—"}</td>
                  <td className="px-4 py-3 text-[12.5px] font-semibold text-ink2">{c.semester}</td>
                  <td className="px-4 py-3 text-[12.5px] font-semibold text-ink2">{fmtRelative(c.createdAt)}</td>
                  <td className="px-4 py-3 text-right">
                    <button onClick={() => setToDelete(c.id)} aria-label="Delete course" className="rounded-lg p-2 text-ink3 hover:text-rose-500"><Trash2 className="h-4 w-4" /></button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <ConfirmModal open={!!toDelete} onClose={() => setToDelete(null)} title="Delete course?" body="This removes the course for its owner."
        onConfirm={() => { if (toDelete) { s.adminDeleteCourse(toDelete, me!.name); s.toast("info", "Course deleted"); } }} />
    </div>
  );
}

/* ---------------- content & reports ---------------- */

function ContentTab() {
  const me = useMe();
  const s = useStore();
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="card">
        <div className="flex items-center gap-2 border-b border-line px-5 py-3.5">
          <Flag className="h-4 w-4 text-rose-500" />
          <h3 className="font-display text-[14px] font-bold text-ink">Reported content</h3>
          <Badge tone="red">{s.reports.filter((r) => r.status === "open").length} open</Badge>
        </div>
        <div className="divide-y divide-linesoft">
          {s.reports.length === 0 && <p className="px-5 py-8 text-center text-[13px] text-ink3">No reports. Community content is clean.</p>}
          {s.reports.map((r) => {
            const reporter = s.users.find((u) => u.id === r.userId);
            return (
              <div key={r.id} className="px-5 py-4">
                <div className="flex items-center justify-between gap-2">
                  <Badge tone={r.status === "open" ? "red" : r.status === "resolved" ? "green" : "gray"}>{r.status}</Badge>
                  <span className="text-[11px] font-semibold text-ink3">{fmtRelative(r.createdAt)} · by {reporter?.name ?? "unknown"}</span>
                </div>
                <p className="mt-2 text-[13px] font-bold text-ink">{r.type}</p>
                <p className="mt-0.5 text-[12.5px] leading-relaxed text-ink3">{r.detail}</p>
                {r.status === "open" && (
                  <div className="mt-3 flex gap-2">
                    <Button size="sm" variant="secondary" onClick={() => { s.adminSetReport(r.id, "resolved", me!.name); s.toast("success", "Report resolved"); }}><CheckCircle2 className="h-3.5 w-3.5" /> Resolve</Button>
                    <Button size="sm" variant="outline" onClick={() => { s.adminSetReport(r.id, "dismissed", me!.name); s.toast("info", "Report dismissed"); }}>Dismiss</Button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
      <div className="card">
        <div className="flex items-center gap-2 border-b border-line px-5 py-3.5">
          <Activity className="h-4 w-4 text-royal" />
          <h3 className="font-display text-[14px] font-bold text-ink">System logs</h3>
        </div>
        <div className="divide-y divide-linesoft">
          {s.logs.slice(0, 10).map((l) => (
            <div key={l.id} className="flex items-center gap-3 px-5 py-3">
              <span className="rounded-lg bg-linesoft p-1.5 text-ink2"><Activity className="h-3.5 w-3.5" /></span>
              <div className="min-w-0 flex-1">
                <p className="text-[12.5px] font-bold text-ink">{l.action} <span className="font-medium text-ink3">— {l.target}</span></p>
                <p className="text-[11px] text-ink3">by {l.actor} · {fmtRelative(l.createdAt)}</p>
              </div>
            </div>
          ))}
          {s.logs.length === 0 && <p className="px-5 py-8 text-center text-[13px] text-ink3">No admin actions logged yet.</p>}
        </div>
      </div>
    </div>
  );
}

/* ---------------- AI usage ---------------- */

function AiUsageTab() {
  const s = useStore();
  const [kindFilter, setKindFilter] = useState("all");
  const kinds = [...new Set(s.usage.map((u) => u.kind))];
  const rows = s.usage.filter((u) => kindFilter === "all" || u.kind === kindFilter).slice(0, 40);
  const totalTokens = s.usage.reduce((a, b) => a + b.tokens, 0);
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-3">
        <StatCard icon={Cpu} label="Total requests" value={s.usage.length} sub="all time" />
        <StatCard icon={TrendingUp} label="Tokens processed" value={totalTokens.toLocaleString()} sub="estimated" tone="violet" delay={0.05} />
        <StatCard icon={AlertTriangle} label="Rate-limited" value={s.usage.filter((u) => u.status === "limited").length} sub="hits on daily caps" tone="amber" delay={0.1} />
      </div>
      <div className="card overflow-hidden">
        <div className="flex items-center gap-2 border-b border-line p-4">
          <Select value={kindFilter} onChange={(e) => setKindFilter(e.target.value)} className="h-9 w-44 text-[13px]">
            <option value="all">All types</option>
            {kinds.map((k) => <option key={k} value={k}>{k}</option>)}
          </Select>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-left">
            <thead>
              <tr className="border-b border-line text-[11px] font-bold uppercase tracking-wider text-ink3">
                <th className="px-4 py-3">User</th><th className="px-4 py-3">Type</th><th className="px-4 py-3">Tokens</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">When</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-linesoft">
              {rows.map((u) => {
                const user = s.users.find((x) => x.id === u.userId);
                return (
                  <tr key={u.id} className="hover:bg-raised">
                    <td className="px-4 py-2.5 text-[12.5px] font-bold text-ink">{user?.name ?? "Deleted user"}</td>
                    <td className="px-4 py-2.5"><Badge tone="violet">{u.kind}</Badge></td>
                    <td className="px-4 py-2.5 font-mono text-[12px] font-semibold text-ink2">{u.tokens.toLocaleString()}</td>
                    <td className="px-4 py-2.5"><Badge tone={u.status === "ok" ? "green" : u.status === "limited" ? "amber" : "red"}>{u.status}</Badge></td>
                    <td className="px-4 py-2.5 text-[12px] font-semibold text-ink2">{fmtRelative(u.createdAt)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* ---------------- system settings ---------------- */

function SystemTab() {
  const me = useMe();
  const s = useStore();
  const [freeLimit, setFreeLimit] = useState(s.plans.free.dailyLimit);
  const [premLimit, setPremLimit] = useState(s.plans.premium.dailyLimit);
  const canEdit = me?.role === "superadmin" || me?.role === "admin";
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="card p-5">
        <h3 className="font-display text-[15px] font-bold text-ink">Subscription plans</h3>
        <p className="text-[12.5px] text-ink3">Daily AI request limits per plan.</p>
        <div className="mt-4 space-y-4">
          <Field label={`Free plan — ${freeLimit} requests/day`}>
            <input type="range" min={5} max={100} value={freeLimit} onChange={(e) => setFreeLimit(+e.target.value)} disabled={!canEdit} className="w-full accent-[#4338CA]" aria-label="Free plan limit" />
          </Field>
          <Field label={`Premium plan — ${premLimit} requests/day`}>
            <input type="range" min={50} max={1000} step={10} value={premLimit} onChange={(e) => setPremLimit(+e.target.value)} disabled={!canEdit} className="w-full accent-[#7C3AED]" aria-label="Premium plan limit" />
          </Field>
          <Button disabled={!canEdit} onClick={() => { s.adminSetPlans({ free: { dailyLimit: freeLimit }, premium: { dailyLimit: premLimit } }, me!.name); s.toast("success", "Plan limits updated"); }}>
            Save limits
          </Button>
          {!canEdit && <p className="text-[12px] font-semibold text-amber-600 dark:text-amber-400">Moderators have read-only access to plan settings.</p>}
        </div>
      </div>
      <div className="card p-5">
        <h3 className="font-display text-[15px] font-bold text-ink">RBAC matrix</h3>
        <p className="text-[12.5px] text-ink3">Enforced server-side on every admin mutation (mirrored in this build's service layer).</p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[380px] text-left text-[12px]">
            <thead>
              <tr className="text-[10.5px] font-bold uppercase tracking-wider text-ink3">
                <th className="py-2 pr-3">Permission</th><th className="px-2 py-2">Student</th><th className="px-2 py-2">Moderator</th><th className="px-2 py-2">Admin</th><th className="px-2 py-2">Super</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-linesoft font-semibold text-ink2">
              {[
                ["Own data (RLS scoped)", "✓", "✓", "✓", "✓"],
                ["Resolve reports", "—", "✓", "✓", "✓"],
                ["Manage users", "—", "—", "✓", "✓"],
                ["Change plan limits", "—", "—", "✓", "✓"],
                ["Assign admin roles", "—", "—", "—", "✓"],
              ].map((row) => (
                <tr key={row[0]}>
                  <td className="py-2.5 pr-3 font-bold text-ink">{row[0]}</td>
                  {row.slice(1).map((v, i) => <td key={i} className={cx("px-2 py-2.5", v === "✓" ? "text-emerald-600 dark:text-emerald-400" : "text-ink3")}>{v}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
