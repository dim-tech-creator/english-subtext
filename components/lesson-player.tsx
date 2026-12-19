"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type RefObject } from "react";
import type { DayPack, Lesson } from "@/lib/lessons";
import { moodNameOf, moodStyle, shotMood, type MoodName, type MoodStyle } from "@/lib/moods";
import { MoodArtwork } from "@/components/mood-artwork";
import { VideoClip } from "@/components/video-clip";
import { ProfileView } from "@/components/profile-view";
import { RankAvatar } from "@/components/rank-avatar";
import {
  completedToday,
  displayedStreak,
  dominantTheme,
  emptyProgress,
  featuredDayNumber,
  formatCountdown,
  historyForPack,
  loadProgress,
  localDateString,
  msUntilLocalMidnight,
  packLessonIds,
  padShot,
  perfectScore,
  progressSnapshot,
  rankBarPercent,
  rankInfo,
  rankUpLine,
  recordShot,
  saveProgress,
  sceneStatus,
  sceneWord,
  shareText,
  statusSquares,
  subscribeProgress,
  THEME_FILTERS,
  themePalette,
  type ProgressState,
  type RankName,
  type SceneStatus,
} from "@/lib/progress";

type LessonPlayerProps = {
  days: DayPack[];
};

type View = "hub" | "play" | "debrief";

