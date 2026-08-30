import { create } from "zustand";
import { persist } from "zustand/middleware";
import { addDaysKey, dateKey, isEmail, passwordIssues, sanitizeText, todayKey, uid } from "./utils";

/* ============================================================
   Data models — this service layer mirrors the Supabase schema
   documented in DATABASE.md and can be swapped for @supabase
   client calls without touching UI code.
   ============================================================ */

export type Role = "student" | "moderator" | "admin" | "superadmin";
export type Plan = "free" | "premium";
export type Priority = "low" | "medium" | "high" | "urgent";
export type AssignStatus = "pending" | "inprogress" | "completed";
export type QKind = "mcq" | "tf" | "short";
export type CardStatus = "new" | "known" | "review" | "unknown";
export type TaskType = "study" | "revision" | "quiz" | "assignment" | "exam";
export type NotifKind = "deadline" | "reminder" | "result" | "recommendation" | "system";

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  role: Role;
  plan: Plan;
  university: string;
  degree: string;
  semester: string;
  bio: string;
  goals: string[];
  color: string;
  avatar: string | null;
  onboarded: boolean;
  verified: boolean;
  active: boolean;
  createdAt: string;
  lastActive: string;
}

export interface Course {
  id: string;
  userId: string;
  name: string;
  code: string;
  instructor: string;
  semester: string;
  color: string;
  icon: string;
  createdAt: string;
}

export interface Note {
  id: string;
  userId: string;
  courseId: string | null;
  title: string;
  content: string;
  tags: string[];
  folder: string;
  favorite: boolean;
  fileName: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Assignment {
  id: string;
  userId: string;
  courseId: string | null;
  title: string;
  description: string;
  dueDate: string;
  priority: Priority;
  status: AssignStatus;
  createdAt: string;
}

export interface Question {
  id: string;
  kind: QKind;
  prompt: string;
  options: string[];
  answer: string;
  explanation: string;
}

export interface Quiz {
  id: string;
  userId: string;
  title: string;
  subject: string;
  topic: string;
  difficulty: string;
  questions: Question[];
  createdAt: string;
}

export interface Attempt {
  id: string;
  userId: string;
  quizId: string | null;
  quizTitle: string;
  subject: string;
  score: number;
  total: number;
  percent: number;
  durationSec: number;
  answers: { questionId: string; prompt: string; given: string; correct: boolean; explanation: string }[];
  createdAt: string;
}

export interface Flashcard {
  id: string;
  userId: string;
  courseId: string | null;
  deck: string;
  front: string;
  back: string;
  status: CardStatus;
  favorite: boolean;
  due: string;
  createdAt: string;
}

export interface Task {
  id: string;
  userId: string;
  courseId: string | null;
  title: string;
  type: TaskType;
  date: string; // yyyy-mm-dd
  duration: number; // minutes
  done: boolean;
  createdAt: string;
}

export interface StudySession {
  id: string;
  userId: string;
  courseId: string | null;
  date: string;
  minutes: number;
}

export interface Convo {
  id: string;
  userId: string;
  title: string;
  mode: string;
  subject: string;
  style: string;
  createdAt: string;
  updatedAt: string;
}

export interface Msg {
  id: string;
  convoId: string;
  role: "user" | "ai";
  content: string;
  createdAt: string;
}

export interface Notif {
  id: string;
  userId: string;
  kind: NotifKind;
  title: string;
  body: string;
  read: boolean;
  createdAt: string;
}

export interface Usage {
  id: string;
  userId: string;
  kind: string;
  tokens: number;
  status: "ok" | "error" | "limited";
  createdAt: string;
}

export interface HomeEntry {
  id: string;
  userId: string;
  subject: string;
  question: string;
  answer: string;
  createdAt: string;
}

export interface UserSettings {
  theme: "light" | "dark" | "system";
  aiStyle: string;
  aiDifficulty: string;
  language: string;
  emailReminders: boolean;
  pushReminders: boolean;
  weeklyReport: boolean;
  shareProgress: boolean;
}

export interface LogEntry {
  id: string;
  actor: string;
  action: string;
  target: string;
  createdAt: string;
}

export interface ReportEntry {
  id: string;
  userId: string;
  type: string;
  detail: string;
  status: "open" | "resolved" | "dismissed";
  createdAt: string;
}

export interface Toast {
  id: string;
  kind: "success" | "error" | "info";
  title: string;
  body?: string;
}

export const DEFAULT_SETTINGS: UserSettings = {
  theme: "light",
  aiStyle: "Detailed",
  aiDifficulty: "Intermediate",
  language: "English",
  emailReminders: true,
  pushReminders: true,
  weeklyReport: false,
  shareProgress: false,
};

export const NOTE_FOLDERS = ["My Notes", "Important", "Exam Preparation", "Projects"];
export const AI_MODES = ["Explain Topic", "Summarize", "Simplify", "Exam Preparation", "Generate Examples", "Step-by-Step Solution", "Brainstorm", "Revision Mode"];
export const AI_STYLES = ["Simple", "Detailed", "Exam-focused", "Teacher-style"];
export const DIFFICULTIES = ["Beginner", "Intermediate", "Advanced"];

/* ============================================================
   Seed — fresh, empty workspace (no demo accounts or data)
   The first account created becomes the Super Admin.
   ============================================================ */

function seed(): Pick<AppState, "users" | "courses" | "notes" | "assignments" | "quizzes" | "attempts" | "cards" | "tasks" | "sessions" | "convos" | "messages" | "notifs" | "usage" | "homework" | "logs" | "reports"> {
  return { users: [], courses: [], notes: [], assignments: [], quizzes: [], attempts: [], cards: [], tasks: [], sessions: [], convos: [], messages: [], notifs: [], usage: [], homework: [], logs: [], reports: [] };
}



/* ============================================================
   Store
   ============================================================ */

export interface AppState {
  users: User[];
  courses: Course[];
  notes: Note[];
  assignments: Assignment[];
  quizzes: Quiz[];
  attempts: Attempt[];
  cards: Flashcard[];
  tasks: Task[];
  sessions: StudySession[];
  convos: Convo[];
  messages: Msg[];
  notifs: Notif[];
  usage: Usage[];
  homework: HomeEntry[];
  logs: LogEntry[];
  reports: ReportEntry[];
  plans: { free: { dailyLimit: number }; premium: { dailyLimit: number } };
  resetCodes: Record<string, string>;
  sessionId: string | null;
  remember: boolean;
  toasts: Toast[];
  settingsMap: Record<string, UserSettings>;

