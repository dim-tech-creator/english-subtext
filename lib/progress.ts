/** Client-side progress for the daily shot loop. Safe to import from client components only after mount. */

export const PROGRESS_KEY = "subtext_progress_v1";
export const PROGRESS_EVENT = "subtext-progress";
export const SHOT_EPOCH = "2026-12-19";

export type SceneStatus = "perfect" | "partial" | "miss";

export type DayProgress = {
  bestScore: number;
  lastScore: number;
  lastResults: SceneStatus[];
  completedAt: string;
};

export type StreakState = {
  count: number;
  lastDailyDate: string | null;
};

export type LessonHistoryEntry = {
  status: SceneStatus;
  theme: string;
  unlockedAt: string;
};

export type ProgressState = {
  days: Record<string, DayProgress>;
  streak: StreakState;
  lessonHistory: Record<string, LessonHistoryEntry>;
};

export type LessonResult = {
  id: string;
  theme: string;
  status: SceneStatus;
};

export type RankInfo = {
  name: string;
  nextName: string | null;
  points: number;
  nextAt: number | null;
  progress: number;
};

const STATUS_RANK: Record<SceneStatus, number> = {
  miss: 0,
  partial: 1,
  perfect: 2,
};

const RANK_STEPS = [
  { name: "Touriste", min: 0 },
  { name: "Observateur", min: 5 },
  { name: "Décodeur", min: 15 },
  { name: "Stratège", min: 30 },
  { name: "Intouchable", min: 45 },
] as const;

const STATUSES: SceneStatus[] = ["perfect", "partial", "miss"];

export function emptyProgress(): ProgressState {
  return {
    days: {},
    streak: { count: 0, lastDailyDate: null },
    lessonHistory: {},
  };
}

