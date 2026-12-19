"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type RefObject } from "react";
import type { DayPack, Lesson } from "@/lib/lessons";
import {
  completedToday,
  displayedStreak,
  emptyProgress,
  formatCountdown,
  loadProgress,
  localDateString,
  msUntilLocalMidnight,
  padShot,
  perfectScore,
  progressSnapshot,
  recordShot,
  saveProgress,
  sceneStatus,
  shareText,
  shotIndexForDate,
  statusSquares,
  subscribeProgress,
  type ProgressState,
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
  const today = mounted ? localDateString() : null;
  const [view, setView] = useState<View>("hub");
  const [activeDay, setActiveDay] = useState<number | null>(null);
  const [sessionResults, setSessionResults] = useState<SceneStatus[]>([]);
  const [sessionKey, setSessionKey] = useState(0);

  const dailyIndex = today ? shotIndexForDate(new Date(`${today}T12:00:00`), days.length) : 0;
  const dailyDay = days[dailyIndex] ?? days[0];
  const streak = today ? displayedStreak(progress.streak, today) : 0;
  const completedCount = days.filter((day) => progress.days[String(day.day)]).length;

  function startShot(day: number) {
    setActiveDay(day);
    setSessionResults([]);
    setSessionKey((current) => current + 1);
    setView("play");
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  function finishShot(results: SceneStatus[]) {
    if (activeDay === null || !today) return;
    const isDaily = dailyDay?.day === activeDay;
    const next = recordShot(progress, activeDay, results, isDaily, today);
    saveProgress(next);
    setSessionResults(results);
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
          progress={progress}
          today={today}
          dailyDay={dailyDay?.day ?? null}
          streak={streak}
          completedCount={completedCount}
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
  onStart,
}: {
  days: DayPack[];
  mounted: boolean;
  progress: ProgressState;
  today: string | null;
  dailyDay: number | null;
  streak: number;
  completedCount: number;
  onStart: (day: number) => void;
}) {
  const daily = days.find((day) => day.day === dailyDay) ?? days[0];
  const dailyProgress = daily ? progress.days[String(daily.day)] : undefined;
  const dailyDone = Boolean(today && completedToday(dailyProgress, today));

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
        <div className="pt-1 text-right text-sm leading-6 text-ink">
          <p>🔥 {mounted ? streak : 0} j</p>
          <p className="text-muted">
            {mounted ? completedCount : 0} / {days.length} shots
          </p>
        </div>
      </header>

      {daily ? (
        <section className="mt-6 rounded-2xl border border-line bg-paper-raised px-4 py-4">
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-accent">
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
                className="mt-4 flex min-h-12 w-full items-center justify-center rounded-full border border-line px-5 text-[0.98rem] font-medium text-ink"
              >
                Rejouer
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => onStart(daily.day)}
              disabled={!mounted}
              className="mt-5 flex min-h-12 w-full items-center justify-center rounded-full bg-ink px-5 text-[0.98rem] font-medium text-paper transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              Lancer le Shot du Jour →
            </button>
          )}
        </section>
      ) : null}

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

            return (
              <button
                key={day.day}
                type="button"
                onClick={() => onStart(day.day)}
                className={`rounded-2xl border px-3.5 py-3 text-left ${
                  mastered
                    ? "border-good/50 bg-good-soft"
                    : "border-line bg-paper-raised"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted">
                    Shot #{padShot(day.day)}
                  </p>
                  {isToday ? (
                    <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-accent">
                      Aujourd&apos;hui
                    </span>
                  ) : null}
                </div>
                <p className="mt-1.5 text-sm font-medium leading-5 text-ink">{day.title}</p>
                <div className="mt-2 flex items-center justify-between gap-2 text-xs text-muted">
                  {mastered ? (
                    <span className="font-medium text-good">5/5 ✓</span>
                  ) : partial && saved ? (
                    <span>
                      {saved.bestScore}/5 · Revanche
                    </span>
                  ) : (
                    <span>À faire</span>
                  )}
                  {saved ? <MiniSquares results={saved.lastResults} /> : null}
                </div>
              </button>
            );
          })}
        </div>
      </section>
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
  onFinish: (results: SceneStatus[]) => void;
}) {
  const lessons = day.lessons;
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [results, setResults] = useState<SceneStatus[]>([]);
  const revealRef = useRef<HTMLDivElement>(null);

  const total = lessons.length;
  const lesson = lessons[index];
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
    const nextResults = [
      ...results,
      sceneStatus(correctCount, lesson.questions.length),
    ];
    if (index === total - 1) {
      onFinish(nextResults);
      return;
    }
    setResults(nextResults);
    setAnswers({});
    setIndex((current) => current + 1);
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  return (
    <>
      <header className="mb-6">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="text-sm text-muted hover:text-ink"
          >
            ← Retour
          </button>
          <p className="text-sm font-medium text-ink">Shot #{padShot(day.day)}</p>
          <p className="text-sm tabular-nums text-muted" aria-live="polite">
            {index + 1} / {total}
          </p>
        </div>
        <div className="mt-4 flex gap-1.5" aria-hidden="true">
          {lessons.map((item, itemIndex) => (
            <span
              key={item.id}
              className={`h-1 flex-1 rounded-full ${
                itemIndex < index ? "bg-ink" : itemIndex === index ? "bg-accent" : "bg-line"
              }`}
            />
          ))}
        </div>
      </header>

      {lesson ? (
        <LessonView
          key={lesson.id}
          lesson={lesson}
          answers={answers}
          allAnswered={allAnswered}
          isLast={index === total - 1}
          revealRef={revealRef}
          onChoose={choose}
          onNext={goNext}
        />
      ) : null}
    </>
  );
}

function Debrief({
  day,
  results,
  isDaily,
  streak,
  onReplay,
  onHub,
}: {
  day: DayPack;
  results: SceneStatus[];
  isDaily: boolean;
  streak: number;
  onReplay: () => void;
  onHub: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const score = perfectScore(results);

  async function copyResult() {
    const text = shareText(day.day, results, streak);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <main className="flex flex-1 flex-col">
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

      {isDaily ? (
        <div className="mt-5 rounded-2xl border border-line bg-paper-raised px-4 py-3">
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
          className="flex min-h-12 items-center justify-center rounded-full border border-line px-4 text-sm font-medium text-ink"
        >
          Rejouer ce shot
        </button>
        <button
          type="button"
          onClick={onHub}
          className="flex min-h-12 items-center justify-center rounded-full border border-line px-4 text-sm font-medium text-ink"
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
  answers,
  allAnswered,
  isLast,
  revealRef,
  onChoose,
  onNext,
}: {
  lesson: Lesson;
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
      <article className="rounded-2xl border border-line bg-paper-raised px-4 py-4">
        <div className="flex items-start justify-between gap-3">
          <p className="text-sm leading-6 text-muted">
            {lesson.media_title} · {lesson.character}
          </p>
          <span className="shrink-0 rounded-full border border-line px-2 py-0.5 text-[11px] font-medium tracking-[0.08em] text-muted">
            {lesson.cefr_level}
          </span>
        </div>

        <p className="mt-3 text-[11px] font-medium uppercase tracking-[0.18em] text-muted">
          La scène
        </p>
        <p className="mt-1.5 text-[0.95rem] leading-6 text-ink/90">{lesson.context}</p>

        <p className="mt-4 text-[11px] font-medium uppercase tracking-[0.18em] text-muted">
          La réplique
        </p>
        <blockquote
          lang="en"
          translate="no"
          className="mt-1.5 text-pretty font-serif text-[1.45rem] leading-snug tracking-tight text-ink sm:text-[1.65rem]"
        >
          <HighlightedQuote
            quote={lesson.quote}
            phrase={lesson.highlighted_phrase}
            active={allAnswered}
          />
        </blockquote>
      </article>

      <section className="mt-5" aria-label="Questions">
        {lesson.questions.slice(0, shownQuestions).map((question, questionIndex) => {
          const selected = answers[questionIndex];
          const answered = selected !== undefined;

          return (
            <div
              key={`${lesson.id}-${questionIndex}`}
              ref={questionIndex === openQuestion ? nextQuestionRef : undefined}
              className={questionIndex > 0 ? "mt-6 scroll-mt-6 border-t border-line pt-6" : "scroll-mt-6"}
            >
              <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted">
                Question {questionIndex + 1}
                {lesson.questions.length > 1 ? ` / ${lesson.questions.length}` : ""}
              </p>
              <h2 className="mt-2 text-lg font-medium leading-7 text-ink">
                {question.prompt}
              </h2>

              <div className="mt-4 flex flex-col gap-2.5" role="group">
                {question.options.map((option, optionIndex) => {
                  const isSelected = selected === optionIndex;
                  const isCorrect = optionIndex === question.answer_index;
                  const tone = !answered
                    ? "border-line bg-paper-raised text-ink hover:border-ink/40"
                    : isCorrect
                      ? "border-good bg-good-soft text-ink"
                      : isSelected
                        ? "border-bad bg-bad-soft text-ink"
                        : "border-line bg-paper-raised text-muted";

                  return (
                    <button
                      key={option}
                      type="button"
                      disabled={answered}
                      onClick={() => onChoose(questionIndex, optionIndex)}
                      className={`min-h-12 rounded-xl border px-4 py-3 text-left text-[0.98rem] leading-6 transition-colors disabled:cursor-default ${tone}`}
                    >
                      <span className="flex items-start justify-between gap-3">
                        <span>{option}</span>
                        {answered && isCorrect ? (
                          <span className="shrink-0 text-xs font-medium uppercase tracking-[0.12em] text-good">
                            Juste
                          </span>
                        ) : null}
                        {answered && isSelected && !isCorrect ? (
                          <span className="shrink-0 text-xs font-medium uppercase tracking-[0.12em] text-bad">
                            Faux
                          </span>
                        ) : null}
                      </span>
                    </button>
                  );
                })}
              </div>

              {answered ? (
                <div className="mt-3" aria-live="polite">
                  <p
                    className={`text-sm font-medium ${
                      selected === question.answer_index ? "text-good" : "text-bad"
                    }`}
                  >
                    {selected === question.answer_index ? "Juste." : "Pas tout à fait."}
                  </p>
                  <p className="mt-1.5 text-[0.95rem] leading-6 text-ink/85">
                    {question.explanation}
                  </p>
                </div>
              ) : null}

              {canOpenNext && questionIndex === openQuestion ? (
                <button
                  type="button"
                  onClick={openNextQuestion}
                  className="mt-4 flex min-h-12 w-full items-center justify-center rounded-full bg-ink px-5 text-[0.98rem] font-medium text-paper transition-opacity hover:opacity-90"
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
            <div className="border-l-2 border-line py-1 pl-4">
              <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted">
                Ce qu&apos;il dit
              </p>
              <p className="mt-1.5 text-[0.98rem] leading-7 text-muted">
                {lesson.literal_meaning}
              </p>
            </div>
            <div className="rounded-xl bg-subtext-soft px-4 py-3">
              <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-subtext">
                Ce qu&apos;il veut vraiment dire
              </p>
              <p className="mt-1.5 text-[1.02rem] font-medium leading-7 text-ink">
                {lesson.real_subtext}
              </p>
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-line bg-paper-raised px-4 py-3">
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-accent">
              La clé d&apos;anglais
            </p>
            <p className="mt-2 text-[1.02rem] font-semibold leading-7 text-ink">
              {lesson.grammar_notion}
            </p>
            <p className="mt-1.5 text-[0.98rem] leading-7 text-ink/90">
              {lesson.rule_explanation}
            </p>
          </div>

          <button
            type="button"
            onClick={onNext}
            className="mt-6 flex min-h-12 w-full items-center justify-center rounded-full bg-ink px-5 text-[0.98rem] font-medium text-paper transition-opacity hover:opacity-90"
          >
            {isLast ? "Voir le score" : "Leçon suivante"}
          </button>
        </div>
      ) : null}
    </main>
  );
}

function HighlightedQuote({
  quote,
  phrase,
  active,
}: {
  quote: string;
  phrase: string;
  active: boolean;
}) {
  const start = active ? quote.indexOf(phrase) : -1;

  if (start < 0) {
    return <>“{quote}”</>;
  }

  return (
    <>
      “{quote.slice(0, start)}
      <mark className="rounded-sm bg-mark px-0.5 text-ink">{phrase}</mark>
      {quote.slice(start + phrase.length)}”
    </>
  );
}