  toast: (kind: Toast["kind"], title: string, body?: string) => void;
  dismissToast: (id: string) => void;

  signup: (data: { name: string; email: string; password: string; university: string; degree: string; semester: string }) => string | null;
  login: (email: string, password: string, remember: boolean) => string | null;
  loginGoogle: (email: string, name: string) => string | null;
  logout: () => void;
  markVerified: () => void;
  requestReset: (email: string) => string | null;
  resetPassword: (email: string, code: string, password: string) => string | null;
  completeOnboarding: (data: { name: string; university: string; degree: string; semester: string; subjects: string[]; goals: string[] }) => void;
  updateProfile: (patch: Partial<User>) => void;
  changePassword: (oldPw: string, newPw: string) => string | null;

  addCourse: (c: Omit<Course, "id" | "userId" | "createdAt">) => Course;
  updateCourse: (id: string, patch: Partial<Course>) => void;
  deleteCourse: (id: string) => void;

  addNote: (n: Omit<Note, "id" | "userId" | "createdAt" | "updatedAt">) => Note;
  updateNote: (id: string, patch: Partial<Note>) => void;
  deleteNote: (id: string) => void;

  addAssignment: (a: Omit<Assignment, "id" | "userId" | "createdAt">) => void;
  updateAssignment: (id: string, patch: Partial<Assignment>) => void;
  deleteAssignment: (id: string) => void;

  addQuiz: (q: Omit<Quiz, "id" | "userId" | "createdAt">) => Quiz;
  deleteQuiz: (id: string) => void;
  addAttempt: (a: Omit<Attempt, "id" | "userId" | "createdAt">) => void;
  deleteAttempt: (id: string) => void;

  addCards: (cards: Omit<Flashcard, "id" | "userId" | "createdAt">[]) => void;
  updateCard: (id: string, patch: Partial<Flashcard>) => void;
  deleteCard: (id: string) => void;

  addTask: (t: Omit<Task, "id" | "userId" | "createdAt">) => void;
  updateTask: (id: string, patch: Partial<Task>) => void;
  deleteTask: (id: string) => void;

  addSession: (minutes: number, courseId: string | null) => void;

