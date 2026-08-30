import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { uid, todayKey, addDaysKey } from "./utils";
import { certNumber, flatLessons, lessonCount, type CatalogCourse, type CQ } from "./catalog";

/* ============================================================
   Academy store — enrollments, progress, certificates, XP
   (persisted separately from the main app store)
   ============================================================ */

export interface Enrollment { id: string; userId: string; courseId: string; enrolledAt: string; lastLessonId: string | null; lastAccessed: string; completedAt: string | null }
export interface LessonProgress { userId: string; courseId: string; lessonId: string; pct: number; seconds: number; completedAt: string | null }
export interface Certificate { id: string; certNo: string; userId: string; studentName: string; courseId: string; courseTitle: string; instructor: string; issuedAt: string; score: number }
export interface CourseQuizAttempt { id: string; userId: string; courseId: string; quizId: string; kind: "lesson" | "module" | "final"; score: number; total: number; percent: number; at: string }
export interface Review { id: string; courseId: string; userId: string; name: string; rating: number; text: string; at: string }
export interface XpEntry { userId: string; amount: number; reason: string; at: string }
export interface CourseMeta { status: "draft" | "review" | "published" | "archived"; price?: number; featured?: boolean }

interface AcademyState {
  enrollments: Enrollment[];
  progress: LessonProgress[];
  bookmarks: { userId: string; courseId: string; at: string }[];
  certificates: Certificate[];
  quizAttempts: CourseQuizAttempt[];
  reviews: Review[];
  xpLog: XpEntry[];
  activityDays: Record<string, string[]>;
  lessonNotes: Record<string, string>;
  meta: Record<string, CourseMeta>;
  custom: CatalogCourse[];

  enroll: (courseId: string) => void;
  unenroll: (courseId: string) => void;
  setLastLesson: (courseId: string, lessonId: string) => void;
  recordProgress: (courseId: string, lessonId: string, pct: number, seconds: number) => void;
  completeLesson: (courseId: string, lessonId: string, courseTitle: string) => boolean;
  toggleBookmark: (courseId: string) => void;
  saveQuizAttempt: (courseId: string, quizId: string, kind: CourseQuizAttempt["kind"], answers: { q: CQ; given: string }[]) => CourseQuizAttempt;
  issueCertificate: (course: CatalogCourse, score: number) => Certificate | null;
  addReview: (courseId: string, rating: number, text: string) => void;
  setLessonNote: (lessonId: string, text: string) => void;
  setMeta: (courseId: string, patch: Partial<CourseMeta>) => void;
  addCustom: (c: CatalogCourse) => void;
  removeCustom: (courseId: string) => void;
}

const touchDay = (map: Record<string, string[]>, userId: string): Record<string, string[]> => {
  const key = todayKey();
  const days = map[userId] ?? [];
  if (days.includes(key)) return map;
  return { ...map, [userId]: [...days, key] };
};

