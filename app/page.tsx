import { Suspense } from "react";
import { connection } from "next/server";
import { LessonPlayer } from "@/components/lesson-player";
import { dayIndexForDate, parseLessonsPack } from "@/lib/lessons";
import rawPack from "@/public/lessons-pack.json";

export default function Home() {
  return (
    <Suspense fallback={<PackFallback />}>
      <DailyPack />
    </Suspense>
  );
}

async function DailyPack() {
  await connection();

  let days;

  try {
    days = parseLessonsPack(rawPack).days;
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Le fichier de leçons est illisible.";

    return (
      <main className="mx-auto flex min-h-dvh w-full max-w-xl flex-col justify-center px-5">
        <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-muted">
          Sous-entendu
        </p>
        <h1 className="mt-2 font-serif text-3xl text-ink">Leçons indisponibles</h1>
        <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-muted">{message}</p>
      </main>
    );
  }

  const initialDayIndex = dayIndexForDate(new Date(), days.length);
  return <LessonPlayer days={days} initialDayIndex={initialDayIndex} />;
}

function PackFallback() {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-xl flex-col px-5 pb-10 pt-6 sm:px-6 sm:pt-10">
      <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-muted">
        Aujourd&apos;hui
      </p>
      <h1 className="font-serif text-[2rem] leading-none tracking-tight text-ink">
        Sous-entendu
      </h1>
    </div>
  );
}