  createConvo: (c: Omit<Convo, "id" | "userId" | "createdAt" | "updatedAt">) => Convo;
  updateConvo: (id: string, patch: Partial<Convo>) => void;
  deleteConvo: (id: string) => void;
  addMessage: (m: Omit<Msg, "id" | "createdAt">) => Msg;
  deleteMessagesAfter: (convoId: string, messageId: string) => void;

  addHomework: (h: Omit<HomeEntry, "id" | "userId" | "createdAt">) => void;
  deleteHomework: (id: string) => void;

  addNotif: (n: Omit<Notif, "id" | "userId" | "createdAt" | "read">) => void;
  markNotifRead: (id: string) => void;
  markAllNotifsRead: () => void;
  deleteNotif: (id: string) => void;

  trackUsage: (kind: string, tokens: number, status?: Usage["status"]) => void;
  setSettings: (patch: Partial<UserSettings>) => void;
  upgradePlan: () => void;

  adminUpdateUser: (id: string, patch: Partial<User>, actor: string) => void;
  adminDeleteUser: (id: string, actor: string) => void;
  adminAddUser: (u: { name: string; email: string; password: string; role: Role }, actor: string) => string | null;
  adminSetReport: (id: string, status: ReportEntry["status"], actor: string) => void;
  adminDeleteCourse: (id: string, actor: string) => void;
  adminSetPlans: (plans: AppState["plans"], actor: string) => void;

  resetDemo: () => void;
}

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      ...seed(),
      plans: { free: { dailyLimit: 20 }, premium: { dailyLimit: 200 } },
      resetCodes: {},
      sessionId: null,
      remember: true,
      settingsMap: {} as Record<string, UserSettings>,
      toasts: [],

