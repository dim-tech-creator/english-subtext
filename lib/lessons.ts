/** Lesson pack types and strict validation. */

export const CEFR_LEVELS = ["A2", "B1", "B2", "C1"] as const;
export const LEVEL_LABELS = ["Signal", "Mécanique", "Nuance", "Réplique"] as const;
export const MEDIA_TYPES = ["Série", "Film"] as const;
export const MOODS = ["chemistry", "steel", "throne", "sharp", "nocturne"] as const;

/** Calendar used to rotate the day's pack. The app is written for this timezone. */
export const PACK_TIME_ZONE = "Europe/Paris";

export type CefrLevel = (typeof CEFR_LEVELS)[number];
export type LevelLabel = (typeof LEVEL_LABELS)[number];
export type MediaType = (typeof MEDIA_TYPES)[number];
export type Mood = (typeof MOODS)[number];

export type Question = {
  prompt: string;
  options: string[];
  answer_index: number;
  explanation: string;
};

export type LessonClip = {
  youtubeId: string;
  start?: number;
  end?: number;
  fullDuration?: string;
};

export type Lesson = {
  id: string;
  cefr_level: CefrLevel;
  level_label: LevelLabel;
  theme: string;
  media_title: string;
  media_type: MediaType;
  character: string;
  grammar_notion: string;
  highlighted_phrase: string;
  context: string;
  quote: string;
  literal_meaning: string;
  real_subtext: string;
  rule_explanation: string;
  youtube_id: string | null;
  start_sec: number | null;
  end_sec: number | null;
  questions: Question[];
  mood?: Mood;
  clip?: LessonClip;
};

export type DayPack = {
  day: number;
  title: string;
  lessons: Lesson[];
};

export type LessonsPack = {
  days: DayPack[];
};

const LESSON_KEYS = [
  "id",
  "cefr_level",
  "level_label",
  "theme",
  "media_title",
  "media_type",
  "character",
  "grammar_notion",
  "highlighted_phrase",
  "context",
  "quote",
  "literal_meaning",
  "real_subtext",
  "rule_explanation",
  "youtube_id",
  "start_sec",
  "end_sec",
  "questions",
  "mood",
  "clip",
] as const;

const REQUIRED_LESSON_KEYS = LESSON_KEYS.filter(
  (key) => key !== "mood" && key !== "clip",
);

const QUESTION_KEYS = [
  "prompt",
  "options",
  "answer_index",
  "explanation",
] as const;

const DAY_KEYS = ["day", "title", "lessons"] as const;

const ID_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const YOUTUBE_ID_PATTERN = /^[A-Za-z0-9_-]{11}$/;
const CLIP_KEYS = ["youtubeId", "start", "end", "fullDuration"] as const;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readString(
  value: unknown,
  path: string,
  errors: string[],
): string | null {
  if (typeof value !== "string" || value.trim().length === 0) {
    errors.push(`${path} doit être une chaîne non vide`);
    return null;
  }
  return value.trim();
}

function readStringOrNull(
  value: unknown,
  path: string,
  errors: string[],
): string | null | undefined {
  if (value === null) return null;
  if (typeof value !== "string" || value.trim().length === 0) {
    errors.push(`${path} doit être une chaîne ou null`);
    return undefined;
  }
  return value.trim();
}

function readNumberOrNull(
  value: unknown,
  path: string,
  errors: string[],
): number | null | undefined {
  if (value === null) return null;
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) {
    errors.push(`${path} doit être un nombre positif ou null`);
    return undefined;
  }
  return value;
}

function rejectUnknownKeys(
  value: Record<string, unknown>,
  allowed: readonly string[],
  path: string,
  errors: string[],
) {
  for (const key of Object.keys(value)) {
    if (!allowed.includes(key)) {
      errors.push(`${path} contient une clé inattendue : ${key}`);
    }
  }
}

