import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Building2 as UniIcon, Check, ChevronRight, GraduationCap, Mail, ShieldCheck, Sparkles, Target } from "lucide-react";
import { useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Button, Field, Input, Logo, Modal } from "../components/ui";
import { useStore } from "../lib/store";
import { cx, isEmail, passwordIssues } from "../lib/utils";

const HERO_IMG = "https://image.qwenlm.ai/generated-images/7a63dba5-f0b7-40fc-8c35-c59c9cf75bac/_result.png";

function AuthFrame({ children, title, sub }: { children: React.ReactNode; title: string; sub: string }) {
  return (
    <div className="ambient flex min-h-screen bg-canvas">
      <div className="relative hidden w-[46%] overflow-hidden lg:block">
        <div className="grad-primary animate-grad absolute inset-0 opacity-95" />
        <div className="bg-grid absolute inset-0 opacity-25" />
        <div className="relative flex h-full flex-col justify-between p-10">
          <Link to="/"><Logo size={36} light /></Link>
          <div>
            <motion.img initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}
              src={HERO_IMG} alt="Student studying with AI companion" className="mx-auto w-full max-w-md rounded-3xl border border-white/20 shadow-2xl"
              onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
            <p className="mt-8 max-w-sm font-display text-2xl font-bold leading-snug text-white">“It's like having a patient tutor available at 2 a.m. before every exam.”</p>
            <p className="mt-3 text-sm font-semibold text-indigo-100/80">Sara Malik — Psychology, City College</p>
          </div>
          <div className="flex gap-6 text-indigo-100/85">
            <span className="text-[13px] font-semibold">48K+ students</span>
            <span className="text-[13px] font-semibold">4.9★ average rating</span>
            <span className="text-[13px] font-semibold">1.2M AI answers</span>
          </div>
        </div>
      </div>

      <div className="flex flex-1 items-center justify-center px-5 py-10">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }} className="w-full max-w-[440px]">
          <Link to="/" className="mb-6 inline-flex lg:hidden"><Logo size={32} /></Link>
          <div className="card p-7 sm:p-8">
            <h1 className="font-display text-[24px] font-bold tracking-tight text-ink">{title}</h1>
            <p className="mt-1.5 text-sm text-ink3">{sub}</p>
            <div className="mt-6">{children}</div>
          </div>
          <p className="mt-5 text-center text-[12px] text-ink3">Protected by row-level security · Your data stays yours</p>
        </motion.div>
      </div>
    </div>
  );
}

/* ---------------- main auth page ---------------- */

export default function AuthPage() {
  const [params] = useSearchParams();
  const mode = params.get("mode") ?? "login";
  if (mode === "signup") return <Signup />;
  if (mode === "forgot") return <Forgot />;
  if (mode === "reset") return <Reset />;
  return <Login />;
}

