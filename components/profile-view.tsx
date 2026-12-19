"use client";

import { RankAvatar } from "@/components/rank-avatar";
import { ThemeRadar } from "@/components/theme-radar";
import {
  RANK_STEPS,
  dominantTheme,
  precisionRate,
  rankBarPercent,
  rankIndex,
  rankInfo,
  sceneWord,
  themePalette,
  themeStats,
  trophies,
  type ProgressState,
} from "@/lib/progress";

type ProfileViewProps = {
  mounted: boolean;
  progress: ProgressState;
  streak: number;
  completedCount: number;
  totalShots: number;
};

export function ProfileView({
  mounted,
  progress,
  streak,
  completedCount,
  totalShots,
}: ProfileViewProps) {
  const rank = rankInfo(progress.lessonHistory);
  const theme = mounted ? dominantTheme(progress.lessonHistory) : null;
  const palette = themePalette(theme, rank.name);
  const stats = themeStats(progress.lessonHistory);
  const playedThemes = stats.filter((stat) => stat.played > 0);
  const strongest = [...playedThemes].sort(
    (a, b) => b.rate - a.rate || b.played - a.played,
  )[0];
  const weakest = [...playedThemes].sort(
    (a, b) => a.rate - b.rate || a.played - b.played,
  )[0];
  const currentIndex = rankIndex(rank.name);
  const distinctions = trophies(progress, totalShots);
  const displayRank = mounted ? rank.name : "Touriste";
  const displayPalette = mounted ? palette : themePalette(null, "Touriste");

  return (
    <section className="mt-6 grid gap-6">
      <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-paper-raised px-4 py-6">
        <span
          className="pointer-events-none absolute inset-0"
          style={{
            background: `radial-gradient(70% 60% at 50% 18%, ${displayPalette.primary}33, transparent 62%)`,
          }}
        />
        <span className="film-grain absolute inset-0" />
        <div className="relative flex flex-col items-center text-center">
          <RankAvatar
            rank={displayRank}
            theme={theme}
            size={118}
            glow
          />
          <p className="mt-4 text-[11px] font-medium uppercase tracking-[0.22em] text-muted">
            Fiche de personnage
          </p>
          <h2 className="mt-2 font-serif text-[2.35rem] leading-none tracking-tight text-ink">
            {displayRank}
          </h2>
          {mounted && displayPalette.signature ? (
            <p
              className="mt-3 rounded-sm border px-2.5 py-1 font-mono text-[11px] font-semibold tracking-[0.16em]"
              style={{
                borderColor: `${displayPalette.primary}88`,
                color: displayPalette.primary,
                boxShadow: `0 0 16px ${displayPalette.primary}33`,
              }}
            >
              Spécialité : {displayPalette.signature}
            </p>
          ) : (
            <p className="mt-3 text-sm text-muted">Joue un shot pour révéler ta spécialité</p>
          )}

          <div className="mt-5 w-full">
            <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
              <div
                className="rank-progress-fill h-full rounded-full"
                style={{
                  width: `${mounted ? rankBarPercent(rank.points, rank.nextAt) : 0}%`,
                  background: `linear-gradient(90deg, ${displayPalette.primary}, ${displayPalette.secondary})`,
                  boxShadow: `0 0 12px ${displayPalette.primary}88`,
                }}
              />
            </div>
            <p className="mt-2 text-sm text-muted">
              {rank.nextAt
                ? `${mounted ? rank.points : 0} / ${rank.nextAt} ${sceneWord(rank.nextAt)} vers ${rank.nextName}`
                : "Rang maximum atteint"}
            </p>
          </div>

          <dl className="mt-5 grid w-full grid-cols-3 gap-2 text-center text-sm">
            <div>
              <dt className="text-xs text-muted">Shots</dt>
              <dd className="mt-1 font-medium text-ink">{mounted ? completedCount : 0}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted">Streak</dt>
              <dd className="mt-1 font-medium text-ink">{mounted ? streak : 0} j</dd>
            </div>
            <div>
              <dt className="text-xs text-muted">Précision</dt>
              <dd className="mt-1 font-medium text-ink">
                {mounted ? precisionRate(progress.lessonHistory) : 0}%
              </dd>
            </div>
          </dl>
        </div>
      </div>

      <div>
        <h3 className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted">
          Les 5 Rangs
        </h3>
        <ol className="mt-3 grid grid-cols-5 gap-1.5">
          {RANK_STEPS.map((step, index) => {
            const reached = mounted && index <= currentIndex;
            const current = mounted && index === currentIndex;
            const locked = !reached;
            return (
              <li
                key={step.name}
                className={`relative overflow-hidden rounded-xl border px-1 py-2.5 text-center ${
                  current
                    ? "border-white/25 bg-white/[0.06]"
                    : "border-white/10 bg-paper-raised"
                }`}
                style={
                  current
                    ? { boxShadow: `0 0 18px ${displayPalette.primary}33` }
                    : undefined
                }
              >
                <div className="flex justify-center">
                  <RankAvatar
                    rank={step.name}
                    theme={theme}
                    locked={locked}
                    size={36}
                    glow={current}
                  />
                </div>
                <p className={`mt-1.5 text-[10px] leading-4 ${current ? "text-ink" : "text-muted"}`}>
                  {step.name}
                </p>
                <p className="font-mono text-[10px] tracking-[0.08em] text-muted">{step.min}</p>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-paper-raised px-3 py-4">
        <span className="film-grain absolute inset-0" />
        <div className="relative">
          <h3 className="px-1 text-[11px] font-medium uppercase tracking-[0.18em] text-muted">
            Radar des thèmes
          </h3>
          <ThemeRadar
            stats={mounted ? stats : stats.map((stat) => ({ ...stat, played: 0, rate: 0 }))}
            color={displayPalette.primary}
            secondary={displayPalette.secondary}
          />
          <div className="mt-1 grid gap-2 px-1">
            {stats.map((stat) => (
              <div key={stat.theme} className="flex items-baseline justify-between gap-3 text-sm">
                <p className="text-ink">{stat.theme}</p>
                <p className="tabular-nums text-muted">
                  {!mounted || stat.played === 0 ? "—" : `${stat.rate}% · ${stat.played}`}
                </p>
              </div>
            ))}
          </div>
          {mounted &&
          playedThemes.length >= 2 &&
          strongest &&
          weakest &&
          strongest.theme !== weakest.theme ? (
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <p
                className="rounded-2xl border px-3 py-3 text-sm leading-6 text-ink"
                style={{
                  borderColor: `${displayPalette.primary}55`,
                  background: `${displayPalette.primary}14`,
                }}
              >
                <span className="block text-[11px] uppercase tracking-[0.16em] text-muted">
                  Point fort
                </span>
                {strongest.theme}
              </p>
              <p className="rounded-2xl border border-white/10 bg-[#0E1016] px-3 py-3 text-sm leading-6 text-ink">
                <span className="block text-[11px] uppercase tracking-[0.16em] text-muted">
                  Angle mort
                </span>
                {weakest.theme}
              </p>
            </div>
          ) : null}
        </div>
      </div>

      <div>
        <h3 className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted">
          Faits d&apos;armes
        </h3>
        <div className="mt-3 grid grid-cols-2 gap-2.5">
          {distinctions.map((trophy) => {
            const earned = mounted && trophy.earned;
            return (
              <article
                key={trophy.id}
                className={`relative overflow-hidden rounded-2xl border px-3 py-3 ${
                  earned
                    ? "border-[#D4AF37]/55 bg-[#1A160E]"
                    : "border-white/10 bg-[#10131B]"
                }`}
                style={
                  earned ? { boxShadow: "0 0 16px rgb(212 175 55 / 0.16)" } : undefined
                }
              >
                {earned ? <span className="film-grain absolute inset-0" /> : null}
                <p className={`relative text-sm font-medium ${earned ? "text-ink" : "text-muted"}`}>
                  {trophy.title}
                </p>
                <p className="relative mt-1 text-xs leading-5 text-muted">{trophy.condition}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