function requireKeys(
  value: Record<string, unknown>,
  required: readonly string[],
  path: string,
  errors: string[],
) {
  for (const key of required) {
    if (!(key in value)) {
      errors.push(`${path}.${key} est obligatoire`);
    }
  }
}

function readOptionalSeconds(
  value: unknown,
  path: string,
  errors: string[],
): number | undefined {
  if (value === undefined) return undefined;
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) {
    errors.push(`${path} doit être un nombre positif ou nul`);
    return undefined;
  }
  return value;
}

function parseClip(
  value: unknown,
  path: string,
  errors: string[],
): LessonClip | null {
  if (!isRecord(value)) {
    errors.push(`${path} doit être un objet`);
    return null;
  }

  rejectUnknownKeys(value, CLIP_KEYS, path, errors);
  requireKeys(value, ["youtubeId"], path, errors);

  const youtubeId = readString(value.youtubeId, `${path}.youtubeId`, errors);
  if (youtubeId && !YOUTUBE_ID_PATTERN.test(youtubeId)) {
    errors.push(`${path}.youtubeId doit être un identifiant YouTube de 11 caractères`);
  }

  const start = readOptionalSeconds(value.start, `${path}.start`, errors);
  const end = readOptionalSeconds(value.end, `${path}.end`, errors);
  if (typeof start === "number" && typeof end === "number" && end <= start) {
    errors.push(`${path}.end doit être supérieur à start`);
  }

  let fullDuration: string | undefined;
  if (value.fullDuration !== undefined) {
    const duration = readString(value.fullDuration, `${path}.fullDuration`, errors);
    if (duration) fullDuration = duration;
  }

  if (!youtubeId || !YOUTUBE_ID_PATTERN.test(youtubeId)) {
    return null;
  }

  return {
    youtubeId,
    ...(typeof start === "number" ? { start } : {}),
    ...(typeof end === "number" ? { end } : {}),
    ...(fullDuration ? { fullDuration } : {}),
  };
}

function parseQuestion(
  value: unknown,
  path: string,
  errors: string[],
): Question | null {
  if (!isRecord(value)) {
    errors.push(`${path} doit être un objet`);
    return null;
  }

  rejectUnknownKeys(value, QUESTION_KEYS, path, errors);
  requireKeys(value, QUESTION_KEYS, path, errors);

  const prompt = readString(value.prompt, `${path}.prompt`, errors);
  const explanation = readString(
    value.explanation,
    `${path}.explanation`,
    errors,
  );

  const options: string[] = [];
  if (!Array.isArray(value.options)) {
    errors.push(`${path}.options doit être un tableau`);
  } else if (value.options.length < 2) {
    errors.push(`${path}.options doit contenir au moins 2 réponses`);
  } else {
    value.options.forEach((option, index) => {
      const text = readString(option, `${path}.options[${index}]`, errors);
      if (text) options.push(text);
    });
    if (new Set(options).size !== options.length) {
      errors.push(`${path}.options contient des doublons`);
    }
  }

  const answerIndex = value.answer_index;
  if (
    typeof answerIndex !== "number" ||
    !Number.isInteger(answerIndex) ||
    answerIndex < 0 ||
    answerIndex >= (Array.isArray(value.options) ? value.options.length : 0)
  ) {
    errors.push(`${path}.answer_index doit désigner une option existante`);
  }

  if (!prompt || !explanation || options.length < 2 || typeof answerIndex !== "number") {
    return null;
  }

  return {
    prompt,
    options,
    answer_index: answerIndex,
    explanation,
  };
}