export const useAcademy = create<AcademyState>()(
  persist(
    (set, get) => ({
      enrollments: [],
      progress: [],
      bookmarks: [],
      certificates: [],
      quizAttempts: [],
      reviews: [],
      xpLog: [],
      activityDays: {},
      lessonNotes: {},
      meta: {},
      custom: [],

      enroll: (courseId) => {
        const userId = (window as unknown as { __aishUser?: string }).__aishUser ?? "me";
        set((s) => {
          if (s.enrollments.some((e) => e.userId === userId && e.courseId === courseId)) return s;
          const e: Enrollment = { id: uid(), userId, courseId, enrolledAt: new Date().toISOString(), lastLessonId: null, lastAccessed: new Date().toISOString(), completedAt: null };
          return { enrollments: [e, ...s.enrollments], activityDays: touchDay(s.activityDays, userId) };
        });
      },
      unenroll: (courseId) => {
        const userId = (window as unknown as { __aishUser?: string }).__aishUser ?? "me";
        set((s) => ({
          enrollments: s.enrollments.filter((e) => !(e.userId === userId && e.courseId === courseId)),
          progress: s.progress.filter((p) => !(p.userId === userId && p.courseId === courseId)),
        }));
      },
      setLastLesson: (courseId, lessonId) => {
        const userId = (window as unknown as { __aishUser?: string }).__aishUser ?? "me";
        set((s) => ({
          enrollments: s.enrollments.map((e) => (e.userId === userId && e.courseId === courseId ? { ...e, lastLessonId: lessonId, lastAccessed: new Date().toISOString() } : e)),
          activityDays: touchDay(s.activityDays, userId),
        }));
      },
      recordProgress: (courseId, lessonId, pct, seconds) => {
        const userId = (window as unknown as { __aishUser?: string }).__aishUser ?? "me";
        set((s) => {
          const existing = s.progress.find((p) => p.userId === userId && p.courseId === courseId && p.lessonId === lessonId);
          const merged: LessonProgress = existing
            ? { ...existing, pct: Math.max(existing.pct, pct), seconds: Math.max(existing.seconds, seconds) }
            : { userId, courseId, lessonId, pct, seconds, completedAt: null };
          return {
            progress: existing ? s.progress.map((p) => (p === existing ? merged : p)) : [...s.progress, merged],
            activityDays: touchDay(s.activityDays, userId),
          };
        });
      },
      completeLesson: (courseId, lessonId, courseTitle) => {
        const userId = (window as unknown as { __aishUser?: string }).__aishUser ?? "me";
        const s = get();
        const existing = s.progress.find((p) => p.userId === userId && p.courseId === courseId && p.lessonId === lessonId);
        if (existing?.completedAt) return false;
        const nowIso = new Date().toISOString();
        set((st) => ({
          progress: st.progress.some((p) => p.userId === userId && p.courseId === courseId && p.lessonId === lessonId)
            ? st.progress.map((p) => (p.userId === userId && p.courseId === courseId && p.lessonId === lessonId ? { ...p, pct: 100, completedAt: p.completedAt ?? nowIso } : p))
            : [...st.progress, { userId, courseId, lessonId, pct: 100, seconds: 0, completedAt: nowIso }],
          xpLog: [...st.xpLog, { userId, amount: 10, reason: `Lesson completed · ${courseTitle}`, at: nowIso }],
          activityDays: touchDay(st.activityDays, userId),
        }));
        return true;
      },
      toggleBookmark: (courseId) => {
        const userId = (window as unknown as { __aishUser?: string }).__aishUser ?? "me";
        set((s) => {
          const has = s.bookmarks.some((b) => b.userId === userId && b.courseId === courseId);
          return { bookmarks: has ? s.bookmarks.filter((b) => !(b.userId === userId && b.courseId === courseId)) : [{ userId, courseId, at: new Date().toISOString() }, ...s.bookmarks] };
        });
      },
      saveQuizAttempt: (courseId, quizId, kind, answers) => {
        const userId = (window as unknown as { __aishUser?: string }).__aishUser ?? "me";
        const score = answers.filter((a) => a.given === a.q.answer).length;
        const total = answers.length;
        const percent = total ? Math.round((score / total) * 100) : 0;
        const attempt: CourseQuizAttempt = { id: uid(), userId, courseId, quizId, kind, score, total, percent, at: new Date().toISOString() };
        set((s) => ({
          quizAttempts: [attempt, ...s.quizAttempts],
          xpLog: percent >= 70 ? [...s.xpLog, { userId, amount: kind === "final" ? 50 : kind === "module" ? 25 : 15, reason: `Quiz passed · ${percent}%`, at: attempt.at }] : s.xpLog,
          activityDays: touchDay(s.activityDays, userId),
        }));
        return attempt;
      },
      issueCertificate: (course, score) => {
        const userId = (window as unknown as { __aishUser?: string }).__aishUser ?? "me";
        const s = get();
        if (s.certificates.some((c) => c.userId === userId && c.courseId === course.id)) return null;
        const id = uid();
        const cert: Certificate = {
          id, certNo: certNumber(id, course.id), userId, studentName: (window as unknown as { __aishName?: string }).__aishName ?? "Student",
          courseId: course.id, courseTitle: course.title, instructor: course.instructorId, issuedAt: new Date().toISOString(), score,
        };
        set((st) => ({
          certificates: [cert, ...st.certificates],
          enrollments: st.enrollments.map((e) => (e.userId === userId && e.courseId === course.id ? { ...e, completedAt: cert.issuedAt } : e)),
          xpLog: [...st.xpLog, { userId, amount: 100, reason: `Course completed · ${course.title}`, at: cert.issuedAt }],
        }));
        return cert;
      },
      addReview: (courseId, rating, text) => {
        const userId = (window as unknown as { __aishUser?: string }).__aishUser ?? "me";
        const name = (window as unknown as { __aishName?: string }).__aishName ?? "You";
        set((s) => ({ reviews: [{ id: uid(), courseId, userId, name, rating, text, at: new Date().toISOString() }, ...s.reviews] }));
      },
      setLessonNote: (lessonId, text) => set((s) => ({ lessonNotes: { ...s.lessonNotes, [lessonId]: text } })),
      setMeta: (courseId, patch) => set((s) => ({ meta: { ...s.meta, [courseId]: { ...(s.meta[courseId] ?? { status: "published" as const }), ...patch } } })),
      addCustom: (c) => set((s) => ({ custom: [c, ...s.custom] })),
      removeCustom: (courseId) => set((s) => ({ custom: s.custom.filter((c) => c.id !== courseId) })),
    }),
    { name: "aishub-academy", version: 1, storage: createJSONStorage(() => localStorage) }
  )
);