      toast: (kind, title, body) => {
        const id = uid();
        set((s) => ({ toasts: [...s.toasts, { id, kind, title, body }] }));
        setTimeout(() => get().dismissToast(id), 4200);
      },
      dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),

      /* ---------- auth ---------- */
      signup: (data) => {
        const email = data.email.trim().toLowerCase();
        if (!isEmail(email)) return "Please enter a valid email address.";
        if (data.name.trim().length < 2) return "Please enter your full name.";
        const pw = passwordIssues(data.password);
        if (pw) return pw;
        if (get().users.some((u) => u.email === email)) return "An account with this email already exists.";
        // The very first registered account bootstraps the platform as Super Admin.
        const isFirst = get().users.length === 0;
        const user: User = {
          id: uid(), name: sanitizeText(data.name, 80), email, password: data.password, role: isFirst ? "superadmin" : "student", plan: "free",
          university: sanitizeText(data.university, 120), degree: sanitizeText(data.degree, 120), semester: sanitizeText(data.semester, 60),
          bio: "", goals: [], color: "#4338CA", avatar: null, onboarded: false, verified: true, active: true,
          createdAt: new Date().toISOString(), lastActive: new Date().toISOString(),
        };
        set((s) => ({
          users: [...s.users, user], sessionId: user.id, remember: true,
          notifs: [{ id: uid(), userId: user.id, kind: "system", title: isFirst ? "Welcome, Super Admin" : "Welcome to AI Student Hub", body: isFirst ? "Your account was created first, so you have full admin access. Complete onboarding to begin." : "Your workspace is ready. Add courses and start studying with AI.", read: false, createdAt: new Date().toISOString() }, ...s.notifs],
        }));
        return null;
      },
      login: (email, password, remember) => {
        const user = get().users.find((u) => u.email === email.trim().toLowerCase());
        if (!user) return "No account found with this email.";
        if (!user.active) return "This account has been deactivated. Contact support.";
        if (user.password !== password) return "Incorrect password. Try again or reset it.";
        set((s) => ({ users: s.users.map((u) => (u.id === user.id ? { ...u, lastActive: new Date().toISOString() } : u)), sessionId: user.id, remember }));
        return null;
      },
  loginGoogle: (email, name) => {
    const key = email.trim().toLowerCase();
    let user = get().users.find((u) => u.email === key);
    if (user && !user.active) return "This account has been deactivated. Contact support.";
    if (!user) {
      user = {
        id: uid(), name: sanitizeText(name || key.split("@")[0], 80), email: key, password: uid(), role: get().users.length === 0 ? "superadmin" : "student", plan: "free",
        university: "", degree: "", semester: "", bio: "", goals: [], color: "#0284C7", avatar: null, onboarded: false,
        verified: true, active: true, createdAt: new Date().toISOString(), lastActive: new Date().toISOString(),
      };
      set((s) => ({ users: [...s.users, user!] }));
    }
    set((s) => ({ users: s.users.map((u) => (u.id === user!.id ? { ...u, lastActive: new Date().toISOString() } : u)), sessionId: user.id, remember: true }));
    return null;
  },      logout: () => set({ sessionId: null }),
      markVerified: () => {
        const id = get().sessionId;
        if (id) set((s) => ({ users: s.users.map((u) => (u.id === id ? { ...u, verified: true } : u)) }));
      },
      requestReset: (email) => {
        const user = get().users.find((u) => u.email === email.trim().toLowerCase());
        if (!user) return "No account found with this email.";
        const code = String(Math.floor(100000 + Math.random() * 900000));
        set((s) => ({ resetCodes: { ...s.resetCodes, [user.email]: code } }));
        return code; // In production this is emailed via Supabase Auth; shown here for the demo flow.
      },
      resetPassword: (email, code, password) => {
        const key = email.trim().toLowerCase();
        if (get().resetCodes[key] !== code.trim()) return "The reset code is incorrect.";
        const pw = passwordIssues(password);
        if (pw) return pw;
        set((s) => ({
          users: s.users.map((u) => (u.email === key ? { ...u, password } : u)),
          resetCodes: Object.fromEntries(Object.entries(s.resetCodes).filter(([k]) => k !== key)),
        }));
        return null;
      },
      completeOnboarding: (data) => {
        const id = get().sessionId;
        if (!id) return;
        const courses = data.subjects.filter(Boolean).map((name) => ({
          id: uid(), userId: id, name, code: name.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 4) + "101",
          instructor: "", semester: data.semester || "—", color: ["#4338CA", "#7C3AED", "#0EA5E9", "#059669", "#D97706"][Math.floor(Math.random() * 5)],
          icon: "book", createdAt: new Date().toISOString(),
        }));
        set((s) => ({
          users: s.users.map((u) => (u.id === id ? { ...u, name: data.name || u.name, university: data.university, degree: data.degree, semester: data.semester, goals: data.goals, onboarded: true } : u)),
          courses: [...s.courses, ...courses],
          notifs: [...s.notifs, { id: uid(), userId: id, kind: "system", title: "Welcome to AI Student Hub 🎓", body: "Your workspace is ready. Start by asking the AI assistant anything.", read: false, createdAt: new Date().toISOString() }],
        }));
      },
      updateProfile: (patch) => {
        const id = get().sessionId;
        if (id) set((s) => ({ users: s.users.map((u) => (u.id === id ? { ...u, ...patch, id: u.id } : u)) }));
      },
      changePassword: (oldPw, newPw) => {
        const me = get().users.find((u) => u.id === get().sessionId);
        if (!me) return "Not signed in.";
        if (me.password !== oldPw) return "Current password is incorrect.";
        const pw = passwordIssues(newPw);
        if (pw) return pw;
        set((s) => ({ users: s.users.map((u) => (u.id === me.id ? { ...u, password: newPw } : u)) }));
        return null;
      },

      /* ---------- courses ---------- */
      addCourse: (c) => {
        const course: Course = { ...c, id: uid(), userId: get().sessionId!, createdAt: new Date().toISOString() };
        set((s) => ({ courses: [...s.courses, course] }));
        return course;
      },
      updateCourse: (id, patch) => set((s) => ({ courses: s.courses.map((c) => (c.id === id ? { ...c, ...patch, id: c.id } : c)) })),
      deleteCourse: (id) => set((s) => ({
        courses: s.courses.filter((c) => c.id !== id),
        notes: s.notes.map((n) => (n.courseId === id ? { ...n, courseId: null } : n)),
        assignments: s.assignments.map((a) => (a.courseId === id ? { ...a, courseId: null } : a)),
        cards: s.cards.map((c) => (c.courseId === id ? { ...c, courseId: null } : c)),
        tasks: s.tasks.map((t) => (t.courseId === id ? { ...t, courseId: null } : t)),
      })),

      /* ---------- notes ---------- */
      addNote: (n) => {
        const nowIso = new Date().toISOString();
        const note: Note = { ...n, id: uid(), userId: get().sessionId!, createdAt: nowIso, updatedAt: nowIso };
        set((s) => ({ notes: [note, ...s.notes] }));
        return note;
      },
      updateNote: (id, patch) => set((s) => ({ notes: s.notes.map((n) => (n.id === id ? { ...n, ...patch, id: n.id, updatedAt: new Date().toISOString() } : n)) })),
      deleteNote: (id) => set((s) => ({ notes: s.notes.filter((n) => n.id !== id) })),

      /* ---------- assignments ---------- */
      addAssignment: (a) => {
        const item: Assignment = { ...a, id: uid(), userId: get().sessionId!, createdAt: new Date().toISOString() };
        const days = Math.ceil((new Date(a.dueDate).getTime() - Date.now()) / 86400000);
        const notif: Notif | null = days >= 0 && days <= 7
          ? { id: uid(), userId: item.userId, kind: "deadline", title: "New deadline tracked", body: `${item.title} is due in ${days === 0 ? "today" : days + " day" + (days > 1 ? "s" : "")}.`, read: false, createdAt: new Date().toISOString() }
          : null;
        set((s) => ({ assignments: [item, ...s.assignments], notifs: notif ? [notif, ...s.notifs] : s.notifs }));
      },
      updateAssignment: (id, patch) => {
        set((s) => ({ assignments: s.assignments.map((a) => (a.id === id ? { ...a, ...patch, id: a.id } : a)) }));
        if (patch.status === "completed") {
          const me = get().sessionId;
          const a = get().assignments.find((x) => x.id === id);
          if (me && a) set((s) => ({ notifs: [{ id: uid(), userId: me, kind: "result", title: "Assignment completed", body: `Nice work finishing “${a.title}”.`, read: false, createdAt: new Date().toISOString() }, ...s.notifs] }));
        }
      },
      deleteAssignment: (id) => set((s) => ({ assignments: s.assignments.filter((a) => a.id !== id) })),

      /* ---------- quizzes ---------- */
      addQuiz: (q) => {
        const quiz: Quiz = { ...q, id: uid(), userId: get().sessionId!, createdAt: new Date().toISOString() };
        set((s) => ({ quizzes: [quiz, ...s.quizzes] }));
        return quiz;
      },
      deleteQuiz: (id) => set((s) => ({ quizzes: s.quizzes.filter((q) => q.id !== id) })),
      addAttempt: (a) => {
        const at: Attempt = { ...a, id: uid(), userId: get().sessionId!, createdAt: new Date().toISOString() };
        set((s) => ({
          attempts: [at, ...s.attempts],
          notifs: [{ id: uid(), userId: at.userId, kind: "result", title: "Quiz result saved", body: `You scored ${at.percent}% on ${at.quizTitle}.`, read: false, createdAt: new Date().toISOString() }, ...s.notifs],
        }));
      },
      deleteAttempt: (id) => set((s) => ({ attempts: s.attempts.filter((a) => a.id !== id) })),

      /* ---------- flashcards ---------- */
      addCards: (cards) => set((s) => ({ cards: [...cards.map((c) => ({ ...c, id: uid(), userId: get().sessionId!, createdAt: new Date().toISOString() })), ...s.cards] })),
      updateCard: (id, patch) => set((s) => ({ cards: s.cards.map((c) => (c.id === id ? { ...c, ...patch, id: c.id } : c)) })),
      deleteCard: (id) => set((s) => ({ cards: s.cards.filter((c) => c.id !== id) })),

      /* ---------- tasks ---------- */
      addTask: (t) => set((s) => ({ tasks: [...s.tasks, { ...t, id: uid(), userId: get().sessionId!, createdAt: new Date().toISOString() }] })),
      updateTask: (id, patch) => set((s) => ({ tasks: s.tasks.map((t) => (t.id === id ? { ...t, ...patch, id: t.id } : t)) })),
      deleteTask: (id) => set((s) => ({ tasks: s.tasks.filter((t) => t.id !== id) })),

      addSession: (minutes, courseId) => {
        const me = get().sessionId;
        if (!me) return;
        set((s) => ({ sessions: [...s.sessions, { id: uid(), userId: me, courseId, date: todayKey(), minutes }] }));
      },

      /* ---------- conversations ---------- */
      createConvo: (c) => {
        const convo: Convo = { ...c, id: uid(), userId: get().sessionId!, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
        set((s) => ({ convos: [convo, ...s.convos] }));
        return convo;
      },
      updateConvo: (id, patch) => set((s) => ({ convos: s.convos.map((c) => (c.id === id ? { ...c, ...patch, id: c.id, updatedAt: new Date().toISOString() } : c)) })),
      deleteConvo: (id) => set((s) => ({ convos: s.convos.filter((c) => c.id !== id), messages: s.messages.filter((m) => m.convoId !== id) })),
      addMessage: (m) => {
        const msg: Msg = { ...m, id: uid(), createdAt: new Date().toISOString() };
        set((s) => ({ messages: [...s.messages, msg], convos: s.convos.map((c) => (c.id === m.convoId ? { ...c, updatedAt: new Date().toISOString() } : c)) }));
        return msg;
      },
      deleteMessagesAfter: (convoId, messageId) => set((s) => {
        const idx = s.messages.findIndex((m) => m.id === messageId);
        if (idx === -1) return {};
        const removed = s.messages.slice(idx + 1).filter((m) => m.convoId === convoId).map((m) => m.id);
        return { messages: s.messages.filter((m) => !removed.includes(m.id)) };
      }),

      /* ---------- homework ---------- */
      addHomework: (h) => set((s) => ({ homework: [{ ...h, id: uid(), userId: get().sessionId!, createdAt: new Date().toISOString() }, ...s.homework] })),
      deleteHomework: (id) => set((s) => ({ homework: s.homework.filter((h) => h.id !== id) })),

      /* ---------- notifications ---------- */
      addNotif: (n) => set((s) => ({ notifs: [{ ...n, id: uid(), userId: get().sessionId!, read: false, createdAt: new Date().toISOString() }, ...s.notifs] })),
      markNotifRead: (id) => set((s) => ({ notifs: s.notifs.map((n) => (n.id === id ? { ...n, read: true } : n)) })),
      markAllNotifsRead: () => {
        const me = get().sessionId;
        set((s) => ({ notifs: s.notifs.map((n) => (n.userId === me ? { ...n, read: true } : n)) }));
      },
      deleteNotif: (id) => set((s) => ({ notifs: s.notifs.filter((n) => n.id !== id) })),

      trackUsage: (kind, tokens, status = "ok") => {
        const me = get().sessionId;
        if (!me) return;
        set((s) => ({ usage: [{ id: uid(), userId: me, kind, tokens, status, createdAt: new Date().toISOString() }, ...s.usage] }));
      },
      setSettings: (patch) => {
        const me = get().sessionId;
        if (!me) return;
        set((s) => ({ settingsMap: { ...s.settingsMap, [me]: { ...s.settingsMap[me] ?? DEFAULT_SETTINGS, ...patch } } }));
      },
      upgradePlan: () => {
        const me = get().sessionId;
        if (!me) return;
        set((s) => ({
          users: s.users.map((u) => (u.id === me ? { ...u, plan: "premium" } : u)),
          notifs: [{ id: uid(), userId: me, kind: "system", title: "Welcome to Premium", body: "Your daily AI limit has been raised to 200 requests.", read: false, createdAt: new Date().toISOString() }, ...s.notifs],
        }));
      },

      /* ---------- admin (server-side enforcement modelled here) ---------- */
      adminUpdateUser: (id, patch, actor) => {
        set((s) => ({
          users: s.users.map((u) => (u.id === id ? { ...u, ...patch, id: u.id } : u)),
          logs: [{ id: uid(), actor, action: "Updated user", target: patch.email ?? id, createdAt: new Date().toISOString() }, ...s.logs],
        }));
      },
      adminDeleteUser: (id, actor) => {
        set((s) => {
          const target = s.users.find((u) => u.id === id);
          return {
            users: s.users.filter((u) => u.id !== id),
            notes: s.notes.filter((n) => n.userId !== id),
            assignments: s.assignments.filter((a) => a.userId !== id),
            cards: s.cards.filter((c) => c.userId !== id),
            tasks: s.tasks.filter((t) => t.userId !== id),
            attempts: s.attempts.filter((a) => a.userId !== id),
            convos: s.convos.filter((c) => c.userId !== id),
            logs: [{ id: uid(), actor, action: "Deleted user", target: target?.email ?? id, createdAt: new Date().toISOString() }, ...s.logs],
          };
        });
      },
      adminAddUser: (u, actor) => {
        const email = u.email.trim().toLowerCase();
        if (!isEmail(email)) return "Invalid email address.";
        if (get().users.some((x) => x.email === email)) return "A user with this email already exists.";
        const pw = passwordIssues(u.password);
        if (pw) return pw;
        set((s) => ({
          users: [...s.users, { id: uid(), name: sanitizeText(u.name, 80), email, password: u.password, role: u.role, plan: "free", university: "", degree: "", semester: "", bio: "", goals: [], color: "#0EA5E9", avatar: null, onboarded: true, verified: true, active: true, createdAt: new Date().toISOString(), lastActive: new Date().toISOString() }],
          logs: [{ id: uid(), actor, action: "Created user", target: email, createdAt: new Date().toISOString() }, ...s.logs],
        }));
        return null;
      },
      adminSetReport: (id, status, actor) => set((s) => ({
        reports: s.reports.map((r) => (r.id === id ? { ...r, status } : r)),
        logs: [{ id: uid(), actor, action: `Marked report ${status}`, target: id, createdAt: new Date().toISOString() }, ...s.logs],
      })),
      adminDeleteCourse: (id, actor) => {
        const c = get().courses.find((x) => x.id === id);
        set((s) => ({
          courses: s.courses.filter((x) => x.id !== id),
          logs: [{ id: uid(), actor, action: "Deleted course", target: c ? `${c.code} ${c.name}` : id, createdAt: new Date().toISOString() }, ...s.logs],
        }));
      },
      adminSetPlans: (plans, actor) => set((s) => ({
        plans,
        logs: [{ id: uid(), actor, action: "Updated subscription plans", target: `Free ${plans.free.dailyLimit}/day · Premium ${plans.premium.dailyLimit}/day`, createdAt: new Date().toISOString() }, ...s.logs],
      })),

      resetDemo: () => {
        set({ ...seed(), sessionId: get().sessionId, toasts: [] });
        get().toast("success", "Workspace reset", "All records were cleared.");
      },
    }),
    {
      name: "aishub-store",
      version: 4,
      partialize: (s) => {
        const { toasts, ...rest } = s;
        void toasts;
        return rest;
      },
      migrate: (persisted, version) => {
        // Versions before 4 carried demo accounts — wipe to a fresh workspace.
        if (version < 4) return { ...seed(), settingsMap: {}, plans: { free: { dailyLimit: 20 }, premium: { dailyLimit: 200 } }, resetCodes: {}, sessionId: null, remember: true, toasts: [] } as unknown as AppState;
        return persisted as AppState;
      },
    }
  )
);