function parseLesson(
  value: unknown,
  path: string,
  errors: string[],
): Lesson | null {
  if (!isRecord(value)) {
    errors.push(`${path} doit être un objet`);
    return null;
  }

  rejectUnknownKeys(value, LESSON_KEYS, path, errors);
  requireKeys(value, REQUIRED_LESSON_KEYS, path, errors);

  const id = readString(value.id, `${path}.id`, errors);
  if (id && !ID_PATTERN.test(id)) {
    errors.push(`${path}.id doit être en kebab-case`);
  }

  const theme = readString(value.theme, `${path}.theme`, errors);
  const mediaTitle = readString(value.media_title, `${path}.media_title`, errors);
  const character = readString(value.character, `${path}.character`, errors);
  const grammar = readString(value.grammar_notion, `${path}.grammar_notion`, errors);
  const highlighted = readString(
    value.highlighted_phrase,
    `${path}.highlighted_phrase`,
    errors,
  );
  const context = readString(value.context, `${path}.context`, errors);
  const quote = readString(value.quote, `${path}.quote`, errors);
  const literal = readString(
    value.literal_meaning,
    `${path}.literal_meaning`,
    errors,
  );
  const subtext = readString(value.real_subtext, `${path}.real_subtext`, errors);
  const rule = readString(
    value.rule_explanation,
    `${path}.rule_explanation`,
    errors,
  );

  const cefr = value.cefr_level;
  if (typeof cefr !== "string" || !CEFR_LEVELS.includes(cefr as CefrLevel)) {
    errors.push(`${path}.cefr_level doit être l'un de : ${CEFR_LEVELS.join(", ")}`);
  }

  const levelLabel = value.level_label;
  if (
    typeof levelLabel !== "string" ||
    !LEVEL_LABELS.includes(levelLabel as LevelLabel)
  ) {
    errors.push(
      `${path}.level_label doit être l'un de : ${LEVEL_LABELS.join(", ")}`,
    );
  }

  const mediaType = value.media_type;
  if (
    typeof mediaType !== "string" ||
    !MEDIA_TYPES.includes(mediaType as MediaType)
  ) {
    errors.push(`${path}.media_type doit être « Série » ou « Film »`);
  }

  if (quote && highlighted && !quote.includes(highlighted)) {
    errors.push(
      `${path}.highlighted_phrase doit apparaître exactement dans quote`,
    );
  }

  const mood = value.mood;
  if (
    mood !== undefined &&
    (typeof mood !== "string" || !MOODS.includes(mood as Mood))
  ) {
    errors.push(`${path}.mood doit être l'un de : ${MOODS.join(", ")}`);
  }

  const clip =
    value.clip === undefined ? undefined : parseClip(value.clip, `${path}.clip`, errors);

  const youtubeId = readStringOrNull(value.youtube_id, `${path}.youtube_id`, errors);
  const startSec = readNumberOrNull(value.start_sec, `${path}.start_sec`, errors);
  const endSec = readNumberOrNull(value.end_sec, `${path}.end_sec`, errors);
  if (
    typeof startSec === "number" &&
    typeof endSec === "number" &&
    endSec <= startSec
  ) {
    errors.push(`${path}.end_sec doit être supérieur à start_sec`);
  }

  const questions: Question[] = [];
  if (!Array.isArray(value.questions)) {
    errors.push(`${path}.questions doit être un tableau`);
  } else if (value.questions.length < 1) {
    errors.push(`${path}.questions ne doit pas être vide`);
  } else {
    value.questions.forEach((question, index) => {
      const parsed = parseQuestion(
        question,
        `${path}.questions[${index}]`,
        errors,
      );
      if (parsed) questions.push(parsed);
    });
  }

  if (
    !id ||
    typeof cefr !== "string" ||
    !CEFR_LEVELS.includes(cefr as CefrLevel) ||
    typeof levelLabel !== "string" ||
    !LEVEL_LABELS.includes(levelLabel as LevelLabel) ||
    !theme ||
    !mediaTitle ||
    typeof mediaType !== "string" ||
    !MEDIA_TYPES.includes(mediaType as MediaType) ||
    !character ||
    !grammar ||
    !highlighted ||
    !context ||
    !quote ||
    !literal ||
    !subtext ||
    !rule ||
    youtubeId === undefined ||
    startSec === undefined ||
    endSec === undefined ||
    questions.length < 1 ||
    (value.clip !== undefined && !clip)
  ) {
    return null;
  }

  return {
    id,
    cefr_level: cefr as CefrLevel,
    level_label: levelLabel as LevelLabel,
    theme,
    media_title: mediaTitle,
    media_type: mediaType as MediaType,
    character,
    grammar_notion: grammar,
    highlighted_phrase: highlighted,
    context,
    quote,
    literal_meaning: literal,
    real_subtext: subtext,
    rule_explanation: rule,
    youtube_id: youtubeId,
    start_sec: startSec,
    end_sec: endSec,
    questions,
    ...(typeof mood === "string" && MOODS.includes(mood as Mood)
      ? { mood: mood as Mood }
      : {}),
    ...(clip ? { clip } : {}),
  };
}

