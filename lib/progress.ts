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
  bestCount: number;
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
  name: RankName;
  nextName: RankName | null;
  points: number;
  nextAt: number | null;
  progress: number;
  remaining: number | null;
};

export type ThemePalette = {
  theme: string | null;
  primary: string;
  secondary: string;
  signature: string | null;
};

export type Trophy = {
  id: string;
  title: string;
  condition: string;
  earned: boolean;
};

const STATUS_RANK: Record<SceneStatus, number> = {
  miss: 0,
  partial: 1,
  perfect: 2,
};

export const RANK_STEPS = [
  { name: "Touriste", min: 0 },
  { name: "Observateur", min: 5 },
  { name: "Décodeur", min: 15 },
  { name: "Stratège", min: 30 },
  { name: "Intouchable", min: 45 },
] as const;

export type RankName = (typeof RANK_STEPS)[number]["name"];

export const THEME_FILTERS = [
  "Conflit",
  "Négociation",
  "Bureau",
  "Sarcasme",
  "Quotidien",
] as const;

export const THEME_PALETTES: Record<
  (typeof THEME_FILTERS)[number],
  { primary: string; secondary: string; signature: string }
> = {
  Conflit: { primary: "#22C55E", secondary: "#F59E0B", signature: "Sang-froid" },
  Négociation: { primary: "#38BDF8", secondary: "#D4AF37", signature: "Closer" },
  Bureau: { primary: "#818CF8", secondary: "#C5CAD6", signature: "Politique interne" },
  Sarcasme: { primary: "#F05438", secondary: "#FB923C", signature: "Lame sèche" },
  Quotidien: { primary: "#F59E0B", secondary: "#FBBF24", signature: "Radar social" },
};

const RANK_DEFAULT_PALETTES: Record<RankName, { primary: string; secondary: string }> = {
  Touriste: { primary: "#E8B86D", secondary: "#F5F2EB" },
  Observateur: { primary: "#93C5FD", secondary: "#E8B86D" },
  Décodeur: { primary: "#34D399", secondary: "#E8B86D" },
  Stratège: { primary: "#818CF8", secondary: "#D4AF37" },
  Intouchable: { primary: "#D4AF37", secondary: "#F5F2EB" },
};

const RANK_UP_LINES: Record<RankName, string> = {
  Touriste: "Le premier cadre est posé.",
  Observateur: "Le cadre se resserre. Tu commences à voir.",
  Décodeur: "Le sous-entendu n'a plus nulle part où se cacher.",
  Stratège: "Tu lis la pièce avant qu'elle ne se joue.",
  Intouchable: "Plus rien ne passe. Le sous-entendu t'appartient.",
};

const STATUSES: SceneStatus[] = ["perfect", "partial", "miss"];

export function emptyProgress(): ProgressState {
  return {
    days: {},
    streak: { count: 0, lastDailyDate: null, bestCount: 0 },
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
    const storedBest =
      streakRecord && typeof streakRecord.bestCount === "number" && streakRecord.bestCount >= 0
        ? Math.floor(streakRecord.bestCount)
        : 0;

    return {
      days,
      streak: { count, lastDailyDate, bestCount: Math.max(count, storedBest) },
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

/** Keep only history entries whose lesson still exists in the current pack. */
export function historyForPack(
  history: Record<string, LessonHistoryEntry>,
  validLessonIds: ReadonlySet<string>,
): Record<string, LessonHistoryEntry> {
  const filtered: Record<string, LessonHistoryEntry> = {};
  for (const [id, entry] of Object.entries(history)) {
    if (validLessonIds.has(id)) filtered[id] = entry;
  }
  return filtered;
}

export function packLessonIds(
  days: { lessons: { id: string }[] }[],
): Set<string> {
  return new Set(days.flatMap((day) => day.lessons.map((lesson) => lesson.id)));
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
    remaining: next ? Math.max(0, next.min - points) : null,
  };
}

/** Absolute fill toward the next rank threshold, matching `X / Y scènes`. */
export function rankBarPercent(points: number, nextAt: number | null): number {
  if (!nextAt) return 100;
  return Math.min(100, Math.round((points / nextAt) * 100));
}

export function rankIndex(name: RankName): number {
  return RANK_STEPS.findIndex((step) => step.name === name);
}

export function rankUpLine(rank: RankName): string {
  return RANK_UP_LINES[rank];
}

export function isThemeName(value: string): value is (typeof THEME_FILTERS)[number] {
  return (THEME_FILTERS as readonly string[]).includes(value);
}

export function dominantTheme(
  history: Record<string, LessonHistoryEntry>,
): (typeof THEME_FILTERS)[number] | null {
  const stats = themeStats(history).filter((stat) => stat.played > 0);
  if (stats.length === 0) return null;

  return [...stats].sort((a, b) => {
    if (b.played !== a.played) return b.played - a.played;
    if (b.rate !== a.rate) return b.rate - a.rate;
    return THEME_FILTERS.indexOf(a.theme as (typeof THEME_FILTERS)[number]) -
      THEME_FILTERS.indexOf(b.theme as (typeof THEME_FILTERS)[number]);
  })[0].theme as (typeof THEME_FILTERS)[number];
}

export function themePalette(theme: string | null, rank: RankName): ThemePalette {
  if (theme && isThemeName(theme)) {
    const palette = THEME_PALETTES[theme];
    return {
      theme,
      primary: palette.primary,
      secondary: palette.secondary,
      signature: palette.signature,
    };
  }

  const fallback = RANK_DEFAULT_PALETTES[rank];
  return {
    theme: null,
    primary: fallback.primary,
    secondary: fallback.secondary,
    signature: null,
  };
}

export function sceneWord(count: number): string {
  return count > 1 ? "scènes" : "scène";
}

export function trophies(
  state: ProgressState,
  totalShots: number,
): Trophy[] {
  const keys = Object.keys(state.lessonHistory).length;
  const shots = completedShotCount(state);
  const perfectShot = Object.values(state.days).some((day) => day.bestScore >= 5);
  const specialist = themeStats(state.lessonHistory).some(
    (stat) => stat.played >= 5 && stat.rate >= 80,
  );
  const seasonDone = totalShots > 0 && shots >= totalShots;

  return [
    {
      id: "first-shot",
      title: "Premier Shot",
      condition: "Terminer un shot",
      earned: shots >= 1,
    },
    {
      id: "perfect-five",
      title: "Sans-faute 5/5",
      condition: "Réussir les 5 scènes d'un shot",
      earned: perfectShot,
    },
    {
      id: "streak-three",
      title: "Flamme 3 jours",
      condition: "Enchaîner 3 shots du jour",
      earned: state.streak.bestCount >= 3,
    },
    {
      id: "ten-keys",
      title: "10 Clés débloquées",
      condition: "Ouvrir 10 clés dans le coffre",
      earned: keys >= 10,
    },
    {
      id: "specialist",
      title: "Spécialiste 80 %+",
      condition: "80 %+ sur au moins 5 scènes d'un thème",
      earned: specialist,
    },
    {
      id: "full-season",
      title: "Saison complète",
      condition: "Terminer tous les shots de la saison",
      earned: seasonDone,
    },
  ];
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
    const count = continues ? streak.count + 1 : 1;
    streak = {
      count,
      lastDailyDate: today,
      bestCount: Math.max(streak.bestCount, count),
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