function Login() {
  const login = useStore((s) => s.login);
  const loginGoogle = useStore((s) => s.loginGoogle);
  const toast = useStore((s) => s.toast);
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [googleOpen, setGoogleOpen] = useState(false);
  const [gName, setGName] = useState("");
  const [gEmail, setGEmail] = useState("");
  const [gError, setGError] = useState<string | null>(null);

  const submitGoogle = (e: React.FormEvent) => {
    e.preventDefault();
    setGError(null);
    if (!isEmail(gEmail)) return setGError("Enter the email of your Google account.");
    if (gName.trim().length < 2) return setGError("Enter your full name.");
    const err = loginGoogle(gEmail, gName);
    if (err) return setGError(err);
    setGoogleOpen(false);
    toast("success", "Signed in with Google", "Your Google account is connected.");
    navigate("/app");
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!isEmail(email)) return setError("Please enter a valid email address.");
    if (!password) return setError("Please enter your password.");
    setBusy(true);
    await new Promise((r) => setTimeout(r, 500));
    const err = login(email, password, remember);
    setBusy(false);
    if (err) return setError(err);
    toast("success", "Welcome back!", "You're signed in.");
    navigate("/app");
  };

  return (
    <AuthFrame title="Welcome back" sub="Log in to continue your study streak.">
      <form onSubmit={submit} className="space-y-4" noValidate>
        {error && <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-[13px] font-semibold text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">{error}</div>}
        <Field label="Email"><Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@university.edu" autoComplete="email" /></Field>
        <Field label="Password"><Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" autoComplete="current-password" /></Field>
        <div className="flex items-center justify-between">
          <label className="flex cursor-pointer items-center gap-2 text-[13px] font-medium text-ink2">
            <button type="button" role="checkbox" aria-checked={remember} onClick={() => setRemember(!remember)}
              className={cx("flex h-[18px] w-[18px] items-center justify-center rounded-md border transition-colors", remember ? "grad-primary border-transparent text-white" : "border-line bg-surface")}>
              {remember && <Check className="h-3 w-3" />}
            </button>
            Remember me
          </label>
          <Link to="/auth?mode=forgot" className="text-[13px] font-semibold text-royal hover:underline">Forgot password?</Link>
        </div>
        <Button type="submit" size="lg" className="w-full" loading={busy}>Log in</Button>
        <div className="flex items-center gap-3 py-1">
          <span className="h-px flex-1 bg-line" /><span className="text-[11px] font-bold uppercase tracking-wider text-ink3">or</span><span className="h-px flex-1 bg-line" />
        </div>
        <Button type="button" variant="outline" size="lg" className="w-full" onClick={() => { setGError(null); setGoogleOpen(true); }}>
          <svg width="17" height="17" viewBox="0 0 24 24" aria-hidden><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z"/><path fill="#FBBC05" d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15A11 11 0 0 0 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/></svg>
          Continue with Google
        </Button>
      </form>
      <div className="mt-5 rounded-xl border border-dashed border-line bg-raised p-3.5">
        <p className="text-[12.5px] font-medium leading-relaxed text-ink2">
          <span className="font-bold text-ink">Fresh workspace.</span> No pre-made accounts — create one to get started.
          The very first account registered becomes the platform <span className="font-bold text-royal">Super Admin</span>.
        </p>
      </div>
      <p className="mt-5 text-center text-[13.5px] font-medium text-ink2">New here? <Link to="/auth?mode=signup" className="font-bold text-royal hover:underline">Create an account</Link></p>

      <Modal open={googleOpen} onClose={() => setGoogleOpen(false)} title="Choose a Google account">
        <p className="text-[13px] text-ink3">to continue to <span className="font-bold text-ink">AI Student Hub</span></p>
        <form onSubmit={submitGoogle} className="mt-4 space-y-3.5">
          {gError && <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-[13px] font-semibold text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">{gError}</div>}
          <Field label="Full name"><Input value={gName} onChange={(e) => setGName(e.target.value)} placeholder="Ayesha Khan" autoComplete="name" /></Field>
          <Field label="Google email"><Input type="email" value={gEmail} onChange={(e) => setGEmail(e.target.value)} placeholder="you@gmail.com" autoComplete="email" /></Field>
          <Button type="submit" size="lg" className="w-full">Continue</Button>
          <p className="text-center text-[11.5px] leading-relaxed text-ink3">OAuth consent is simulated locally — no password is requested, exactly like Google's account chooser.</p>
        </form>
      </Modal>
    </AuthFrame>
  );
}

function Signup() {
  const signup = useStore((s) => s.signup);
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "", university: "", degree: "", semester: "", terms: false });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const set = (k: string, v: string | boolean) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (form.name.trim().length < 2) errs.name = "Enter your full name.";
    if (!isEmail(form.email)) errs.email = "Enter a valid email address.";
    const pw = passwordIssues(form.password);
    if (pw) errs.password = pw;
    if (form.confirm !== form.password) errs.confirm = "Passwords don't match.";
    if (!form.terms) errs.terms = "Please accept the terms to continue.";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    await new Promise((r) => setTimeout(r, 600));
    const err = signup(form);
    setBusy(false);
    if (err) return setErrors({ email: err });
    navigate("/verify");
  };

  return (
    <AuthFrame title="Create your account" sub="Free forever plan · no credit card needed.">
      <form onSubmit={submit} className="space-y-3.5" noValidate>
        <Field label="Full name" error={errors.name}><Input value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="Rafaqat Khan" /></Field>
        <Field label="Email" error={errors.email}><Input type="email" value={form.email} onChange={(e) => set("email", e.target.value)} placeholder="you@university.edu" /></Field>
        <div className="grid gap-3.5 sm:grid-cols-2">
          <Field label="Password" error={errors.password} hint="8+ chars, letter & number"><Input type="password" value={form.password} onChange={(e) => set("password", e.target.value)} /></Field>
          <Field label="Confirm password" error={errors.confirm}><Input type="password" value={form.confirm} onChange={(e) => set("confirm", e.target.value)} /></Field>
        </div>
        <Field label="University"><Input value={form.university} onChange={(e) => set("university", e.target.value)} placeholder="National University of Sciences" /></Field>
        <div className="grid gap-3.5 sm:grid-cols-2">
          <Field label="Degree"><Input value={form.degree} onChange={(e) => set("degree", e.target.value)} placeholder="BS Computer Science" /></Field>
          <Field label="Semester">
            <select className="h-10 w-full rounded-[10px] border border-line bg-surface px-3 text-sm text-ink" value={form.semester} onChange={(e) => set("semester", e.target.value)}>
              <option value="">Select…</option>
              {["1st Semester", "2nd Semester", "3rd Semester", "4th Semester", "5th Semester", "6th Semester", "7th Semester", "8th Semester"].map((s) => <option key={s}>{s}</option>)}
            </select>
          </Field>
        </div>
        <div>
          <label className="flex cursor-pointer items-start gap-2.5 text-[13px] font-medium text-ink2">
            <button type="button" role="checkbox" aria-checked={form.terms} onClick={() => set("terms", !form.terms)}
              className={cx("mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-md border transition-colors", form.terms ? "grad-primary border-transparent text-white" : "border-line bg-surface")}>
              {form.terms && <Check className="h-3 w-3" />}
            </button>
            <span>I agree to the <button type="button" className="font-bold text-royal underline underline-offset-2">Terms of Service</button> and <button type="button" className="font-bold text-royal underline underline-offset-2">Privacy Policy</button>.</span>
          </label>
          {errors.terms && <p className="mt-1 text-xs font-medium text-rose-600">{errors.terms}</p>}
        </div>
        <Button type="submit" size="lg" className="w-full" loading={busy}>Create account <ArrowRight className="h-4 w-4" /></Button>
      </form>
      <p className="mt-5 text-center text-[13.5px] font-medium text-ink2">Already have an account? <Link to="/auth" className="font-bold text-royal hover:underline">Log in</Link></p>
    </AuthFrame>
  );
}

