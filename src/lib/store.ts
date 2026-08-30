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
   Seed / demo data (clearly separated from production data)
   ============================================================ */

const now = Date.now();
const iso = (daysAgo: number, hoursAgo = 0) => new Date(now - daysAgo * 86400000 - hoursAgo * 3600000).toISOString();

function seed(): Pick<AppState, "users" | "courses" | "notes" | "assignments" | "quizzes" | "attempts" | "cards" | "tasks" | "sessions" | "convos" | "messages" | "notifs" | "usage" | "homework" | "logs" | "reports"> {
  const demoId = "u-demo";
  const adminId = "u-admin";
  const cs = "c-cs201";
  const math = "c-math152";
  const psy = "c-psy101";

  const users: User[] = [
    { id: demoId, name: "Rafaqat Khan", email: "demo@aistudenthub.com", password: "demo1234", role: "student", plan: "free", university: "National University of Sciences", degree: "BS Computer Science", semester: "4th Semester", bio: "CS student who loves algorithms, coffee and clean code.", goals: ["Master data structures", "Keep a 12-day study streak", "Score 85%+ in Calculus II"], color: "#4338CA", avatar: null, onboarded: true, verified: true, active: true, createdAt: iso(92), lastActive: iso(0, 1) },
    { id: adminId, name: "Dr. Amelia Hart", email: "admin@aistudenthub.com", password: "admin1234", role: "superadmin", plan: "premium", university: "AI Student Hub HQ", degree: "PhD Education Technology", semester: "—", bio: "Platform administrator.", goals: ["Grow the learning community"], color: "#7C3AED", avatar: null, onboarded: true, verified: true, active: true, createdAt: iso(180), lastActive: iso(0, 3) },
    { id: "u-3", name: "Sara Malik", email: "sara@campus.edu", password: "pass1234", role: "student", plan: "premium", university: "City College", degree: "BS Psychology", semester: "2nd Semester", bio: "", goals: [], color: "#DB2777", avatar: null, onboarded: true, verified: true, active: true, createdAt: iso(61), lastActive: iso(1) },
    { id: "u-4", name: "James Okafor", email: "james@campus.edu", password: "pass1234", role: "student", plan: "free", university: "State University", degree: "BSc Physics", semester: "6th Semester", bio: "", goals: [], color: "#0284C7", avatar: null, onboarded: true, verified: true, active: true, createdAt: iso(45), lastActive: iso(2) },
    { id: "u-5", name: "Lena Fischer", email: "lena@campus.edu", password: "pass1234", role: "moderator", plan: "free", university: "Berlin Tech", degree: "MSc Data Science", semester: "1st Semester", bio: "", goals: [], color: "#059669", avatar: null, onboarded: true, verified: true, active: true, createdAt: iso(30), lastActive: iso(5) },
    { id: "u-6", name: "Ahmed Raza", email: "ahmed@campus.edu", password: "pass1234", role: "student", plan: "free", university: "Punjab University", degree: "BS Mathematics", semester: "3rd Semester", bio: "", goals: [], color: "#D97706", avatar: null, onboarded: true, verified: true, active: false, createdAt: iso(20), lastActive: iso(12) },
    { id: "u-7", name: "Mia Chen", email: "mia@campus.edu", password: "pass1234", role: "student", plan: "premium", university: "Pacific Institute", degree: "BS Biology", semester: "5th Semester", bio: "", goals: [], color: "#0891B2", avatar: null, onboarded: true, verified: true, active: true, createdAt: iso(9), lastActive: iso(0, 8) },
    { id: "u-8", name: "Tom Alvarez", email: "tom@campus.edu", password: "pass1234", role: "student", plan: "free", university: "Rio State", degree: "BA Economics", semester: "7th Semester", bio: "", goals: [], color: "#DC2626", avatar: null, onboarded: true, verified: true, active: true, createdAt: iso(3), lastActive: iso(0, 26) },
  ];

  const courses: Course[] = [
    { id: cs, userId: demoId, name: "Data Structures", code: "CS201", instructor: "Prof. Daniel Reyes", semester: "4th Semester", color: "#4338CA", icon: "code", createdAt: iso(80) },
    { id: math, userId: demoId, name: "Calculus II", code: "MATH152", instructor: "Dr. Hina Qureshi", semester: "4th Semester", color: "#059669", icon: "calculator", createdAt: iso(80) },
    { id: psy, userId: demoId, name: "Intro Psychology", code: "PSY101", instructor: "Prof. Mark Ellis", semester: "4th Semester", color: "#D97706", icon: "brain", createdAt: iso(75) },
    { id: "c-9", userId: "u-3", name: "Cognitive Psychology", code: "PSY210", instructor: "Dr. Lee", semester: "2nd Semester", color: "#DB2777", icon: "brain", createdAt: iso(40) },
    { id: "c-10", userId: "u-7", name: "Genetics", code: "BIO301", instructor: "Dr. Wu", semester: "5th Semester", color: "#0891B2", icon: "flask", createdAt: iso(8) },
  ];

  const notes: Note[] = [
    {
      id: "n-1", userId: demoId, courseId: cs, title: "Big-O Notation — Lecture 6", folder: "My Notes", favorite: true, tags: ["complexity", "algorithms"], fileName: null, createdAt: iso(6), updatedAt: iso(6),
      content: "# Big-O Notation\n\nBig-O describes the **upper bound** of an algorithm's growth rate.\n\n## Common classes\n- `O(1)` — constant (array index access)\n- `O(log n)` — logarithmic (binary search)\n- `O(n)` — linear (single loop)\n- `O(n log n)` — linearithmic (merge sort)\n- `O(n²)` — quadratic (nested loops)\n\n## Rules of thumb\n1. Drop constants: `O(2n) → O(n)`\n2. Keep only the dominant term: `O(n² + n) → O(n²)`\n3. Different inputs need different variables.",
    },
    {
      id: "n-2", userId: demoId, courseId: cs, title: "Binary Search Trees — Key Properties", folder: "Exam Preparation", favorite: false, tags: ["trees", "bst"], fileName: null, createdAt: iso(4), updatedAt: iso(3),
      content: "# BST Properties\n\n- Left subtree < node < right subtree\n- In-order traversal yields **sorted order**\n- Average search/insert/delete: `O(log n)`\n- Worst case (skewed tree): `O(n)`\n\n## Deletion cases\n1. Leaf node → remove directly\n2. One child → bypass the node\n3. Two children → replace with in-order successor",
    },
    {
      id: "n-3", userId: demoId, courseId: math, title: "Integration by Parts Cheat Sheet", folder: "Important", favorite: true, tags: ["integration", "formula"], fileName: null, createdAt: iso(9), updatedAt: iso(9),
      content: "# Integration by Parts\n\n$$\\int u\\,dv = uv - \\int v\\,du$$\n\n## LIATE rule for choosing u\n1. **L**ogarithmic\n2. **I**nverse trig\n3. **A**lgebraic\n4. **T**rigonometric\n5. **E**xponential\n\n> Pick u from whichever appears first in LIATE.",
    },
    {
      id: "n-4", userId: demoId, courseId: psy, title: "Memory Models — Atkinson & Shiffrin", folder: "My Notes", favorite: false, tags: ["memory", "models"], fileName: null, createdAt: iso(2), updatedAt: iso(2),
      content: "# Multi-Store Memory Model\n\n**Sensory memory → Short-term memory → Long-term memory**\n\n- Sensory: ~0.5s, large capacity\n- STM: 20–30s without rehearsal, 7±2 items\n- LTM: potentially unlimited, semantic encoding\n\n## Exam tip\nCriticisms: memory is not a passive pipeline — working memory (Baddeley) adds active processing.",
    },
    {
      id: "n-5", userId: demoId, courseId: cs, title: "Hash Table Collision Strategies", folder: "Projects", favorite: false, tags: ["hashing"], fileName: null, createdAt: iso(1), updatedAt: iso(1),
      content: "# Collision Handling\n\n## Chaining\n- Buckets hold linked lists\n- Load factor α = n/m\n- Lookup: O(1 + α)\n\n## Open addressing\n- Linear probing: clusters form\n- Quadratic probing: reduces clustering\n- Double hashing: best spread\n\n```python\ndef probe(key, i, m):\n    return (hash(key) + i * step(key)) % m\n```",
    },
  ];

  const assignments: Assignment[] = [
    { id: "a-1", userId: demoId, courseId: cs, title: "Implement AVL tree rotations", description: "Write left/right rotations with rebalancing. Submit PDF report + code.", dueDate: iso(2), priority: "urgent", status: "pending", createdAt: iso(9) },
    { id: "a-2", userId: demoId, courseId: math, title: "Problem Set 7 — Integration techniques", description: "Problems 4.3 #2–18, show full working.", dueDate: new Date(new Date().setHours(23, 59)).toISOString(), priority: "high", status: "inprogress", createdAt: iso(6) },
    { id: "a-3", userId: demoId, courseId: psy, title: "Research methods essay (1500 words)", description: "Compare lab vs field experiments with examples.", dueDate: iso(-1), priority: "medium", status: "pending", createdAt: iso(10) },
    { id: "a-4", userId: demoId, courseId: cs, title: "Graph traversal worksheet", description: "BFS/DFS trace on given graphs.", dueDate: iso(-5), priority: "low", status: "pending", createdAt: iso(12) },
    { id: "a-5", userId: demoId, courseId: math, title: "Sequences & series worksheet", description: "Convergence tests practice.", dueDate: iso(-8), priority: "medium", status: "completed", createdAt: iso(15) },
  ];

  const quizzes: Quiz[] = [
    {
      id: "q-1", userId: demoId, title: "Data Structures — Trees & Heaps", subject: "Data Structures", topic: "Trees and heaps", difficulty: "Intermediate", createdAt: iso(5),
      questions: [
        { id: "qq-1", kind: "mcq", prompt: "What is the average-case time complexity of binary search on a sorted array?", options: ["O(n)", "O(log n)", "O(n log n)", "O(1)"], answer: "O(log n)", explanation: "Binary search halves the search space each step, giving log₂ n comparisons." },
        { id: "qq-2", kind: "mcq", prompt: "Which data structure operates on a FIFO (first-in, first-out) basis?", options: ["Stack", "Queue", "Binary tree", "Hash map"], answer: "Queue", explanation: "A queue enqueues at the rear and dequeues from the front — first in, first out." },
        { id: "qq-3", kind: "mcq", prompt: "In a max-heap, where is the largest element always located?", options: ["At a leaf", "At the root", "In the left subtree", "At a random position"], answer: "At the root", explanation: "The heap property guarantees every parent ≥ its children, so the root is maximal." },
        { id: "qq-4", kind: "tf", prompt: "A singly linked list allows O(1) random access to any element by index.", options: ["True", "False"], answer: "False", explanation: "Linked lists require traversal from the head — access is O(n). Arrays give O(1) index access." },
        { id: "qq-5", kind: "mcq", prompt: "Which traversal of a binary search tree visits nodes in sorted order?", options: ["Pre-order", "Post-order", "In-order", "Level-order"], answer: "In-order", explanation: "In-order traversal (left → node → right) on a BST yields ascending order." },
      ],
    },
    {
      id: "q-2", userId: demoId, title: "Calculus II — Integration Basics", subject: "Calculus II", topic: "Integration techniques", difficulty: "Intermediate", createdAt: iso(12),
      questions: [
        { id: "qq-6", kind: "mcq", prompt: "∫ 2x dx equals:", options: ["x² + C", "2x² + C", "x + C", "2 + C"], answer: "x² + C", explanation: "The antiderivative of 2x is x², plus the constant of integration." },
        { id: "qq-7", kind: "tf", prompt: "Integration by parts is derived from the product rule for derivatives.", options: ["True", "False"], answer: "True", explanation: "∫u dv = uv − ∫v du comes directly from integrating (uv)′ = u′v + uv′." },
        { id: "qq-8", kind: "mcq", prompt: "Which method fits ∫ x·eˣ dx best?", options: ["u-substitution", "Integration by parts", "Partial fractions", "Trig identity"], answer: "Integration by parts", explanation: "A product of algebraic (x) and exponential (eˣ) is the classic LIATE case for parts." },
      ],
    },
  ];

  const attempts: Attempt[] = [
    { id: "at-1", userId: demoId, quizId: "q-1", quizTitle: "Data Structures — Trees & Heaps", subject: "Data Structures", score: 4, total: 5, percent: 80, durationSec: 254, createdAt: iso(4), answers: [
      { questionId: "qq-1", prompt: "Average-case complexity of binary search?", given: "O(log n)", correct: true, explanation: "Halving the search space each step gives log n." },
      { questionId: "qq-2", prompt: "Which structure is FIFO?", given: "Queue", correct: true, explanation: "Queue = first in, first out." },
      { questionId: "qq-3", prompt: "Largest element in a max-heap?", given: "At a leaf", correct: false, explanation: "Heap property: root is maximal." },
      { questionId: "qq-4", prompt: "Linked list O(1) index access?", given: "False", correct: true, explanation: "Traversal needed — O(n)." },
      { questionId: "qq-5", prompt: "BST traversal in sorted order?", given: "In-order", correct: true, explanation: "Left → node → right yields sorted order." },
    ] },
    { id: "at-2", userId: demoId, quizId: "q-2", quizTitle: "Calculus II — Integration Basics", subject: "Calculus II", score: 2, total: 3, percent: 67, durationSec: 190, createdAt: iso(11), answers: [
      { questionId: "qq-6", prompt: "∫ 2x dx equals:", given: "x² + C", correct: true, explanation: "Antiderivative of 2x is x² + C." },
      { questionId: "qq-7", prompt: "Parts from product rule?", given: "True", correct: true, explanation: "Derived from (uv)′." },
      { questionId: "qq-8", prompt: "Best method for ∫ x·eˣ dx?", given: "u-substitution", correct: false, explanation: "Algebraic × exponential → integration by parts." },
    ] },
    { id: "at-3", userId: demoId, quizId: null, quizTitle: "Quick review — Big-O", subject: "Data Structures", score: 3, total: 4, percent: 75, durationSec: 140, createdAt: iso(18), answers: [] },
  ];

  const cards: Flashcard[] = [
    { id: "f-1", userId: demoId, courseId: cs, deck: "Data Structures", front: "What is the time complexity of binary search?", back: "O(log n) — the search space halves each comparison.", status: "known", favorite: true, due: addDaysKey(todayKey(), 3), createdAt: iso(7) },
    { id: "f-2", userId: demoId, courseId: cs, deck: "Data Structures", front: "Stack vs queue — the core difference?", back: "Stack is LIFO (push/pop from top). Queue is FIFO (enqueue rear, dequeue front).", status: "review", favorite: false, due: todayKey(), createdAt: iso(7) },
    { id: "f-3", userId: demoId, courseId: cs, deck: "Data Structures", front: "When does a BST degrade to O(n) operations?", back: "When it becomes skewed (inserted in sorted order) — it behaves like a linked list.", status: "unknown", favorite: false, due: todayKey(), createdAt: iso(6) },
    { id: "f-4", userId: demoId, courseId: math, deck: "Calculus II", front: "State the integration by parts formula.", back: "∫ u dv = uv − ∫ v du. Choose u with LIATE.", status: "known", favorite: false, due: addDaysKey(todayKey(), 4), createdAt: iso(8) },
    { id: "f-5", userId: demoId, courseId: math, deck: "Calculus II", front: "What does the p-series test say about Σ 1/nᵖ?", back: "Converges when p > 1, diverges when p ≤ 1.", status: "review", favorite: false, due: addDaysKey(todayKey(), 1), createdAt: iso(8) },
    { id: "f-6", userId: demoId, courseId: psy, deck: "Intro Psychology", front: "Capacity of short-term memory (Miller)?", back: "7 ± 2 items, held ~20–30s without rehearsal.", status: "unknown", favorite: false, due: todayKey(), createdAt: iso(5) },
    { id: "f-7", userId: demoId, courseId: cs, deck: "Data Structures", front: "Hash table load factor α?", back: "α = n/m (items ÷ buckets). Keeps lookups near O(1 + α).", status: "new", favorite: false, due: todayKey(), createdAt: iso(2) },
    { id: "f-8", userId: demoId, courseId: psy, deck: "Intro Psychology", front: "Difference between recall and recognition?", back: "Recall retrieves without cues (essay); recognition identifies among options (MCQ).", status: "new", favorite: false, due: todayKey(), createdAt: iso(2) },
  ];

  const wk = (n: number) => addDaysKey(todayKey(), n);
  const tasks: Task[] = [
    { id: "t-1", userId: demoId, courseId: cs, title: "Review BST deletion cases", type: "study", date: wk(-1), duration: 45, done: true, createdAt: iso(3) },
    { id: "t-2", userId: demoId, courseId: math, title: "Integration by parts drills", type: "revision", date: wk(0), duration: 60, done: true, createdAt: iso(3) },
    { id: "t-3", userId: demoId, courseId: cs, title: "Take Trees & Heaps quiz", type: "quiz", date: wk(0), duration: 20, done: false, createdAt: iso(3) },
    { id: "t-4", userId: demoId, courseId: psy, title: "Outline research methods essay", type: "assignment", date: wk(0), duration: 40, done: false, createdAt: iso(3) },
    { id: "t-5", userId: demoId, courseId: cs, title: "AVL rotation practice set", type: "study", date: wk(1), duration: 50, done: false, createdAt: iso(3) },
    { id: "t-6", userId: demoId, courseId: math, title: "Series convergence review", type: "revision", date: wk(2), duration: 35, done: false, createdAt: iso(3) },
    { id: "t-7", userId: demoId, courseId: cs, title: "Midterm — Data Structures", type: "exam", date: wk(6), duration: 120, done: false, createdAt: iso(3) },
    { id: "t-8", userId: demoId, courseId: psy, title: "Flashcards: memory models", type: "revision", date: wk(-1), duration: 25, done: true, createdAt: iso(3) },
  ];

  const sessions: StudySession[] = [];
  const courseIds = [cs, math, psy];
  for (let d = 27; d >= 0; d--) {
    const key = addDaysKey(todayKey(), -d);
    const rand = ((d * 7919) % 97) / 97;
    if (rand < 0.22 && d !== 0) continue;
    const n = 1 + Math.floor(rand * 2.4);
    for (let i = 0; i < n; i++) {
      sessions.push({ id: `s-${d}-${i}`, userId: demoId, courseId: courseIds[(d + i) % 3], date: key, minutes: 20 + ((d * 31 + i * 17) % 55) });
    }
  }

  const convo1 = "cv-1";
  const convos: Convo[] = [
    { id: convo1, userId: demoId, title: "Big-O notation explained", mode: "Explain Topic", subject: "Data Structures", style: "Detailed", createdAt: iso(3), updatedAt: iso(3) },
    { id: "cv-2", userId: demoId, title: "Integration by parts walkthrough", mode: "Step-by-Step Solution", subject: "Calculus II", style: "Teacher-style", createdAt: iso(8), updatedAt: iso(8) },
  ];
  const messages: Msg[] = [
    { id: "m-1", convoId: convo1, role: "user", content: "Can you explain Big-O notation? I keep mixing up O(n log n) and O(n²).", createdAt: iso(3) },
    { id: "m-2", convoId: convo1, role: "ai", content: "## Big-O in one idea\n\nBig-O describes **how work grows as input size n grows** — ignoring constants.\n\n### The ladder\n- `O(n)` — touch each item once (one loop)\n- `O(n log n)` — split-and-combine (merge sort)\n- `O(n²)` — compare every pair (nested loops)\n\n### Why n log n beats n²\nFor n = 1,000,000:\n- n log n ≈ 20,000,000 ops\n- n² ≈ 1,000,000,000,000 ops\n\n### Rule of thumb\nIf your loops are *independent* (sort, then scan) → add → keep the bigger. If they're *nested* → multiply.\n\n> Try it: what's the complexity of scanning a sorted array with two pointers?", createdAt: iso(3) },
    { id: "m-3", convoId: "cv-2", role: "user", content: "How do I choose u in integration by parts?", createdAt: iso(8) },
    { id: "m-4", convoId: "cv-2", role: "ai", content: "## Choosing u — the LIATE rule\n\nPick u from whichever appears **first** in this list:\n\n1. **L**ogarithmic — ln x\n2. **I**nverse trig — arctan x\n3. **A**lgebraic — x², 3x\n4. **T**rigonometric — sin x\n5. **E**xponential — eˣ\n\n### Example: ∫ x·eˣ dx\n- Algebraic (x) beats Exponential (eˣ) → **u = x**, dv = eˣ dx\n- du = dx, v = eˣ\n- Result: x·eˣ − ∫ eˣ dx = **(x − 1)eˣ + C**\n\nThe goal: the new integral must be *simpler* than the old one.", createdAt: iso(8) },
  ];

  const notifs: Notif[] = [
    { id: "nf-1", userId: demoId, kind: "deadline", title: "Assignment due today", body: "Problem Set 7 — Integration techniques is due today.", read: false, createdAt: iso(0, 2) },
    { id: "nf-2", userId: demoId, kind: "recommendation", title: "AI recommendation", body: "Based on your recent activity, you should review Data Structures today.", read: false, createdAt: iso(0, 5) },
    { id: "nf-3", userId: demoId, kind: "result", title: "Quiz result saved", body: "You scored 80% on Data Structures — Trees & Heaps.", read: true, createdAt: iso(4) },
    { id: "nf-4", userId: demoId, kind: "reminder", title: "Study reminder", body: "Your 7-day streak is on the line — 20 minutes keeps it alive.", read: true, createdAt: iso(1) },
  ];

  const usage: Usage[] = [
    { id: "us-1", userId: demoId, kind: "chat", tokens: 812, status: "ok", createdAt: iso(0, 3) },
    { id: "us-2", userId: demoId, kind: "quiz", tokens: 1460, status: "ok", createdAt: iso(1) },
    { id: "us-3", userId: demoId, kind: "summary", tokens: 655, status: "ok", createdAt: iso(2) },
    { id: "us-4", userId: demoId, kind: "homework", tokens: 934, status: "ok", createdAt: iso(3) },
    { id: "us-5", userId: "u-3", kind: "chat", tokens: 540, status: "ok", createdAt: iso(1) },
    { id: "us-6", userId: "u-7", kind: "flashcards", tokens: 720, status: "ok", createdAt: iso(0, 10) },
    { id: "us-7", userId: "u-4", kind: "chat", tokens: 300, status: "limited", createdAt: iso(1) },
    { id: "us-8", userId: "u-8", kind: "studyplan", tokens: 1120, status: "ok", createdAt: iso(0, 20) },
  ];

  const logs: LogEntry[] = [
    { id: "lg-1", actor: "Dr. Amelia Hart", action: "Deactivated user", target: "ahmed@campus.edu", createdAt: iso(12) },
    { id: "lg-2", actor: "Dr. Amelia Hart", action: "Updated plan limits", target: "Free plan daily AI limit → 20", createdAt: iso(15) },
    { id: "lg-3", actor: "Lena Fischer", action: "Resolved report", target: "Report #rp-1", createdAt: iso(6) },
  ];

  const reports: ReportEntry[] = [
    { id: "rp-1", userId: "u-4", type: "Quiz content", detail: "Question in public quiz bank has ambiguous options (Physics — kinematics).", status: "resolved", createdAt: iso(7) },
    { id: "rp-2", userId: "u-3", type: "AI response", detail: "Summarizer dropped a key definition from chapter 4 PDF.", status: "open", createdAt: iso(2) },
  ];

  return { users, courses, notes, assignments, quizzes, attempts, cards, tasks, sessions, convos, messages, notifs, usage, homework: [], logs, reports };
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
  loginGoogle: () => void;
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
        const user: User = {
          id: uid(), name: sanitizeText(data.name, 80), email, password: data.password, role: "student", plan: "free",
          university: sanitizeText(data.university, 120), degree: sanitizeText(data.degree, 120), semester: sanitizeText(data.semester, 60),
          bio: "", goals: [], color: "#4338CA", avatar: null, onboarded: false, verified: true, active: true,
          createdAt: new Date().toISOString(), lastActive: new Date().toISOString(),
        };
        set((s) => ({ users: [...s.users, user], sessionId: user.id, remember: true }));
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
      loginGoogle: () => {
        let user = get().users.find((u) => u.email === "rafaqat.google@gmail.com");
        if (!user) {
          user = {
            id: uid(), name: "Rafaqat Khan", email: "rafaqat.google@gmail.com", password: uid(), role: "student", plan: "free",
            university: "", degree: "", semester: "", bio: "", goals: [], color: "#0284C7", avatar: null, onboarded: false,
            verified: true, active: true, createdAt: new Date().toISOString(), lastActive: new Date().toISOString(),
          };
          set((s) => ({ users: [...s.users, user!] }));
        }
        set({ sessionId: user.id, remember: true });
      },
      logout: () => set({ sessionId: null }),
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
        get().toast("success", "Demo data restored", "All sample records were re-seeded.");
      },
    }),
    {
      name: "aishub-store",
      version: 3,
      partialize: (s) => {
        const { toasts, ...rest } = s;
        void toasts;
        return rest;
      },
      migrate: (persisted, version) => {
        if (version < 3) return { ...seed(), settingsMap: {}, plans: { free: { dailyLimit: 20 }, premium: { dailyLimit: 200 } }, resetCodes: {}, sessionId: null, remember: true, toasts: [] } as unknown as AppState;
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