/* ---------------- bridge: expose current user to the academy store ---------------- */

export function bindAcademyUser(userId: string, name: string) {
  (window as unknown as { __aishUser?: string }).__aishUser = userId;
  (window as unknown as { __aishName?: string }).__aishName = name;
}

/* ---------------- selectors ---------------- */

export const myUserId = (): string => (window as unknown as { __aishUser?: string }).__aishUser ?? "me";

export function useCourseProgress(courseId: string | undefined) {
  const progress = useAcademy((s) => s.progress);
  const enrollments = useAcademy((s) => s.enrollments);
  const me = myUserId();
  const course = courseId ? undefined : undefined;
  void course;
  const enr = enrollments.find((e) => e.userId === me && e.courseId === courseId);
  const done = progress.filter((p) => p.userId === me && p.courseId === courseId && p.completedAt).length;
  const total = courseId ? lessonCountById(courseId) : 0;
  const seconds = progress.filter((p) => p.userId === me && p.courseId === courseId).reduce((a, b) => a + b.seconds, 0);
  const pct = total ? Math.round((done / total) * 100) : 0;
  return { enrollment: enr ?? null, done, total, pct, seconds };
}

const cache = new Map<string, number>();
function lessonCountById(courseId: string): number {
  if (cache.has(courseId)) return cache.get(courseId)!;
  // Lazy import avoidance: computed at call time via registered catalog
  const n = registeredCatalog().find((c) => c.id === courseId) ? lessonCount(registeredCatalog().find((c) => c.id === courseId)!) : 0;
  cache.set(courseId, n);
  return n;
}

let catalogRef: CatalogCourse[] = [];
export function registerCatalog(courses: CatalogCourse[]) {
  catalogRef = courses;
}
const registeredCatalog = () => catalogRef;

export function progressFor(courseId: string, courses: CatalogCourse[]) {
  const s = useAcademy.getState();
  const me = myUserId();
  const course = courses.find((c) => c.id === courseId);
  const total = course ? lessonCount(course) : 0;
  const done = s.progress.filter((p) => p.userId === me && p.courseId === courseId && p.completedAt).length;
  const seconds = s.progress.filter((p) => p.userId === me && p.courseId === courseId).reduce((a, b) => a + b.seconds, 0);
  const enrollment = s.enrollments.find((e) => e.userId === me && e.courseId === courseId) ?? null;
  return { enrollment, done, total, pct: total ? Math.round((done / total) * 100) : 0, seconds };
}

export function xpFor(userId: string): number {
  return useAcademy.getState().xpLog.filter((x) => x.userId === userId).reduce((a, b) => a + b.amount, 0);
}

export function streakFor(userId: string): number {
  const days = useAcademy.getState().activityDays[userId] ?? [];
  if (!days.length) return 0;
  const setDays = new Set(days);
  let streak = 0;
  let key = todayKey();
  if (!setDays.has(key)) key = addDaysKey(key, -1); // streak survives until end of next day
  while (setDays.has(key)) {
    streak++;
    key = addDaysKey(key, -1);
  }
  return streak;
}

export function completedLessonsFor(userId: string): { count: number; courseIds: string[]; aiLessons: number } {
  const s = useAcademy.getState();
  const done = s.progress.filter((p) => p.userId === userId && p.completedAt);
  const courseIds = [...new Set(done.map((p) => p.courseId))];
  const aiLessons = done.filter((p) => /-(ai|genai|agentic|ml|dl)-|^(ai-|genai-|llm|rag|multi-agent|prompt-eng)/.test(p.courseId)).length;
  return { count: done.length, courseIds, aiLessons };
}

export function coursesCompleted(userId: string, courses: CatalogCourse[]): CatalogCourse[] {
  const s = useAcademy.getState();
  return courses.filter((c) => s.enrollments.some((e) => e.userId === userId && e.courseId === c.id && e.completedAt));
}