function Forgot() {
  const requestReset = useStore((s) => s.requestReset);
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!isEmail(email)) return setError("Enter a valid email address.");
    setBusy(true);
    await new Promise((r) => setTimeout(r, 600));
    const code = requestReset(email);
    setBusy(false);
    if (typeof code !== "string") return setError(code ?? "Something went wrong.");
    setSent(code);
  };

  return (
    <AuthFrame title="Reset your password" sub="We'll send a 6-digit code to your email.">
      {!sent ? (
        <form onSubmit={submit} className="space-y-4" noValidate>
          {error && <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-[13px] font-semibold text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">{error}</div>}
          <Field label="Email"><Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@university.edu" /></Field>
          <Button type="submit" size="lg" className="w-full" loading={busy}><Mail className="h-4 w-4" /> Send reset code</Button>
        </form>
      ) : (
        <div className="space-y-4">
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 dark:border-emerald-500/30 dark:bg-emerald-500/10">
            <p className="text-[13px] font-bold text-emerald-700 dark:text-emerald-300">Code sent to {email}</p>
            <p className="mt-1 text-xs text-emerald-700/80 dark:text-emerald-300/70">No email server in this environment — your code is <span className="font-mono text-[15px] font-bold">{sent}</span></p>
          </div>
          <Button size="lg" className="w-full" onClick={() => navigate(`/auth?mode=reset&email=${encodeURIComponent(email)}&code=${sent}`)}>Enter code <ArrowRight className="h-4 w-4" /></Button>
        </div>
      )}
      <p className="mt-5 text-center text-[13.5px] font-medium text-ink2"><Link to="/auth" className="inline-flex items-center gap-1 font-bold text-royal hover:underline"><ArrowLeft className="h-3.5 w-3.5" /> Back to login</Link></p>
    </AuthFrame>
  );
}