function parseDay(
  value: unknown,
  path: string,
  errors: string[],
  lessonIds: Set<string>,
): DayPack | null {
  if (!isRecord(value)) {
    errors.push(`${path} doit être un objet`);
    return null;
  }

  rejectUnknownKeys(value, DAY_KEYS, path, errors);
  requireKeys(value, DAY_KEYS, path, errors);

  const day = value.day;
  if (typeof day !== "number" || !Number.isInteger(day) || day < 1) {
    errors.push(`${path}.day doit être un entier à partir de 1`);
  }

  const title = readString(value.title, `${path}.title`, errors);
  const lessons: Lesson[] = [];

  if (!Array.isArray(value.lessons)) {
    errors.push(`${path}.lessons doit être un tableau`);
  } else if (value.lessons.length === 0) {
    errors.push(`${path}.lessons ne doit pas être vide`);
  } else {
    value.lessons.forEach((lesson, index) => {
      const parsed = parseLesson(lesson, `${path}.lessons[${index}]`, errors);
      if (!parsed) return;
      if (lessonIds.has(parsed.id)) {
        errors.push(`id en double : ${parsed.id}`);
      }
      lessonIds.add(parsed.id);
      lessons.push(parsed);
    });
  }

  if (
    typeof day !== "number" ||
    !Number.isInteger(day) ||
    day < 1 ||
    !title ||
    lessons.length === 0
  ) {
    return null;
  }

  return { day, title, lessons };
}

/** Validates lessons-pack.json. Throws a single error listing every problem. */
export function parseLessonsPack(input: unknown): LessonsPack {
  const errors: string[] = [];

  if (!isRecord(input)) {
    throw new Error("lessons-pack.json doit être un objet { days: [...] }");
  }

  rejectUnknownKeys(input, ["days"], "racine", errors);

  if (!Array.isArray(input.days)) {
    throw new Error("lessons-pack.json : « days » doit être un tableau");
  }

  if (input.days.length === 0) {
    errors.push("days ne doit pas être vide");
  }

  const days: DayPack[] = [];
  const dayNumbers = new Set<number>();
  const lessonIds = new Set<string>();

  input.days.forEach((day, index) => {
    const parsed = parseDay(day, `days[${index}]`, errors, lessonIds);
    if (!parsed) return;
    if (dayNumbers.has(parsed.day)) {
      errors.push(`day en double : ${parsed.day}`);
    }
    dayNumbers.add(parsed.day);
    days.push(parsed);
  });

  if (errors.length > 0) {
    throw new Error(`lessons-pack.json invalide :\n- ${errors.join("\n- ")}`);
  }

  days.sort((a, b) => a.day - b.day);
  return { days };
}

/**
 * Index of the day to show for a calendar date, looping over the pack.
 * Day 1 is index 0. The same date always maps to the same day.
 */
export function dayIndexForDate(date: Date, dayCount: number): number {
  if (dayCount <= 0) {
    throw new Error("dayCount doit être positif");
  }

  const ymd = new Intl.DateTimeFormat("en-CA", {
    timeZone: PACK_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
  const [year, month, day] = ymd.split("-").map(Number);
  const dayNumber = Math.floor(Date.UTC(year, month - 1, day) / 86_400_000);
  return ((dayNumber % dayCount) + dayCount) % dayCount;
}
