import { motion } from "framer-motion";
import { BadgeCheck, Camera, ChevronRight, Crown, KeyRound, LogOut, MessageSquare, Monitor, Moon, RotateCcw, Search, ShieldCheck, Sparkles, Sun, Trash2, User as UserIcon, Zap } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Markdown } from "../components/markdown";
import { Avatar, Badge, Button, ConfirmModal, EmptyState, Field, Input, PageHead, Select, Switch, Textarea } from "../components/ui";
import { DIFFICULTIES, AI_STYLES, aiLimitFor, todayUsageCount, useMe, useSettings, useStore } from "../lib/store";
import { AVATAR_COLORS, cx, fmtRelative } from "../lib/utils";

/* ================= Profile ================= */

export function ProfilePage() {
  const me = useMe();
  const s = useStore();
  const [name, setName] = useState(me?.name ?? "");
  const [bio, setBio] = useState(me?.bio ?? "");
  const [university, setUniversity] = useState(me?.university ?? "");
  const [degree, setDegree] = useState(me?.degree ?? "");
  const [semester, setSemester] = useState(me?.semester ?? "");
  const [goals, setGoals] = useState(me?.goals ?? []);
  const [goalInput, setGoalInput] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  if (!me) return null;

  const stats = {
    notes: s.notes.filter((n) => n.userId === me.id).length,
    quizzes: s.attempts.filter((a) => a.userId === me.id).length,
    cards: s.cards.filter((c) => c.userId === me.id).length,
    streak: s.sessions.filter((x) => x.userId === me.id).length,
  };

  const save = () => {
    if (name.trim().length < 2) return s.toast("error", "Name too short");
    s.updateProfile({ name: name.trim(), bio, university, degree, semester, goals });
    s.toast("success", "Profile updated");
  };

  const uploadAvatar = (f: File | undefined) => {
    if (!f) return;
    if (!f.type.startsWith("image/")) return s.toast("error", "Choose an image file");
    if (f.size > 2 * 1024 * 1024) return s.toast("error", "Max avatar size is 2 MB");
    const reader = new FileReader();
    reader.onload = () => { s.updateProfile({ avatar: String(reader.result) }); s.toast("success", "Avatar updated"); };
    reader.readAsDataURL(f);
  };

  return (
    <div>
      <PageHead title="Profile" sub="How you appear across AI Student Hub." />
      <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="card h-fit p-6 text-center">
          <div className="relative mx-auto w-fit">
            <Avatar name={me.name} color={me.color} src={me.avatar} size={92} />
            <button onClick={() => fileRef.current?.click()} aria-label="Upload avatar"
              className="absolute -bottom-1 -right-1 rounded-full grad-primary p-2 text-white shadow-md transition-transform hover:scale-110">
              <Camera className="h-4 w-4" />
            </button>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => uploadAvatar(e.target.files?.[0])} />
          </div>
          <h2 className="mt-4 font-display text-[19px] font-bold text-ink">{me.name}</h2>
          <p className="text-[13px] text-ink3">{me.email}</p>
          <div className="mt-2.5 flex justify-center gap-1.5">
            <Badge tone={me.plan === "premium" ? "violet" : "gray"}>{me.plan === "premium" ? <><Crown className="h-3 w-3" /> Premium</> : "Free plan"}</Badge>
            {me.verified && <Badge tone="green"><BadgeCheck className="h-3 w-3" /> Verified</Badge>}
          </div>
          <p className="mt-3 text-[12px] text-ink3">Member since {fmtRelative(me.createdAt)}</p>
          <div className="mt-5 grid grid-cols-2 gap-2 border-t border-line pt-4 text-center">
            {[
              { label: "Notes", value: stats.notes },
              { label: "Quizzes", value: stats.quizzes },
              { label: "Cards", value: stats.cards },
              { label: "Sessions", value: stats.streak },
            ].map((x) => (
              <div key={x.label} className="rounded-xl bg-raised py-2.5">
                <p className="font-display text-[18px] font-bold text-ink">{x.value}</p>
                <p className="text-[10.5px] font-bold uppercase tracking-wide text-ink3">{x.label}</p>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.07 }} className="card space-y-4 p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Full name"><Input value={name} onChange={(e) => setName(e.target.value)} /></Field>
            <Field label="Email" hint="Email changes require re-verification in production"><Input value={me.email} disabled className="opacity-60" /></Field>
            <Field label="University"><Input value={university} onChange={(e) => setUniversity(e.target.value)} /></Field>
            <Field label="Degree"><Input value={degree} onChange={(e) => setDegree(e.target.value)} /></Field>
            <Field label="Semester">
              <Select value={semester} onChange={(e) => setSemester(e.target.value)}>
                <option value="">Select…</option>
                {["1st Semester", "2nd Semester", "3rd Semester", "4th Semester", "5th Semester", "6th Semester", "7th Semester", "8th Semester"].map((x) => <option key={x}>{x}</option>)}
              </Select>
            </Field>
            <div>
              <p className="mb-1.5 text-[13px] font-semibold text-ink2">Avatar color</p>
              <div className="flex flex-wrap gap-2 pt-1">
                {AVATAR_COLORS.map((c) => (
                  <button key={c} onClick={() => { s.updateProfile({ color: c }); s.toast("success", "Color updated"); }} aria-label={`Color ${c}`}
                    className={cx("h-7 w-7 rounded-full transition-transform hover:scale-110", me.color === c && "ring-2 ring-ink ring-offset-2 ring-offset-surface")} style={{ background: c }} />
                ))}
              </div>
            </div>
          </div>
          <Field label="Bio"><Textarea rows={3} value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Tell the AI what kind of learner you are…" /></Field>
          <div>
            <p className="mb-1.5 text-[13px] font-semibold text-ink2">Learning goals</p>
            <div className="flex gap-2">
              <Input value={goalInput} onChange={(e) => setGoalInput(e.target.value)} placeholder="e.g. Finish calculus revision by Friday"
                onKeyDown={(e) => { if (e.key === "Enter" && goalInput.trim()) { setGoals((g) => [...g, goalInput.trim()]); setGoalInput(""); } }} />
              <Button variant="secondary" onClick={() => { if (goalInput.trim()) { setGoals((g) => [...g, goalInput.trim()]); setGoalInput(""); } }}>Add</Button>
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              {goals.map((g) => (
                <span key={g} className="inline-flex items-center gap-1.5 rounded-full bg-royalsoft px-3 py-1.5 text-[12.5px] font-bold text-royal">
                  {g}
                  <button onClick={() => setGoals((arr) => arr.filter((x) => x !== g))} aria-label={`Remove ${g}`}><Trash2 className="h-3 w-3 opacity-60 hover:opacity-100" /></button>
                </span>
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-2 border-t border-line pt-4">
            <Button variant="outline" onClick={() => navigate("/app/settings")}>Go to Settings</Button>
            <Button onClick={save}>Save profile</Button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

/* ================= Settings ================= */

export function SettingsPage() {
  const me = useMe();
  const s = useStore();
  const settings = useSettings();
  const [section, setSection] = useState("account");
  const [oldPw, setOldPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [pwMsg, setPwMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [resetOpen, setResetOpen] = useState(false);
  const navigate = useNavigate();
  const used = todayUsageCount(s, me?.id ?? "");
  const limit = aiLimitFor(s, me);

  if (!me) return null;

  const sections = [
    { key: "account", label: "Account", icon: UserIcon },
    { key: "appearance", label: "Appearance", icon: Sun },
    { key: "notifications", label: "Notifications", icon: Zap },
    { key: "privacy", label: "Privacy", icon: ShieldCheck },
    { key: "ai", label: "AI Preferences", icon: Sparkles },
    { key: "security", label: "Security", icon: KeyRound },
  ];

  const changePw = () => {
    const err = s.changePassword(oldPw, newPw);
    if (err) return setPwMsg({ ok: false, text: err });
    setPwMsg({ ok: true, text: "Password changed successfully." });
    setOldPw(""); setNewPw("");
    s.toast("success", "Password updated");
  };

  return (
    <div>
      <PageHead title="Settings" sub="Tune the hub to the way you study." />
      <div className="grid gap-4 lg:grid-cols-[220px_1fr]">
        <div className="card h-fit p-2">
          {sections.map((sec) => (
            <button key={sec.key} onClick={() => setSection(sec.key)}
              className={cx("flex w-full items-center gap-2.5 rounded-[10px] px-3 py-2.5 text-[13px] font-bold transition-colors", section === sec.key ? "bg-royalsoft text-royal" : "text-ink2 hover:bg-linesoft hover:text-ink")}>
              <sec.icon className="h-4 w-4" /> {sec.label}
            </button>
          ))}
        </div>

        <div className="space-y-4">
          {section === "account" && (
            <>
              <SettingsCard title="Plan" body="Your current subscription and daily AI allowance.">
                <div className="flex flex-wrap items-center gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <Badge tone={me.plan === "premium" ? "violet" : "gray"}>{me.plan === "premium" ? "Premium" : "Free"}</Badge>
                      <span className="text-[12.5px] font-semibold text-ink3">{used}/{limit} AI requests used today</span>
                    </div>
                    <div className="mt-2 h-2 max-w-xs overflow-hidden rounded-full bg-linesoft">
                      <div className={cx("h-full", used / limit > 0.9 ? "bg-rose-500" : "grad-primary")} style={{ width: `${Math.min(100, (used / limit) * 100)}%` }} />
                    </div>
                  </div>
                  {me.plan === "free" ? (
                    <Button variant="violet" onClick={() => { s.upgradePlan(); s.toast("success", "Upgraded to Premium 🎉", "200 daily AI requests unlocked."); }}>
                      <Crown className="h-4 w-4" /> Upgrade — $6/mo
                    </Button>
                  ) : (
                    <Button variant="outline" onClick={() => { s.updateProfile({ plan: "free" }); s.toast("info", "Moved to Free plan"); }}>Downgrade</Button>
                  )}
                </div>
              </SettingsCard>
              <SettingsCard title="Danger zone" body="Wipe every course, note, quiz, card, plan and conversation in this workspace. Your account stays.">
                <Button variant="outline" onClick={() => setResetOpen(true)}>
                  <RotateCcw className="h-4 w-4" /> Reset workspace
                </Button>
              </SettingsCard>
              <SettingsCard title="Danger zone" body="Log out of this device.">
                <Button variant="danger" onClick={() => { s.logout(); navigate("/"); }}><LogOut className="h-4 w-4" /> Log out</Button>
              </SettingsCard>
            </>
          )}

          {section === "appearance" && (
            <SettingsCard title="Theme" body="Dark mode is fully designed — charts, chat and tables included.">
              <div className="grid gap-3 sm:grid-cols-3">
                {([
                  { v: "light" as const, label: "Light", icon: Sun },
                  { v: "dark" as const, label: "Dark", icon: Moon },
                  { v: "system" as const, label: "System", icon: Monitor },
                ]).map((t) => (
                  <button key={t.v} onClick={() => s.setSettings({ theme: t.v })}
                    className={cx("rounded-xl border-2 p-4 text-left transition-all", settings.theme === t.v ? "border-royal bg-royalsoft/50" : "border-line hover:border-royal/40")}>
                    <t.icon className={cx("h-5 w-5", settings.theme === t.v ? "text-royal" : "text-ink3")} />
                    <p className="mt-2 text-[13.5px] font-bold text-ink">{t.label}</p>
                    <p className="text-[11.5px] text-ink3">{t.v === "system" ? "Follows your OS" : `Always ${t.v}`}</p>
                  </button>
                ))}
              </div>
            </SettingsCard>
          )}

          {section === "notifications" && (
            <SettingsCard title="Notifications" body="Choose what reaches you.">
              <div className="space-y-4">
                <ToggleRow label="Assignment deadline reminders" desc="A day before and the morning of each deadline" value={settings.emailReminders} onChange={(v) => s.setSettings({ emailReminders: v })} />
                <ToggleRow label="Study reminders" desc="Keep your streak alive with gentle nudges" value={settings.pushReminders} onChange={(v) => s.setSettings({ pushReminders: v })} />
                <ToggleRow label="Weekly progress report" desc="A Sunday summary of your study analytics" value={settings.weeklyReport} onChange={(v) => s.setSettings({ weeklyReport: v })} />
              </div>
            </SettingsCard>
          )}

          {section === "privacy" && (
            <SettingsCard title="Privacy" body="Control what's visible to others.">
              <ToggleRow label="Share progress with study groups" desc="Let group members see your streak and quiz averages" value={settings.shareProgress} onChange={(v) => s.setSettings({ shareProgress: v })} />
              <p className="mt-4 rounded-xl bg-raised px-3.5 py-3 text-[12.5px] leading-relaxed text-ink3">
                Your notes, conversations and quiz history are scoped to your account with row-level security. In production, data export and full deletion are available under GDPR tooling.
              </p>
            </SettingsCard>
          )}

          {section === "ai" && (
            <SettingsCard title="AI preferences" body="Defaults applied to every new AI conversation.">
              <div className="grid gap-4 sm:grid-cols-3">
                <Field label="Default response style">
                  <Select value={settings.aiStyle} onChange={(e) => s.setSettings({ aiStyle: e.target.value })}>{AI_STYLES.map((x) => <option key={x}>{x}</option>)}</Select>
                </Field>
                <Field label="Default difficulty">
                  <Select value={settings.aiDifficulty} onChange={(e) => s.setSettings({ aiDifficulty: e.target.value })}>{DIFFICULTIES.map((x) => <option key={x}>{x}</option>)}</Select>
                </Field>
                <Field label="Preferred language">
                  <Select value={settings.language} onChange={(e) => s.setSettings({ language: e.target.value })}>{["English", "Urdu", "Arabic", "Spanish", "Chinese"].map((x) => <option key={x}>{x}</option>)}</Select>
                </Field>
              </div>
            </SettingsCard>
          )}

          {section === "security" && (
            <>
              <SettingsCard title="Change password" body="Use 8+ characters with at least one number.">
                <div className="max-w-sm space-y-3">
                  {pwMsg && <div className={cx("rounded-xl px-3.5 py-2.5 text-[13px] font-semibold", pwMsg.ok ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300" : "bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300")}>{pwMsg.text}</div>}
                  <Field label="Current password"><Input type="password" value={oldPw} onChange={(e) => setOldPw(e.target.value)} /></Field>
                  <Field label="New password"><Input type="password" value={newPw} onChange={(e) => setNewPw(e.target.value)} /></Field>
                  <Button onClick={changePw}><KeyRound className="h-4 w-4" /> Update password</Button>
                </div>
              </SettingsCard>
              <SettingsCard title="Active sessions" body="Devices currently signed in to your account.">
                <div className="divide-y divide-linesoft">
                  <div className="flex items-center gap-3 py-3">
                    <span className="rounded-lg bg-emerald-100 p-2 text-emerald-600 dark:bg-emerald-500/15"><Monitor className="h-4 w-4" /></span>
                    <div className="flex-1">
                      <p className="text-[13px] font-bold text-ink">This device — Chrome · {navigator.platform || "Web"}</p>
                      <p className="text-[11.5px] text-ink3">Active now</p>
                    </div>
                    <Badge tone="green">current</Badge>
                  </div>
                </div>
              </SettingsCard>
            </>
          )}
        </div>
      </div>
      <ConfirmModal open={resetOpen} onClose={() => setResetOpen(false)} title="Reset workspace?" body="All courses, notes, quizzes, flashcards, plans and conversations will be permanently deleted. Your account stays." onConfirm={() => s.resetDemo()} />
    </div>
  );
}

function SettingsCard({ title, body, children }: { title: string; body: string; children: React.ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="card p-5">
      <h3 className="font-display text-[15px] font-bold text-ink">{title}</h3>
      <p className="mt-0.5 text-[12.5px] text-ink3">{body}</p>
      <div className="mt-4">{children}</div>
    </motion.div>
  );
}

function ToggleRow({ label, desc, value, onChange }: { label: string; desc: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <p className="text-[13.5px] font-bold text-ink">{label}</p>
        <p className="text-[12px] text-ink3">{desc}</p>
      </div>
      <Switch checked={value} onChange={onChange} label={label} />
    </div>
  );
}

/* ================= AI Chat History ================= */

export function HistoryPage() {
  const me = useMe();
  const s = useStore();
  const [search, setSearch] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const [toDelete, setToDelete] = useState<string | null>(null);
  const navigate = useNavigate();

  const convos = useMemo(
    () => s.convos.filter((c) => c.userId === me?.id && c.title.toLowerCase().includes(search.toLowerCase())).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
    [s.convos, me, search]
  );

  return (
    <div>
      <PageHead title="AI Chat History" sub="Every conversation, searchable and resumable."
        right={<Button size="sm" onClick={() => navigate("/app/assistant")}><Sparkles className="h-3.5 w-3.5" /> New chat</Button>} />
      <div className="relative mb-4 max-w-sm">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink3" />
        <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search conversations…" className="pl-9" />
      </div>
      {convos.length === 0 ? (
        <EmptyState icon={<MessageSquare className="h-6 w-6" />} title="No conversations yet" body="Chat with the AI assistant and your history builds up here automatically."
          action={<Button onClick={() => navigate("/app/assistant")}>Start chatting</Button>} />
      ) : (
        <div className="card divide-y divide-linesoft">
          {convos.map((c) => {
            const msgs = s.messages.filter((m) => m.convoId === c.id);
            return (
              <div key={c.id} className="group px-5 py-3.5">
                <div className="flex items-center gap-3">
                  <button className="min-w-0 flex-1 text-left" onClick={() => setOpenId(openId === c.id ? null : c.id)}>
                    <p className="truncate text-[13.5px] font-bold text-ink group-hover:text-royal">{c.title}</p>
                    <p className="mt-0.5 text-[11.5px] text-ink3">{c.mode} · {c.subject} · {msgs.length} messages · {fmtRelative(c.updatedAt)}</p>
                  </button>
                  <Badge tone="violet">{c.style}</Badge>
                  <Button size="sm" variant="secondary" onClick={() => navigate(`/app/assistant?c=${c.id}`)}>Open <ChevronRight className="h-3.5 w-3.5" /></Button>
                  <button onClick={() => setToDelete(c.id)} aria-label="Delete conversation" className="rounded-lg p-2 text-ink3 opacity-0 transition-all hover:text-rose-500 group-hover:opacity-100">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                {openId === c.id && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="overflow-hidden">
                    <div className="mt-3 space-y-3 rounded-xl border border-line bg-raised p-4">
                      {msgs.map((m) => (
                        <div key={m.id} className={cx("flex gap-2.5", m.role === "user" && "flex-row-reverse")}>
                          <span className={cx("flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-[10px] font-bold text-white", m.role === "user" ? "" : "grad-primary")} style={m.role === "user" ? { background: me?.color } : undefined}>
                            {m.role === "user" ? "U" : <Sparkles className="h-3 w-3" />}
                          </span>
                          <div className={cx("max-w-[85%] rounded-xl px-3 py-2", m.role === "user" ? "grad-primary text-white" : "border border-line bg-surface")}>
                            {m.role === "user" ? <p className="text-[12.5px] font-medium leading-relaxed">{m.content}</p> : <Markdown content={m.content} />}
                          </div>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </div>
            );
          })}
        </div>
      )}
      <ConfirmModal open={!!toDelete} onClose={() => setToDelete(null)} title="Delete conversation?" body="The conversation and all its messages will be removed."
        onConfirm={() => { if (toDelete) { s.deleteConvo(toDelete); s.toast("info", "Conversation deleted"); } }} />
    </div>
  );
}