function Reset() {
  const [params] = useSearchParams();
  const resetPassword = useStore((s) => s.resetPassword);
  const toast = useStore((s) => s.toast);
  const navigate = useNavigate();
  const [code, setCode] = useState(params.get("code") ?? "");
  const [pw, setPw] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (pw !== confirm) return setError("Passwords don't match.");
    setBusy(true);
    await new Promise((r) => setTimeout(r, 500));
    const err = resetPassword(params.get("email") ?? "", code, pw);
    setBusy(false);
    if (err) return setError(err);
    toast("success", "Password updated", "Log in with your new password.");
    navigate("/auth");
  };

  return (
    <AuthFrame title="Choose a new password" sub={`Resetting the password for ${params.get("email") ?? "your account"}.`}>
      <form onSubmit={submit} className="space-y-4" noValidate>
        {error && <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-[13px] font-semibold text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">{error}</div>}
        <Field label="6-digit code"><Input value={code} onChange={(e) => setCode(e.target.value)} placeholder="123456" className="font-mono tracking-[0.3em]" /></Field>
        <Field label="New password" hint="8+ characters, with a letter and number"><Input type="password" value={pw} onChange={(e) => setPw(e.target.value)} /></Field>
        <Field label="Confirm new password"><Input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} /></Field>
        <Button type="submit" size="lg" className="w-full" loading={busy}>Update password</Button>
      </form>
    </AuthFrame>
  );
}

/* ---------------- email verification ---------------- */

export function VerifyScreen() {
  const markVerified = useStore((s) => s.markVerified);
  const me = useStore((s) => s.users.find((u) => u.id === s.sessionId));
  const logout = useStore((s) => s.logout);
  const navigate = useNavigate();
  return (
    <div className="ambient flex min-h-screen items-center justify-center bg-canvas px-5">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card w-full max-w-md p-8 text-center">
        <span className="mx-auto inline-flex rounded-2xl bg-royalsoft p-3.5 text-royal"><Mail className="h-7 w-7" /></span>
        <h1 className="mt-4 font-display text-[22px] font-bold text-ink">Check your inbox</h1>
        <p className="mt-2 text-sm leading-relaxed text-ink3">
          We sent a verification link to <span className="font-bold text-ink">{me?.email}</span>. Click it to activate your account.
        </p>
        <Button size="lg" className="mt-6 w-full" onClick={() => { markVerified(); navigate("/onboarding"); }}>
          <ShieldCheck className="h-4 w-4" /> Open verification link
        </Button>
        <button onClick={() => { logout(); navigate("/auth"); }} className="mt-3 text-[13px] font-semibold text-ink3 hover:text-ink">Use a different email</button>
      </motion.div>
    </div>
  );
}

/* ---------------- onboarding ---------------- */

const ONBOARD_STEPS = ["Name", "University", "Degree", "Semester", "Subjects", "Goals"];