/** Local calendar date, YYYY-MM-DD. */
export function localDateString(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function utcDayNumber(ymd: string): number {
  const [year, month, day] = ymd.split("-").map(Number);
  return Math.floor(Date.UTC(year, month - 1, day) / 86_400_000);
}

function ymdFromUtcDay(dayNumber: number): string {
  const date = new Date(dayNumber * 86_400_000);
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function shiftDate(ymd: string, deltaDays: number): string {
  return ymdFromUtcDay(utcDayNumber(ymd) + deltaDays);
}

/**
 * Same shot for everyone on a given local date.
 * 2026-12-19 maps to the first day of the pack, then the stock loops.
 */
export function shotIndexForDate(date: Date, dayCount: number): number {
  if (dayCount <= 0) return 0;
  const diff = utcDayNumber(localDateString(date)) - utcDayNumber(SHOT_EPOCH);
  return ((diff % dayCount) + dayCount) % dayCount;
}

export function sceneStatus(correctCount: number, questionCount: number): SceneStatus {
  if (questionCount > 0 && correctCount === questionCount) return "perfect";
  if (correctCount <= 0) return "miss";
  return "partial";
}

export function perfectScore(results: SceneStatus[]): number {
  return results.filter((status) => status === "perfect").length;
}

/** Broken streak displays as 0 when the last daily play is older than yesterday. */
export function displayedStreak(streak: StreakState, today: string): number {
  if (!streak.lastDailyDate) return 0;
  if (streak.lastDailyDate === today || streak.lastDailyDate === shiftDate(today, -1)) {
    return streak.count;
  }
  return 0;
}

export function completedToday(progress: DayProgress | undefined, today: string): boolean {
  if (!progress?.completedAt) return false;
  return localDateString(new Date(progress.completedAt)) === today;
}

function isStatus(value: unknown): value is SceneStatus {
  return typeof value === "string" && STATUSES.includes(value as SceneStatus);
}

function readLessonHistory(value: unknown): Record<string, LessonHistoryEntry> {
  if (typeof value !== "object" || value === null) return {};
  const history: Record<string, LessonHistoryEntry> = {};

  for (const [id, entry] of Object.entries(value)) {
    if (typeof entry !== "object" || entry === null) continue;
    const record = entry as Record<string, unknown>;
    if (
      !isStatus(record.status) ||
      typeof record.theme !== "string" ||
      typeof record.unlockedAt !== "string"
    ) {
      continue;
    }
    history[id] = {
      status: record.status,
      theme: record.theme,
      unlockedAt: record.unlockedAt,
    };
  }

  return history;
}

function readDayProgress(value: unknown): DayProgress | null {
  if (typeof value !== "object" || value === null) return null;
  const record = value as Record<string, unknown>;
  if (
    typeof record.bestScore !== "number" ||
    typeof record.lastScore !== "number" ||
    typeof record.completedAt !== "string" ||
    !Array.isArray(record.lastResults) ||
    !record.lastResults.every(isStatus)
  ) {
    return null;
  }

  return {
    bestScore: record.bestScore,
    lastScore: record.lastScore,
    lastResults: record.lastResults,
    completedAt: record.completedAt,
  };
}

export function loadProgress(): ProgressState {
  try {
    const raw = window.localStorage.getItem(PROGRESS_KEY);
    if (!raw) return emptyProgress();
    const parsed = JSON.parse(raw) as unknown;
    if (typeof parsed !== "object" || parsed === null) return emptyProgress();

    const record = parsed as Record<string, unknown>;
    const days: Record<string, DayProgress> = {};
    if (typeof record.days === "object" && record.days !== null) {
      for (const [key, value] of Object.entries(record.days)) {
        const day = readDayProgress(value);
        if (day) days[key] = day;
      }
    }

    const streakRecord =
      typeof record.streak === "object" && record.streak !== null
        ? (record.streak as Record<string, unknown>)
        : null;
    const count =
      streakRecord && typeof streakRecord.count === "number" && streakRecord.count >= 0
        ? Math.floor(streakRecord.count)
        : 0;
    const lastDailyDate =
      streakRecord && typeof streakRecord.lastDailyDate === "string"
        ? streakRecord.lastDailyDate
        : null;

    return {
      days,
      streak: { count, lastDailyDate },
      lessonHistory: readLessonHistory(record.lessonHistory),
    };
  } catch {
    return emptyProgress();
  }
}

export function saveProgress(state: ProgressState): void {
  window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(state));
  window.dispatchEvent(new Event(PROGRESS_EVENT));
}

export function subscribeProgress(onStoreChange: () => void): () => void {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener(PROGRESS_EVENT, onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener(PROGRESS_EVENT, onStoreChange);
  };
}

export function progressSnapshot(): string {
  return window.localStorage.getItem(PROGRESS_KEY) ?? "";
}

export function betterStatus(current: SceneStatus | undefined, next: SceneStatus): SceneStatus {
  if (!current) return next;
  return STATUS_RANK[next] > STATUS_RANK[current] ? next : current;
}

export function completedShotCount(state: ProgressState): number {
  return Object.keys(state.days).length;
}

/** First visit highlights Shot #01. After one completed shot, follow the calendar. */
export function featuredDayNumber(
  dayNumbers: number[],
  state: ProgressState,
  date: Date,
): number {
  if (dayNumbers.length === 0) return 1;
  if (completedShotCount(state) === 0) return dayNumbers[0];
  return dayNumbers[shotIndexForDate(date, dayNumbers.length)] ?? dayNumbers[0];
}

export function rankPoints(history: Record<string, LessonHistoryEntry>): number {
  let points = 0;
  for (const entry of Object.values(history)) {
    if (entry.status === "perfect") points += 1;
    else if (entry.status === "partial") points += 0.5;
  }
  return Math.round(points);
}

export function rankInfo(history: Record<string, LessonHistoryEntry>): RankInfo {
  const points = rankPoints(history);
  let index = 0;
  for (let step = 0; step < RANK_STEPS.length; step += 1) {
    if (points >= RANK_STEPS[step].min) index = step;
  }

  const current = RANK_STEPS[index];
  const next = RANK_STEPS[index + 1] ?? null;
  const span = next ? next.min - current.min : 1;
  const gained = next ? points - current.min : span;

  return {
    name: current.name,
    nextName: next?.name ?? null,
    points,
    nextAt: next?.min ?? null,
    progress: next ? Math.min(100, Math.round((gained / span) * 100)) : 100,
  };
}

export function recordShot(
  state: ProgressState,
  day: number,
  results: SceneStatus[],
  isDaily: boolean,
  today: string,
  lessons: LessonResult[] = [],
): ProgressState {
  const score = perfectScore(results);
  const previous = state.days[String(day)];
  const days = {
    ...state.days,
    [String(day)]: {
      bestScore: Math.max(previous?.bestScore ?? 0, score),
      lastScore: score,
      lastResults: results,
      completedAt: new Date().toISOString(),
    },
  };

  let streak = state.streak;
  if (isDaily && streak.lastDailyDate !== today) {
    const continues = streak.lastDailyDate === shiftDate(today, -1);
    streak = {
      count: continues ? streak.count + 1 : 1,
      lastDailyDate: today,
    };
  }

  const lessonHistory = { ...state.lessonHistory };
  const unlockedAt = new Date().toISOString();
  for (const lesson of lessons) {
    const previous = lessonHistory[lesson.id];
    lessonHistory[lesson.id] = {
      status: betterStatus(previous?.status, lesson.status),
      theme: lesson.theme,
      unlockedAt: previous?.unlockedAt ?? unlockedAt,
    };
  }

  return { days, streak, lessonHistory };
}

export function msUntilLocalMidnight(now = new Date()): number {
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  return Math.max(0, midnight.getTime() - now.getTime());
}

export function formatCountdown(ms: number): string {
  const total = Math.floor(ms / 1000);
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${pad(hours)}h ${pad(minutes)}m ${pad(seconds)}s`;
}

export function statusSquares(results: SceneStatus[]): string {
  return results
    .map((status) => (status === "perfect" ? "🟩" : status === "partial" ? "🟨" : "🟥"))
    .join("");
}

export function padShot(day: number): string {
  return String(day).padStart(2, "0");
}

export function shareText(
  day: number,
  results: SceneStatus[],
  streak: number,
  rankName: string,
): string {
  const score = perfectScore(results);
  return [
    `Sous-entendu · Shot #${padShot(day)}`,
    `${statusSquares(results)} (${score}/5) · 🔥 ${streak} j`,
    `Rang : ${rankName}`,
    "english-subtext.vercel.app",
  ].join("\n");
}

export const THEME_FILTERS = [
  "Conflit",
  "Négociation",
  "Bureau",
  "Sarcasme",
  "Quotidien",
] as const;

export type ThemeStat = {
  theme: string;
  played: number;
  rate: number;
};

export function themeStats(
  history: Record<string, LessonHistoryEntry>,
): ThemeStat[] {
  return THEME_FILTERS.map((theme) => {
    const entries = Object.values(history).filter((entry) => entry.theme === theme);
    const points = entries.reduce((sum, entry) => {
      if (entry.status === "perfect") return sum + 1;
      if (entry.status === "partial") return sum + 0.5;
      return sum;
    }, 0);
    return {
      theme,
      played: entries.length,
      rate: entries.length === 0 ? 0 : Math.round((points / entries.length) * 100),
    };
  });
}

export function precisionRate(history: Record<string, LessonHistoryEntry>): number {
  const entries = Object.values(history);
  if (entries.length === 0) return 0;
  const points = entries.reduce((sum, entry) => {
    if (entry.status === "perfect") return sum + 1;
    if (entry.status === "partial") return sum + 0.5;
    return sum;
  }, 0);
  return Math.round((points / entries.length) * 100);
}