export function passCount(userId: string, minPercent: number): number {
  return useAcademy.getState().quizAttempts.filter((a) => a.userId === userId && a.percent >= minPercent).length;
}

export function seedReviews(courseId: string, seedNames: [string, number, string][]) {
  const s = useAcademy.getState();
  if (s.reviews.some((r) => r.courseId === courseId)) return;
  const nowIso = Date.now();
  useAcademy.setState({
    reviews: [
      ...s.reviews,
      ...seedNames.map(([name, rating, text], i) => ({ id: `seed-${courseId}-${i}`, courseId, userId: `persona-${i}`, name, rating, text, at: new Date(nowIso - (i + 2) * 86400000 * 3).toISOString() })),
    ],
  });
}

/* ============================================================
   Media layer — YouTube video metadata (admin-managed),
   watchlists, course playlists and instructor channel info.
   ============================================================ */

import type { VideoMeta } from "./youtube";
import type { Lesson } from "./catalog";

export interface LessonVideo extends VideoMeta { lessonId: string; courseId: string; order: number; disabled?: boolean }

interface MediaState {
  videos: Record<string, LessonVideo>; // keyed by lessonId — overrides/extends the catalog seed
  watchlist: { userId: string; courseId: string; at: string }[];
  playlists: Record<string, string>; // courseId → YouTube playlist ID
  instructorMeta: Record<string, { channel?: string; channelUrl?: string; bio?: string }>;
  attachVideo: (courseId: string, lessonId: string, meta: VideoMeta, order: number) => void;
  updateVideo: (lessonId: string, patch: Partial<LessonVideo>) => void;
  detachVideo: (lessonId: string) => void;
  toggleWatchlist: (courseId: string) => void;
  setPlaylist: (courseId: string, playlistId: string) => void;
  setInstructorMeta: (instructorId: string, patch: { channel?: string; channelUrl?: string; bio?: string }) => void;
}

export const useMedia = create<MediaState>()(
  persist(
    (set) => ({
      videos: {},
      watchlist: [],
      playlists: {},
      instructorMeta: {},
      attachVideo: (courseId, lessonId, meta, order) =>
        set((s) => ({ videos: { ...s.videos, [lessonId]: { ...meta, lessonId, courseId, order } } })),
      updateVideo: (lessonId, patch) =>
        set((s) => (s.videos[lessonId] ? { videos: { ...s.videos, [lessonId]: { ...s.videos[lessonId], ...patch } } } : s)),
      detachVideo: (lessonId) =>
        set((s) => {
          const { [lessonId]: _removed, ...rest } = s.videos;
          void _removed;
          return { videos: rest };
        }),
      toggleWatchlist: (courseId) => {
        const userId = myUserId();
        set((s) => {
          const has = s.watchlist.some((w) => w.userId === userId && w.courseId === courseId);
          return { watchlist: has ? s.watchlist.filter((w) => !(w.userId === userId && w.courseId === courseId)) : [{ userId, courseId, at: new Date().toISOString() }, ...s.watchlist] };
        });
      },
      setPlaylist: (courseId, playlistId) => set((s) => ({ playlists: { ...s.playlists, [courseId]: playlistId } })),
      setInstructorMeta: (instructorId, patch) =>
        set((s) => ({ instructorMeta: { ...s.instructorMeta, [instructorId]: { ...s.instructorMeta[instructorId], ...patch } } })),
    }),
    { name: "aishub-media", version: 1, storage: createJSONStorage(() => localStorage) }
  )
);

/** Resolve the effective video for a lesson: admin-attached metadata wins over the catalog seed. */
export function resolveVideo(videos: Record<string, LessonVideo>, courseId: string, lesson: Lesson): LessonVideo | null {
  const override = videos[lesson.id];
  if (override) return override.disabled ? null : override;
  if (lesson.yt) {
    return {
      videoId: lesson.yt, title: lesson.title, channel: lesson.ytCh ?? "YouTube", channelUrl: lesson.ytCh === "freeCodeCamp.org" ? "https://www.youtube.com/@freecodecamp" : lesson.ytCh === "3Blue1Brown" ? "https://www.youtube.com/@3blue1brown" : undefined,
      thumbnail: `https://i.ytimg.com/vi/${lesson.yt}/hqdefault.jpg`, durationSec: null, status: "active", lessonId: lesson.id, courseId, order: 0,
    };
  }
  return null;
}