/* ============================================================
   Hooks & selectors
   ============================================================ */

export function useMe(): User | null {
  return useStore((s) => s.users.find((u) => u.id === s.sessionId) ?? null);
}

export function useSettings(): UserSettings {
  const sessionId = useStore((s) => s.sessionId);
  const map = useStore((s) => (s as unknown as { settingsMap?: Record<string, UserSettings> }).settingsMap ?? {});
  return (sessionId && map[sessionId]) || DEFAULT_SETTINGS;
}

export function useMy<T>(pick: (s: AppState, userId: string) => T): T {
  return useStore((s) => pick(s, s.sessionId ?? ""));
}

export function todayUsageCount(s: AppState, userId: string): number {
  const today = todayKey();
  return s.usage.filter((u) => u.userId === userId && dateKey(new Date(u.createdAt)) === today && u.status === "ok").length;
}

export function aiLimitFor(s: AppState, user: User | null): number {
  if (!user) return 0;
  return user.plan === "premium" ? s.plans.premium.dailyLimit : s.plans.free.dailyLimit;
}

export function computeStreak(s: AppState, userId: string): { current: number; longest: number } {
  const days = new Set(s.sessions.filter((x) => x.userId === userId).map((x) => x.date));
  let current = 0;
  let cursor = todayKey();
  if (!days.has(cursor)) cursor = addDaysKey(cursor, -1); // allow today-in-progress
  while (days.has(cursor)) {
    current++;
    cursor = addDaysKey(cursor, -1);
  }
  const sorted = [...days].sort();
  let longest = 0;
  let run = 0;
  for (let i = 0; i < sorted.length; i++) {
    if (i === 0 || addDaysKey(sorted[i - 1], 1) === sorted[i]) run++;
    else run = 1;
    longest = Math.max(longest, run);
  }
  return { current, longest };
}