export function Onboarding() {
  const me = useStore((s) => s.users.find((u) => u.id === s.sessionId));
  const complete = useStore((s) => s.completeOnboarding);
  const toast = useStore((s) => s.toast);
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [data, setData] = useState({ name: me?.name ?? "", university: me?.university ?? "", degree: me?.degree ?? "", semester: me?.semester ?? "" });
  const [subjectInput, setSubjectInput] = useState("");
  const [subjects, setSubjects] = useState<string[]>([]);
  const [goalInput, setGoalInput] = useState("");
  const [goals, setGoals] = useState<string[]>([]);

  const canNext = useMemo(() => {
    if (step === 0) return data.name.trim().length >= 2;
    if (step === 4) return subjects.length > 0;
    if (step === 5) return true;
    return true;
  }, [step, data, subjects]);

  const addSubject = () => {
    const v = subjectInput.trim();
    if (v && !subjects.includes(v) && subjects.length < 8) setSubjects((s) => [...s, v]);
    setSubjectInput("");
  };
  const addGoal = () => {
    const v = goalInput.trim();
    if (v && !goals.includes(v) && goals.length < 6) setGoals((g) => [...g, v]);
    setGoalInput("");
  };

  const finish = () => {
    complete({ ...data, subjects, goals });
    toast("success", "Workspace ready!", "Your courses were added. Happy studying.");
    navigate("/app");
  };

  const icons = [GraduationCap, UniIcon, Sparkles, Target];

  return (
    <div className="ambient flex min-h-screen items-center justify-center bg-canvas px-5 py-10">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card w-full max-w-lg overflow-hidden">
        <div className="grad-primary px-7 py-5">
          <Logo size={30} light withText={false} />
          <h1 className="mt-3 font-display text-xl font-bold text-white">Set up your study hub</h1>
          <p className="text-[13px] text-indigo-100/85">Step {step + 1} of {ONBOARD_STEPS.length} — {ONBOARD_STEPS[step]}</p>
          <div className="mt-3 flex gap-1.5">
            {ONBOARD_STEPS.map((_, i) => (
              <span key={i} className={cx("h-1.5 flex-1 rounded-full transition-colors duration-300", i <= step ? "bg-white" : "bg-white/25")} />
            ))}
          </div>
        </div>
        <div className="p-7">
          <AnimatePresence mode="wait">
            <motion.div key={step} initial={{ opacity: 0, x: 26 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.25 }}>
              {step === 0 && (
                <div>
                  <StepHeader icon={icons[0]} title="What should we call you?" body="This personalizes your dashboard and study reminders." />
                  <Input autoFocus value={data.name} onChange={(e) => setData((d) => ({ ...d, name: e.target.value }))} placeholder="Your full name" className="mt-4 h-12 text-[15px]" />
                </div>
              )}
              {step === 1 && (
                <div>
                  <StepHeader icon={icons[1]} title="Where do you study?" body="Your university — shown on your profile." />
                  <Input autoFocus value={data.university} onChange={(e) => setData((d) => ({ ...d, university: e.target.value }))} placeholder="University name" className="mt-4 h-12 text-[15px]" />
                </div>
              )}
              {step === 2 && (
                <div>
                  <StepHeader icon={icons[2]} title="What's your degree?" body="e.g. BS Computer Science, BSc Physics…" />
                  <Input autoFocus value={data.degree} onChange={(e) => setData((d) => ({ ...d, degree: e.target.value }))} placeholder="Degree program" className="mt-4 h-12 text-[15px]" />
                </div>
              )}
              {step === 3 && (
                <div>
                  <StepHeader icon={icons[3]} title="Which semester?" body="We'll tune difficulty defaults to match." />
                  <div className="mt-4 grid grid-cols-2 gap-2.5">
                    {["1st Semester", "2nd Semester", "3rd Semester", "4th Semester", "5th Semester", "6th Semester", "7th Semester", "8th Semester"].map((s) => (
                      <button key={s} onClick={() => setData((d) => ({ ...d, semester: s }))}
                        className={cx("rounded-xl border px-3 py-3 text-[13px] font-bold transition-all", data.semester === s ? "grad-primary border-transparent text-white shadow-md" : "border-line bg-surface text-ink2 hover:border-royal/40")}>
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {step === 4 && (
                <div>
                  <StepHeader icon={icons[2]} title="Add your subjects" body="Each becomes a course you can attach notes, quizzes and flashcards to." />
                  <div className="mt-4 flex gap-2">
                    <Input value={subjectInput} onChange={(e) => setSubjectInput(e.target.value)} placeholder="e.g. Data Structures" className="h-11"
                      onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addSubject(); } }} />
                    <Button variant="secondary" onClick={addSubject} className="h-11">Add</Button>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {subjects.map((s) => (
                      <motion.span key={s} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                        className="inline-flex items-center gap-1.5 rounded-full bg-royalsoft px-3 py-1.5 text-[13px] font-bold text-royal">
                        {s}
                        <button onClick={() => setSubjects((arr) => arr.filter((x) => x !== s))} aria-label={`Remove ${s}`}><ChevronRight className="h-3.5 w-3.5 rotate-90 text-royal/60 hover:text-royal" /></button>
                      </motion.span>
                    ))}
                    {subjects.length === 0 && <p className="text-[13px] text-ink3">Add at least one subject — try “Data Structures”.</p>}
                  </div>
                </div>
              )}
              {step === 5 && (
                <div>
                  <StepHeader icon={icons[3]} title="Learning goals" body="Optional — the AI uses these to shape recommendations." />
                  <div className="mt-4 flex gap-2">
                    <Input value={goalInput} onChange={(e) => setGoalInput(e.target.value)} placeholder="e.g. Master calculus before finals" className="h-11"
                      onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addGoal(); } }} />
                    <Button variant="secondary" onClick={addGoal} className="h-11">Add</Button>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {goals.map((g) => (
                      <span key={g} className="inline-flex items-center gap-1.5 rounded-full bg-violet-100 px-3 py-1.5 text-[13px] font-bold text-vio dark:bg-violet-500/15">
                        <Target className="h-3.5 w-3.5" /> {g}
                        <button onClick={() => setGoals((arr) => arr.filter((x) => x !== g))} aria-label={`Remove ${g}`}><ChevronRight className="h-3.5 w-3.5 rotate-90 opacity-60 hover:opacity-100" /></button>
                      </span>
                    ))}
                  </div>
                  {goals.length === 0 && <p className="mt-3 text-[13px] text-ink3">Skip this step if you prefer — you can set goals later in Profile.</p>}
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          <div className="mt-8 flex items-center justify-between">
            <Button variant="ghost" onClick={() => (step === 0 ? navigate("/app") : setStep((s) => s - 1))}>
              <ArrowLeft className="h-4 w-4" /> {step === 0 ? "Skip setup" : "Back"}
            </Button>
            {step < ONBOARD_STEPS.length - 1 ? (
              <Button onClick={() => setStep((s) => s + 1)} disabled={!canNext}>Continue <ArrowRight className="h-4 w-4" /></Button>
            ) : (
              <Button onClick={finish}><Sparkles className="h-4 w-4" /> Finish setup</Button>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function StepHeader({ icon: Icon, title, body }: { icon: typeof Target; title: string; body: string }) {
  return (
    <div>
      <span className="inline-flex rounded-xl bg-royalsoft p-2.5 text-royal"><Icon className="h-5 w-5" /></span>
      <h2 className="mt-3 font-display text-[19px] font-bold text-ink">{title}</h2>
      <p className="mt-1 text-[13.5px] text-ink3">{body}</p>
    </div>
  );
}
