"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import type { DayPack, Lesson } from "@/lib/lessons";

type LessonPlayerProps = {
  days: DayPack[];
  initialDayIndex: number;
};

export function LessonPlayer({ days, initialDayIndex }: LessonPlayerProps) {
  const [dayIndex, setDayIndex] = useState(initialDayIndex);
  const safeIndex = dayIndex >= 0 && dayIndex < days.length ? dayIndex : 0;
  const day = days[safeIndex];

  return (
    <LessonSession
      key={day.day}
      days={days}
      dayIndex={safeIndex}
      onSelectDay={setDayIndex}
    />
  );
}

function LessonSession({
  days,
  dayIndex,
  onSelectDay,
}: {
  days: DayPack[];
  dayIndex: number;
  onSelectDay: (index: number) => void;
}) {
  const lessons = days[dayIndex].lessons;
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [results, setResults] = useState<boolean[]>([]);
  const revealRef = useRef<HTMLDivElement>(null);

  const total = lessons.length;
  const done = index >= total;
  const lesson = done ? null : lessons[index];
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
    const correct = lesson.questions.every(
      (question, questionIndex) => answers[questionIndex] === question.answer_index,
    );
    setResults((current) => [...current, correct]);
    setAnswers({});
    setIndex((current) => current + 1);
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  function restart() {
    setIndex(0);
    setAnswers({});
    setResults([]);
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  function selectDay(nextIndex: number) {
    if (nextIndex === dayIndex) {
      restart();
      return;
    }
    onSelectDay(nextIndex);
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  const score = results.filter(Boolean).length;
  const progressLabel = done ? `${total} / ${total}` : `${index + 1} / ${total}`;

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-xl flex-col px-4 py-6">
      <header className="mb-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-muted">
              Aujourd&apos;hui
            </p>
            <h1 className="font-serif text-[2rem] leading-none tracking-tight text-ink">
              Sous-entendu
            </h1>
          </div>
          <p className="pb-0.5 text-sm tabular-nums text-muted" aria-live="polite">
            {progressLabel}
          </p>
        </div>
        <nav aria-label="Jours" className="mt-4 flex gap-x-3 overflow-x-auto whitespace-nowrap pb-1">
          {days.map((item, itemIndex) => {
            const selected = itemIndex === dayIndex;
            return (
              <button
                key={item.day}
                type="button"
                onClick={() => selectDay(itemIndex)}
                aria-current={selected ? "true" : undefined}
                className={`shrink-0 text-sm ${selected ? "text-ink" : "text-muted hover:text-ink"}`}
              >
                Jour {item.day}
              </button>
            );
          })}
        </nav>
        <div className="mt-4 flex gap-1.5" aria-hidden="true">
          {lessons.map((item, itemIndex) => {
            const filled = done || itemIndex < index;
            const current = !done && itemIndex === index;
            return (
              <span
                key={item.id}
                className={`h-1 flex-1 rounded-full ${
                  filled ? "bg-ink" : current ? "bg-accent" : "bg-line"
                }`}
              />
            );
          })}
        </div>
      </header>

      {done ? (
        <ScoreScreen score={score} total={total} onRestart={restart} />
      ) : lesson ? (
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
    </div>
  );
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

function ScoreScreen({
  score,
  total,
  onRestart,
}: {
  score: number;
  total: number;
  onRestart: () => void;
}) {
  return (
    <main className="flex flex-1 flex-col items-start justify-center py-8">
      <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-muted">
        Score
      </p>
      <p className="mt-3 font-serif text-7xl leading-none tracking-tight text-ink">
        {score}
        <span className="text-4xl text-muted">/{total}</span>
      </p>
      <p className="mt-5 max-w-sm text-lg leading-8 text-ink/90">
        {scoreMessage(score, total)}
      </p>
      <p className="mt-2 max-w-sm text-sm leading-6 text-muted">
        Une leçon compte quand toutes ses réponses sont justes.
      </p>
      <button
        type="button"
        onClick={onRestart}
        className="mt-8 flex min-h-12 w-full items-center justify-center rounded-full bg-ink px-5 text-[0.98rem] font-medium text-paper transition-opacity hover:opacity-90 sm:w-auto sm:px-8"
      >
        Recommencer
      </button>
    </main>
  );
}

function scoreMessage(score: number, total: number) {
  if (score === total) {
    return "Chaque sous-entendu était lisible. Rien ne t'a échappé.";
  }
  if (score === 0) {
    return "Aucune leçon entièrement juste. Les règles, elles, restent.";
  }
  const noun = score > 1 ? "leçons entièrement justes" : "leçon entièrement juste";
  return `${score} ${noun} sur ${total}.`;
}
