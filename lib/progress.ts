/** Client-side progress for the daily shot loop. Safe to import from client components only after mount. */

export const PROGRESS_KEY = "subtext_progress_v1";
export const PROGRESS_EVENT = "subtext-progress";
export const SHOT_EPOCH = "2026-12-01";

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

export type ProgressState = {
  days: Record<string, DayProgress>;
  streak: StreakState;
};

const STATUSES: SceneStatus[] = ["perfect", "partial", "miss"];

export function emptyProgress(): ProgressState {
  return {
    days: {},
    streak: { count: 0, lastDailyDate: null },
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
 * 2026-12-01 maps to the first day of the pack, then the stock loops.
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

    return { days, streak: { count, lastDailyDate } };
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

export function recordShot(
  state: ProgressState,
  day: number,
  results: SceneStatus[],
  isDaily: boolean,
  today: string,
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

  return { days, streak };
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
): string {
  const score = perfectScore(results);
  return [
    `Sous-entendu · Shot #${padShot(day)}`,
    `${statusSquares(results)} (${score}/5) · 🔥 ${streak} j`,
    "english-subtext.vercel.app",
  ].join("\n");
}