export function LessonPlayer({ days }: LessonPlayerProps) {
  const mounted = useSyncExternalStore(subscribeProgress, () => true, () => false);
  const progressJson = useSyncExternalStore(subscribeProgress, progressSnapshot, () => "");
  const progress = mounted && progressJson ? loadProgress() : emptyProgress();
  const validLessonIds = packLessonIds(days);
  const packHistory = historyForPack(progress.lessonHistory, validLessonIds);
  const packProgress = { ...progress, lessonHistory: packHistory };
  const today = mounted ? localDateString() : null;
  const [view, setView] = useState<View>("hub");
  const [activeDay, setActiveDay] = useState<number | null>(null);
  const [sessionResults, setSessionResults] = useState<SceneStatus[]>([]);
  const [sessionKey, setSessionKey] = useState(0);

  const featuredDay = today
    ? featuredDayNumber(
        days.map((day) => day.day),
        progress,
        new Date(`${today}T12:00:00`),
      )
    : (days[0]?.day ?? 1);
  const dailyDay = days.find((day) => day.day === featuredDay) ?? days[0];
  const streak = today ? displayedStreak(progress.streak, today) : 0;
  const completedCount = days.filter((day) => progress.days[String(day.day)]).length;
  const rank = rankInfo(packHistory);
  const keyCount = Object.keys(packHistory).length;
  const totalKeys = days.reduce((sum, day) => sum + day.lessons.length, 0);
  const theme = mounted ? dominantTheme(packHistory) : null;
  const [debriefMeta, setDebriefMeta] = useState({
    rankName: rank.name,
    previousRankName: rank.name,
    rankUp: false,
    newKeys: 0,
    nextName: rank.nextName,
    progress: rankBarPercent(rank.points, rank.nextAt),
    previousProgress: rankBarPercent(rank.points, rank.nextAt),
    points: rank.points,
    nextAt: rank.nextAt,
    remaining: rank.remaining,
    gain: 0,
    theme: null as string | null,
  });

  function startShot(day: number) {
    setActiveDay(day);
    setSessionResults([]);
    setSessionKey((current) => current + 1);
    setView("play");
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  function finishShot(
    results: SceneStatus[],
    lessons: { id: string; theme: string; status: SceneStatus }[],
  ) {
    if (activeDay === null || !today) return;
    const isDaily = dailyDay?.day === activeDay;
    const beforeRank = rankInfo(packHistory);
    const beforeKeys = Object.keys(packHistory).length;
    const next = recordShot(progress, activeDay, results, isDaily, today, lessons);
    const nextPackHistory = historyForPack(next.lessonHistory, validLessonIds);
    const afterRank = rankInfo(nextPackHistory);
    saveProgress(next);
    setSessionResults(results);
    setDebriefMeta({
      rankName: afterRank.name,
      previousRankName: beforeRank.name,
      rankUp: afterRank.name !== beforeRank.name,
      newKeys: Object.keys(nextPackHistory).length - beforeKeys,
      nextName: afterRank.nextName,
      progress: rankBarPercent(afterRank.points, afterRank.nextAt),
      previousProgress:
        afterRank.name !== beforeRank.name
          ? 0
          : rankBarPercent(beforeRank.points, beforeRank.nextAt),
      points: afterRank.points,
      nextAt: afterRank.nextAt,
      remaining: afterRank.remaining,
      gain: Math.max(0, afterRank.points - beforeRank.points),
      theme: dominantTheme(nextPackHistory),
    });
    setView("debrief");
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  function backToHub() {
    setView("hub");
    setActiveDay(null);
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  const playing = days.find((day) => day.day === activeDay) ?? null;

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-xl flex-col px-4 py-6">
      {view === "hub" || !playing ? (
        <Hub
          days={days}
          mounted={mounted}
          progress={packProgress}
          today={today}
          dailyDay={dailyDay?.day ?? null}
          streak={streak}
          completedCount={completedCount}
          rankName={rank.name}
          theme={theme}
          keyCount={keyCount}
          totalKeys={totalKeys}
          onStart={startShot}
        />
      ) : view === "play" ? (
        <ShotPlayer
          key={`${playing.day}-${sessionKey}`}
          day={playing}
          onBack={backToHub}
          onFinish={finishShot}
        />
      ) : (
        <Debrief
          day={playing}
          results={sessionResults}
          isDaily={dailyDay?.day === playing.day}
          streak={streak}
          rankName={debriefMeta.rankName}
          previousRankName={debriefMeta.previousRankName}
          rankUp={debriefMeta.rankUp}
          newKeys={debriefMeta.newKeys}
          nextName={debriefMeta.nextName}
          rankProgress={debriefMeta.progress}
          previousProgress={debriefMeta.previousProgress}
          points={debriefMeta.points}
          nextAt={debriefMeta.nextAt}
          remaining={debriefMeta.remaining}
          gain={debriefMeta.gain}
          theme={debriefMeta.theme}
          onReplay={() => startShot(playing.day)}
          onHub={backToHub}
        />
      )}
    </div>
  );
}

function Hub({
  days,
  mounted,
  progress,
  today,
  dailyDay,
  streak,
  completedCount,
  rankName,
  theme,
  keyCount,
  totalKeys,
  onStart,
}: {
  days: DayPack[];
  mounted: boolean;
  progress: ProgressState;
  today: string | null;
  dailyDay: number | null;
  streak: number;
  completedCount: number;
  rankName: RankName;
  theme: string | null;
  keyCount: number;
  totalKeys: number;
  onStart: (day: number) => void;
}) {
  const [tab, setTab] = useState<"shots" | "profil" | "cles">("shots");
  const [themeFilter, setThemeFilter] = useState<string>("Tous");
  const daily = days.find((day) => day.day === dailyDay) ?? days[0];
  const dailyProgress = daily ? progress.days[String(daily.day)] : undefined;
  const dailyDone = Boolean(today && completedToday(dailyProgress, today));
  const keys = days.flatMap((day) =>
    day.lessons.map((lesson) => ({ day: day.day, lesson })),
  );
  const visibleKeys = keys.filter(
    ({ lesson }) => themeFilter === "Tous" || lesson.theme === themeFilter,
  );
  const dailyMoodName = daily ? shotMood(daily.lessons) : "default";
  const dailyMood = moodStyle(dailyMoodName === "default" ? undefined : dailyMoodName);

  return (
    <>
      <header className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-muted">
            Shot du jour
          </p>
          <h1 className="font-serif text-[2rem] leading-none tracking-tight text-ink">
            Sous-entendu
          </h1>
        </div>
        <div className="flex items-start gap-2.5 pt-1 text-right text-sm leading-6 text-ink">
          <RankAvatar
            rank={mounted ? rankName : "Touriste"}
            theme={theme}
            size={34}
            glow
          />
          <div>
            <p className="font-medium">{mounted ? rankName : "Touriste"}</p>
            <p>🔥 {mounted ? streak : 0} j</p>
            <p className="text-muted">
              {mounted ? completedCount : 0} / {days.length} shots
            </p>
          </div>
        </div>
      </header>

      <nav aria-label="Hub" className="mt-5 flex gap-4 border-b border-line pb-2 text-sm">
        {(
          [
            ["shots", "Shots"],
            ["profil", "Profil"],
            ["cles", "Mes Clés"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            aria-current={tab === id ? "page" : undefined}
            className={tab === id ? "text-ink" : "text-muted hover:text-ink"}
          >
            {label}
          </button>
        ))}
      </nav>

      {tab === "shots" ? (
        <p className="mt-4 flex items-center gap-2 text-sm text-muted">
          <RankAvatar
            rank={mounted ? rankName : "Touriste"}
            theme={theme}
            size={22}
          />
          <span>
            Rang : {mounted ? rankName : "Touriste"} · {mounted ? keyCount : 0}/{totalKeys} clés
          </span>
        </p>
      ) : null}

      {tab === "shots" && daily ? (
        <section
          className={`relative mt-6 overflow-hidden rounded-2xl border px-4 py-5 ${dailyMood.surface} ${dailyMood.border}`}
        >
          <MoodChrome moodName={dailyMoodName} mood={dailyMood} />
          <div className="relative z-10">
            <p className={`text-[11px] font-semibold uppercase tracking-[0.22em] ${dailyMood.series}`}>
              Shot du jour · #{padShot(daily.day)}
            </p>
            <h2 className="mt-2 font-serif text-[1.7rem] leading-tight tracking-tight text-ink">
              {daily.title}
            </h2>
            <p className="mt-2 text-sm text-muted">5 scènes · ~3 min</p>

            {mounted && dailyDone && dailyProgress ? (
              <div className="mt-4">
                <ResultSquares results={dailyProgress.lastResults} />
                <p className="mt-3 font-serif text-3xl tracking-tight text-ink">
                  {dailyProgress.lastScore}
                  <span className="text-xl text-muted">/5</span>
                </p>
                <Countdown />
                <button
                  type="button"
                  onClick={() => onStart(daily.day)}
                  className={`mt-4 flex min-h-12 w-full items-center justify-center rounded-full border px-5 text-[0.98rem] font-medium ${dailyMood.ghostButton}`}
                >
                  Rejouer
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => onStart(daily.day)}
                disabled={!mounted}
                className={`mt-5 flex min-h-12 w-full items-center justify-center rounded-full px-5 text-[0.98rem] font-semibold transition-opacity hover:opacity-90 disabled:opacity-60 ${dailyMood.primaryButton}`}
              >
                Lancer le Shot du Jour →
              </button>
            )}
          </div>
        </section>
      ) : null}

      {tab === "shots" ? (
      <section className="mt-8">
        <h2 className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted">
          La saison
        </h2>
        <div className="mt-3 grid grid-cols-1 gap-2.5 min-[420px]:grid-cols-2">
          {days.map((day) => {
            const saved = mounted ? progress.days[String(day.day)] : undefined;
            const mastered = (saved?.bestScore ?? 0) >= 5;
            const partial = Boolean(saved) && !mastered;
            const isToday = mounted && day.day === dailyDay;
            const moodName = shotMood(day.lessons);
            const mood = moodStyle(moodName === "default" ? undefined : moodName);

            return (
              <button
                key={day.day}
                type="button"
                onClick={() => onStart(day.day)}
                className={`relative overflow-hidden rounded-2xl border px-3.5 py-3 text-left ${mood.surface} ${mood.border}`}
              >
                <span className={`absolute inset-x-0 top-0 z-[1] h-[2px] ${mood.glowBar}`} />
                <MoodArtwork mood={moodName} className={mood.artwork} compact />
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute -right-1 bottom-0 font-serif text-6xl leading-none ${mood.seasonNumber}`}
                >
                  {padShot(day.day)}
                </span>
                <div className="relative z-10">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted">
                      Shot #{padShot(day.day)}
                    </p>
                    {isToday ? (
                      <span className={`text-[11px] font-medium uppercase tracking-[0.12em] ${mood.accent}`}>
                        Aujourd&apos;hui
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-1.5 text-sm font-medium leading-5 text-ink">{day.title}</p>
                  <div className="mt-2 flex items-center justify-between gap-2 text-xs text-muted">
                    {mastered ? (
                      <span className="font-medium text-emerald-300">5/5 ✓</span>
                    ) : partial && saved ? (
                      <span>
                        {saved.bestScore}/5 · Revanche
                      </span>
                    ) : (
                      <span>À faire</span>
                    )}
                    {saved ? <MiniSquares results={saved.lastResults} /> : null}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>
      ) : null}

      {tab === "profil" ? (
        <ProfileView
          mounted={mounted}
          progress={progress}
          streak={streak}
          completedCount={completedCount}
          totalShots={days.length}
        />
      ) : null}

      {tab === "cles" ? (
        <section className="mt-6">
          <p className="text-sm text-muted">
            {mounted ? keyCount : 0} / {totalKeys} clés débloquées
          </p>
          <div className="mt-3 flex gap-3 overflow-x-auto whitespace-nowrap pb-1 text-sm">
            {["Tous", ...THEME_FILTERS].map((theme) => (
              <button
                key={theme}
                type="button"
                onClick={() => setThemeFilter(theme)}
                className={`shrink-0 ${themeFilter === theme ? "text-ink" : "text-muted"}`}
              >
                {theme}
              </button>
            ))}
          </div>
          <div className="mt-4 grid gap-2.5">
            {visibleKeys.map(({ day, lesson }) => {
              const unlocked = mounted && progress.lessonHistory[lesson.id];
              const moodName = moodNameOf(lesson.mood);
              const mood = moodStyle(lesson.mood);
              if (!unlocked) {
                return (
                  <div
                    key={lesson.id}
                    className="rounded-2xl border border-white/10 bg-[#13161F] px-4 py-3 text-sm text-muted"
                  >
                    🔒 Shot #{padShot(day)}
                  </div>
                );
              }

              return (
                <article
                  key={lesson.id}
                  className={`relative overflow-hidden rounded-2xl border px-4 py-3 ${mood.surface} ${mood.border}`}
                >
                  <MoodChrome moodName={moodName} mood={mood} compact />
                  <div className="relative z-10">
                    <p className={`font-serif text-xl leading-snug ${mood.ink}`}>
                      {lesson.highlighted_phrase}
                    </p>
                    <p className={`mt-1 text-xs ${mood.muted}`}>
                      {lesson.theme} · {lesson.media_title}
                    </p>
                    <p className={`mt-2 truncate text-sm leading-6 ${mood.ink}`}>
                      {lesson.real_subtext}
                    </p>
                    <p className={`mt-1 text-xs ${mood.muted}`}>{lesson.grammar_notion}</p>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      ) : null}
    </>
  );
}

function ShotPlayer({
  day,
  onBack,
  onFinish,
}: {
  day: DayPack;
  onBack: () => void;
  onFinish: (
    results: SceneStatus[],
    lessons: { id: string; theme: string; status: SceneStatus }[],
  ) => void;
}) {
  const [lessonResults, setLessonResults] = useState<
    { id: string; theme: string; status: SceneStatus }[]
  >([]);
  const lessons = day.lessons;
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [results, setResults] = useState<SceneStatus[]>([]);
  const revealRef = useRef<HTMLDivElement>(null);

  const total = lessons.length;
  const lesson = lessons[index];
  const mood = moodStyle(lesson?.mood);
  const allAnswered = lesson
    ? lesson.questions.every((_, questionIndex) => answers[questionIndex] !== undefined)
    : false;

  useEffect(() => {
    if (!allAnswered) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    revealRef.current?.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "nearest",
    });
  }, [allAnswered, index]);

  function choose(questionIndex: number, optionIndex: number) {
    if (answers[questionIndex] !== undefined) return;
    setAnswers((current) => ({ ...current, [questionIndex]: optionIndex }));
  }

  function goNext() {
    if (!lesson || !allAnswered) return;
    const correctCount = lesson.questions.filter(
      (question, questionIndex) => answers[questionIndex] === question.answer_index,
    ).length;
    const status = sceneStatus(correctCount, lesson.questions.length);
    const nextResults = [...results, status];
    const nextLessons = [
      ...lessonResults,
      { id: lesson.id, theme: lesson.theme, status },
    ];
    if (index === total - 1) {
      onFinish(nextResults, nextLessons);
      return;
    }
    setResults(nextResults);
    setLessonResults(nextLessons);
    setAnswers({});
    setIndex((current) => current + 1);
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  return (
    <div className={`-mx-4 -my-6 min-h-dvh px-4 py-6 transition-colors duration-300 ${mood.page}`}>
      <header className="mb-6">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className={`text-sm ${mood.muted}`}
          >
            ← Retour
          </button>
          <p className={`text-sm font-medium ${mood.ink}`}>Shot #{padShot(day.day)}</p>
          <p className={`text-sm tabular-nums ${mood.muted}`} aria-live="polite">
            {index + 1} / {total}
          </p>
        </div>
        <div className="mt-4 flex gap-1.5" aria-hidden="true">
          {lessons.map((item, itemIndex) => (
            <span
              key={item.id}
              className={`h-1 flex-1 rounded-full transition-colors duration-300 ${
                itemIndex < index
                  ? mood.progressOn
                  : itemIndex === index
                    ? mood.progressNow
                    : mood.progressOff
              }`}
            />
          ))}
        </div>
      </header>

      {lesson ? (
        <LessonView
          key={lesson.id}
          lesson={lesson}
          sceneIndex={index}
          answers={answers}
          allAnswered={allAnswered}
          isLast={index === total - 1}
          revealRef={revealRef}
          onChoose={choose}
          onNext={goNext}
        />
      ) : null}
    </div>
  );
}

function Debrief({
  day,
  results,
  isDaily,
  streak,
  rankName,
  previousRankName,
  rankUp,
  newKeys,
  nextName,
  rankProgress,
  previousProgress,
  points,
  nextAt,
  remaining,
  gain,
  theme,
  onReplay,
  onHub,
}: {
  day: DayPack;
  results: SceneStatus[];
  isDaily: boolean;
  streak: number;
  rankName: RankName;
  previousRankName: RankName;
  rankUp: boolean;
  newKeys: number;
  nextName: RankName | null;
  rankProgress: number;
  previousProgress: number;
  points: number;
  nextAt: number | null;
  remaining: number | null;
  gain: number;
  theme: string | null;
  onReplay: () => void;
  onHub: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const [barWidth, setBarWidth] = useState(previousProgress);
  const score = perfectScore(results);
  const moodName = shotMood(day.lessons);
  const mood = moodStyle(moodName === "default" ? undefined : moodName);
  const palette = themePalette(theme, rankName);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setBarWidth(rankProgress));
    return () => window.cancelAnimationFrame(frame);
  }, [rankProgress]);

  async function copyResult() {
    const text = shareText(day.day, results, streak, rankName);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <main className="flex flex-1 flex-col">
      {rankUp ? (
        <section
          className="rank-up-card relative mb-6 overflow-hidden rounded-2xl border px-4 py-6 text-center"
          style={{
            borderColor: `${palette.primary}66`,
            background: `radial-gradient(80% 70% at 50% 0%, ${palette.primary}2E, #13161F 62%)`,
            boxShadow: `0 0 28px ${palette.primary}33`,
          }}
        >
          <span className="film-grain absolute inset-0" />
          <div className="relative">
            <p
              className="text-[11px] font-semibold uppercase tracking-[0.22em]"
              style={{ color: palette.primary }}
            >
              NOUVEAU RANG DÉBLOQUÉ
            </p>
            <div className="mt-4 flex justify-center">
              <RankAvatar rank={rankName} theme={theme} size={124} glow />
            </div>
            <p className="mt-4 font-serif text-2xl tracking-tight text-ink">
              {previousRankName} → {rankName}
            </p>
            <p className="mx-auto mt-2 max-w-xs text-sm leading-6 text-ink/90">
              {rankUpLine(rankName)}
            </p>
          </div>
        </section>
      ) : null}

      <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted">
        Shot #{padShot(day.day)}
      </p>
      <h1 className="mt-2 font-serif text-[2rem] leading-none tracking-tight text-ink">
        {day.title}
      </h1>

      <div className="mt-6">
        <ResultSquares results={results} large />
      </div>

      <p className="mt-5 font-serif text-6xl leading-none tracking-tight text-ink">
        {score}
        <span className="text-3xl text-muted">/5</span>
      </p>
      <p className="mt-4 max-w-sm text-lg leading-8 text-ink/90">{verdictFor(score)}</p>

      <div className={`relative mt-5 overflow-hidden rounded-2xl border px-4 py-3 ${mood.surface} ${mood.border}`}>
        <MoodChrome moodName={moodName} mood={mood} compact />
        <div className="relative z-10">
          <div className="flex items-center gap-2.5">
            <RankAvatar rank={rankName} theme={theme} size={32} glow={rankUp} />
            <div>
              <p className="text-sm text-ink">Rang : {rankName}</p>
              <p className="text-xs text-muted">
                +{gain} {sceneWord(gain)}
                {nextAt ? ` · ${points} / ${nextAt}` : ""}
              </p>
            </div>
          </div>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
            <div
              className="rank-progress-fill h-full rounded-full"
              style={{
                width: `${barWidth}%`,
                background: `linear-gradient(90deg, ${palette.primary}, ${palette.secondary})`,
                boxShadow: `0 0 12px ${palette.primary}88`,
              }}
            />
          </div>
          <p className="mt-2 text-sm text-muted">
            {nextName && remaining !== null
              ? `Encore ${remaining} ${sceneWord(remaining)} avant ${nextName}`
              : "Rang maximum atteint"}
          </p>
          <p className="mt-2 text-sm text-ink">
            {newKeys} nouvelle{newKeys > 1 ? "s" : ""} clé{newKeys > 1 ? "s" : ""} dans le coffre
          </p>
        </div>
      </div>

      {isDaily ? (
        <div className="mt-5 rounded-2xl border border-white/10 bg-paper-raised px-4 py-3">
          <p className="text-sm text-ink">🔥 {streak} jour{streak > 1 ? "s" : ""}</p>
          <Countdown />
        </div>
      ) : null}

      <button
        type="button"
        onClick={copyResult}
        className="mt-6 flex min-h-12 w-full items-center justify-center rounded-full bg-ink px-5 text-[0.98rem] font-medium text-paper"
      >
        {copied ? "Copié ✓" : "Copier mon résultat"}
      </button>
      <div className="mt-3 grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={onReplay}
          className="flex min-h-12 items-center justify-center rounded-full border border-white/15 px-4 text-sm font-medium text-ink"
        >
          Rejouer ce shot
        </button>
        <button
          type="button"
          onClick={onHub}
          className="flex min-h-12 items-center justify-center rounded-full border border-white/15 px-4 text-sm font-medium text-ink"
        >
          Retour au hub
        </button>
      </div>
    </main>
  );
}

function Countdown() {
  const [remaining, setRemaining] = useState(() => msUntilLocalMidnight());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setRemaining(msUntilLocalMidnight());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <p className="mt-2 text-sm tabular-nums text-muted">
      Prochain shot dans {formatCountdown(remaining)}
    </p>
  );
}

function ResultSquares({
  results,
  large = false,
}: {
  results: SceneStatus[];
  large?: boolean;
}) {
  return (
    <p
      className={large ? "text-4xl tracking-[0.18em]" : "text-sm tracking-[0.08em]"}
      aria-label={statusSquares(results)}
    >
      {statusSquares(results)}
    </p>
  );
}

function MiniSquares({ results }: { results: SceneStatus[] }) {
  return (
    <span className="text-[11px] tracking-[0.04em]" aria-hidden="true">
      {statusSquares(results)}
    </span>
  );
}

function verdictFor(score: number) {
  if (score >= 5) return "Sang-froid chirurgical. Rien ne te passe sous le nez.";
  if (score === 4) return "Solide. Une seule esquive t'a échappé.";
  if (score >= 2) return "Tu captes l'ambiance, mais le bluff passe encore.";
  return "Tu t'es fait balader. Prends ta revanche.";
}

function LessonView({
  lesson,
  sceneIndex,
  answers,
  allAnswered,
  isLast,
  revealRef,
  onChoose,
  onNext,
}: {
  lesson: Lesson;
  sceneIndex: number;
  answers: Record<number, number>;
  allAnswered: boolean;
  isLast: boolean;
  revealRef: RefObject<HTMLDivElement | null>;
  onChoose: (questionIndex: number, optionIndex: number) => void;
  onNext: () => void;
}) {
  const [openQuestion, setOpenQuestion] = useState(0);
  const nextQuestionRef = useRef<HTMLDivElement>(null);
  const shownQuestions = Math.min(openQuestion + 1, lesson.questions.length);
  const currentAnswered = answers[openQuestion] !== undefined;
  const canOpenNext =
    currentAnswered && openQuestion < lesson.questions.length - 1;
  const mood = moodStyle(lesson.mood);
  const moodName = moodNameOf(lesson.mood);

  useEffect(() => {
    if (openQuestion === 0) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    nextQuestionRef.current?.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "start",
    });
  }, [openQuestion]);

  function openNextQuestion() {
    setOpenQuestion((current) => Math.min(current + 1, lesson.questions.length - 1));
  }

  return (
    <main className="flex flex-1 flex-col">
      <article className={`relative overflow-hidden rounded-2xl border px-4 py-5 transition-colors duration-300 ${mood.surface} ${mood.border}`}>
        <MoodChrome moodName={moodName} mood={mood} />
        <div className="relative z-10">
          <div className="flex items-start justify-between gap-3">
            <p className="min-w-0 text-xs leading-6">
              <span className={`font-semibold uppercase tracking-widest ${mood.series}`}>
                {lesson.media_title}
              </span>
              <span className="text-[#C9CED6]"> · {lesson.character}</span>
            </p>
            <div className="flex shrink-0 items-start gap-2">
              {moodName === "nocturne" ? (
                <span className="pt-1 font-mono text-[10px] tracking-[0.18em] text-rose-300">
                  ● REC
                </span>
              ) : null}
              <LevelBadge
                moodName={moodName}
                mood={mood}
                level={lesson.cefr_level}
                index={sceneIndex + 1}
              />
            </div>
          </div>

          <p className={`mt-4 border-l-2 pl-3 text-[0.95rem] italic leading-6 text-[#B7BDC8] ${mood.contextBar}`}>
            {lesson.context}
          </p>

          <blockquote
            lang="en"
            translate="no"
            className="mt-5 text-pretty font-serif text-2xl leading-snug tracking-tight text-[#F8F5EE] sm:text-[28px]"
          >
            <HighlightedQuote
              quote={lesson.quote}
              phrase={lesson.highlighted_phrase}
              active={allAnswered}
              markClass={mood.mark}
            />
          </blockquote>

          {lesson.clip && !allAnswered ? (
            <VideoClip
              key={`snippet-${Object.keys(answers).length}`}
              mode="snippet"
              clip={lesson.clip}
              mood={mood}
              title={`${lesson.media_title} — ${lesson.character}`}
            />
          ) : null}
        </div>
      </article>

      <section className="mt-5" aria-label="Questions">
        {lesson.questions.slice(0, shownQuestions).map((question, questionIndex) => {
          const selected = answers[questionIndex];
          const answered = selected !== undefined;

          return (
            <div
              key={`${lesson.id}-${questionIndex}`}
              ref={questionIndex === openQuestion ? nextQuestionRef : undefined}
              className={questionIndex > 0 ? `mt-6 scroll-mt-6 border-t pt-6 ${mood.border}` : "scroll-mt-6"}
            >
              <p className={`text-[11px] font-medium uppercase tracking-[0.18em] ${mood.muted}`}>
                Question {questionIndex + 1}
                {lesson.questions.length > 1 ? ` / ${lesson.questions.length}` : ""}
              </p>
              <h2 className={`mt-2 text-lg font-medium leading-7 ${mood.ink}`}>
                {question.prompt}
              </h2>

              <div className="mt-4 flex flex-col gap-2.5" role="group">
                {question.options.map((option, optionIndex) => {
                  const isSelected = selected === optionIndex;
                  const isCorrect = optionIndex === question.answer_index;
                  const tone = !answered
                    ? mood.buttonIdle
                    : isCorrect
                      ? mood.buttonCorrect
                      : isSelected
                        ? mood.buttonWrong
                        : mood.buttonDim;

                  return (
                    <button
                      key={option}
                      type="button"
                      disabled={answered}
                      onClick={() => onChoose(questionIndex, optionIndex)}
                      className={`min-h-12 rounded-xl border px-3.5 py-3 text-left text-[0.98rem] leading-6 transition-colors disabled:cursor-default ${tone}`}
                    >
                      <span className="flex items-start gap-3">
                        <span className={`mt-0.5 w-5 shrink-0 font-mono text-xs font-semibold ${mood.optionIndex}`}>
                          {String.fromCharCode(65 + optionIndex)}
                        </span>
                        <span className="flex min-w-0 flex-1 items-start justify-between gap-3">
                          <span>{option}</span>
                          {answered && isCorrect ? (
                            <span className={`shrink-0 text-xs font-medium uppercase tracking-[0.12em] ${mood.good}`}>
                              Juste
                            </span>
                          ) : null}
                          {answered && isSelected && !isCorrect ? (
                            <span className={`shrink-0 text-xs font-medium uppercase tracking-[0.12em] ${mood.bad}`}>
                              Faux
                            </span>
                          ) : null}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>

              {answered ? (
                <div className="mt-3" aria-live="polite">
                  <p
                    className={`text-sm font-medium ${
                      selected === question.answer_index ? mood.good : mood.bad
                    }`}
                  >
                    {selected === question.answer_index ? "Juste." : "Pas tout à fait."}
                  </p>
                  <p className={`mt-1.5 text-[0.95rem] leading-6 ${mood.ink}`}>
                    {question.explanation}
                  </p>
                </div>
              ) : null}

              {canOpenNext && questionIndex === openQuestion ? (
                <button
                  type="button"
                  onClick={openNextQuestion}
                  className={`mt-4 flex min-h-12 w-full items-center justify-center rounded-full px-5 text-[0.98rem] font-medium transition-opacity hover:opacity-90 ${mood.primaryButton}`}
                >
                  Question suivante →
                </button>
              ) : null}
            </div>
          );
        })}
      </section>

      {allAnswered ? (
        <div ref={revealRef} className="mt-8">
          <div className="grid gap-3">
            <div className={`border-l-2 py-1 pl-4 ${mood.revealLiteral}`}>
              <p className={`text-[11px] font-medium uppercase tracking-[0.18em] ${mood.muted}`}>
                Ce qu&apos;il dit
              </p>
              <p className={`mt-1.5 text-[0.98rem] leading-7 ${mood.muted}`}>
                {lesson.literal_meaning}
              </p>
            </div>
            <div className={`rounded-xl px-4 py-3 ${mood.revealSubtext}`}>
              <p className={`text-[11px] font-medium uppercase tracking-[0.18em] ${mood.revealSubtextLabel}`}>
                Ce qu&apos;il veut vraiment dire
              </p>
              <p className={`mt-1.5 text-[1.02rem] font-medium leading-7 ${mood.ink}`}>
                {lesson.real_subtext}
              </p>
            </div>
          </div>

          {lesson.clip ? (
            <VideoClip
              mode="full"
              clip={lesson.clip}
              mood={mood}
              title={`${lesson.media_title} — ${lesson.character}`}
            />
          ) : null}

          <div className={`mt-4 rounded-xl border px-4 py-3 ${mood.keyBox}`}>
            <p className={`text-[11px] font-medium uppercase tracking-[0.18em] ${mood.keyLabel}`}>
              La clé d&apos;anglais
            </p>
            <p className={`mt-2 text-[1.02rem] font-semibold leading-7 ${mood.ink}`}>
              {lesson.grammar_notion}
            </p>
            <p className={`mt-1.5 text-[0.98rem] leading-7 ${mood.ink}`}>
              {lesson.rule_explanation}
            </p>
          </div>

          <button
            type="button"
            onClick={onNext}
            className={`mt-6 flex min-h-12 w-full items-center justify-center rounded-full px-5 text-[0.98rem] font-medium transition-opacity hover:opacity-90 ${mood.primaryButton}`}
          >
            {isLast ? "Voir le score" : "Leçon suivante"}
          </button>
        </div>
      ) : null}
    </main>
  );
}

function MoodChrome({
  moodName,
  mood,
  compact = false,
}: {
  moodName: MoodName;
  mood: MoodStyle;
  compact?: boolean;
}) {
  return (
    <>
      <span className={`absolute inset-x-0 top-0 z-[1] h-[2px] ${mood.glowBar}`} />
      <MoodArtwork mood={moodName} className={mood.artwork} compact={compact} />
      <span className="film-grain absolute inset-0 z-[1]" />
      {mood.innerFrame ? (
        <span className={`pointer-events-none absolute z-[1] ${mood.innerFrame}`} />
      ) : null}
      {moodName === "nocturne" ? <ViewfinderCorners /> : null}
    </>
  );
}

function ViewfinderCorners() {
  return (
    <>
      <span className="pointer-events-none absolute left-2.5 top-2.5 z-[2] h-4 w-4 border-l border-t border-white/70" />
      <span className="pointer-events-none absolute right-2.5 top-2.5 z-[2] h-4 w-4 border-r border-t border-rose-300/80" />
      <span className="pointer-events-none absolute bottom-2.5 left-2.5 z-[2] h-4 w-4 border-b border-l border-white/70" />
      <span className="pointer-events-none absolute bottom-2.5 right-2.5 z-[2] h-4 w-4 border-b border-r border-rose-300/80" />
    </>
  );
}

function LevelBadge({
  moodName,
  mood,
  level,
  index,
}: {
  moodName: MoodName;
  mood: MoodStyle;
  level: string;
  index: number;
}) {
  if (moodName === "chemistry") {
    return (
      <span className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-[3px] border border-emerald-400 bg-emerald-950/85 shadow-[0_0_18px_rgba(52,211,153,0.38)]">
        <span className="absolute left-1 top-0.5 font-mono text-[8px] leading-none text-emerald-300/85">
          {String(index).padStart(2, "0")}
        </span>
        <span className="text-sm font-bold tracking-wide text-emerald-50">{level}</span>
      </span>
    );
  }

  return <span className={`shrink-0 ${mood.badge}`}>{level}</span>;
}

function HighlightedQuote({
  quote,
  phrase,
  active,
  markClass,
}: {
  quote: string;
  phrase: string;
  active: boolean;
  markClass: string;
}) {
  const start = active ? quote.indexOf(phrase) : -1;

  if (start < 0) {
    return <>“{quote}”</>;
  }

  return (
    <>
      “{quote.slice(0, start)}
      <mark className={`rounded-sm px-0.5 ${markClass}`}>{phrase}</mark>
      {quote.slice(start + phrase.length)}”
    </>
  );
}
