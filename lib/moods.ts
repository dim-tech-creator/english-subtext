import type { Mood } from "@/lib/lessons";

export type MoodName = Mood | "default";

export type MoodStyle = {
  page: string;
  card: string;
  surface: string;
  border: string;
  glowBar: string;
  badge: string;
  accent: string;
  accentBar: string;
  series: string;
  contextBar: string;
  progressOn: string;
  progressNow: string;
  progressOff: string;
  button: string;
  buttonIdle: string;
  buttonCorrect: string;
  buttonWrong: string;
  buttonDim: string;
  optionIndex: string;
  primaryButton: string;
  ghostButton: string;
  muted: string;
  ink: string;
  revealLiteral: string;
  revealSubtext: string;
  revealSubtextLabel: string;
  keyBox: string;
  keyLabel: string;
  mark: string;
  good: string;
  bad: string;
  artwork: string;
  innerFrame: string;
  seasonNumber: string;
};

const CINEMA_BASE = {
  page: "bg-[#090A0F] text-[#F5F2EB]",
  buttonCorrect: "border-emerald-400/70 bg-emerald-950/70 text-[#ECFDF5]",
  buttonWrong: "border-rose-400/70 bg-rose-950/70 text-[#FEF2F2]",
  buttonDim: "border-white/10 bg-[#13161F] text-[#949BA8]",
  muted: "text-[#949BA8]",
  ink: "text-[#F5F2EB]",
  good: "text-emerald-300",
  bad: "text-rose-300",
  innerFrame: "",
} as const;

const DEFAULT_STYLE: MoodStyle = {
  ...CINEMA_BASE,
  card: "mood-surface-default",
  surface: "mood-surface-default",
  border: "border-white/10",
  glowBar: "bg-gradient-to-r from-amber-200/70 via-white/25 to-transparent",
  badge: "rounded-sm border border-white/20 bg-white/5 px-2 py-1 font-mono text-[11px] font-semibold tracking-[0.16em] text-[#F5F2EB]",
  accent: "text-amber-200",
  accentBar: "bg-amber-200",
  series: "text-amber-200",
  contextBar: "border-amber-200/70",
  progressOn: "bg-[#F5F2EB]",
  progressNow: "bg-amber-200",
  progressOff: "bg-white/10",
  button: "bg-[#F5F2EB] text-[#090A0F]",
  buttonIdle:
    "border-white/10 bg-[#13161F] text-[#F5F2EB] hover:border-amber-200/45 hover:shadow-[0_0_22px_rgba(232,184,109,0.16)]",
  optionIndex: "text-amber-200/80",
  primaryButton: "bg-[#F5F2EB] text-[#090A0F]",
  ghostButton: "border-white/15 text-[#F5F2EB] hover:border-white/35",
  revealLiteral: "border-white/20 text-[#949BA8]",
  revealSubtext: "bg-amber-200/10 text-[#F5F2EB] ring-1 ring-amber-200/20",
  revealSubtextLabel: "text-amber-200",
  keyBox: "border-white/10 bg-[#13161F]",
  keyLabel: "text-amber-200",
  mark: "bg-amber-300/30 text-[#F8F5EE] underline decoration-amber-200 decoration-2 underline-offset-[5px]",
  artwork: "text-amber-100 opacity-[0.14]",
  seasonNumber: "text-white/[0.08]",
};

export const MOOD_STYLES: Record<MoodName, MoodStyle> = {
  default: DEFAULT_STYLE,
  chemistry: {
    ...DEFAULT_STYLE,
    page: "bg-[#090A0F] text-[#F5F2EB]",
    card: "mood-surface-chemistry",
    surface: "mood-surface-chemistry",
    border: "border-emerald-400/30",
    glowBar: "bg-gradient-to-r from-emerald-400 via-amber-400/80 to-transparent",
    badge:
      "rounded-sm border border-emerald-400 bg-emerald-950/80 px-2 py-1 font-mono text-[11px] font-semibold tracking-[0.16em] text-emerald-100 shadow-[0_0_16px_rgba(52,211,153,0.28)]",
    accent: "text-emerald-300",
    accentBar: "bg-emerald-400",
    series: "text-emerald-300",
    contextBar: "border-emerald-400",
    progressNow: "bg-emerald-400",
    buttonIdle:
      "border-white/10 bg-[#13161F] text-[#F5F2EB] hover:border-emerald-400/55 hover:shadow-[0_0_22px_rgba(34,197,94,0.2)]",
    optionIndex: "text-emerald-300/85",
    revealLiteral: "border-emerald-400/35 text-[#949BA8]",
    revealSubtext: "bg-emerald-400/12 text-[#F5F2EB] ring-1 ring-emerald-400/25",
    revealSubtextLabel: "text-emerald-300",
    keyLabel: "text-amber-300",
    mark: "bg-amber-400/40 text-[#F8F5EE] underline decoration-amber-300 decoration-2 underline-offset-[5px] shadow-[0_0_18px_rgba(245,158,11,0.35)]",
    artwork: "text-emerald-300 opacity-[0.18]",
    seasonNumber: "text-emerald-200/[0.12]",
  },
  steel: {
    ...DEFAULT_STYLE,
    card: "mood-surface-steel",
    surface: "mood-surface-steel",
    border: "border-sky-300/25",
    glowBar: "bg-gradient-to-r from-sky-300 via-[#D4AF37]/80 to-transparent",
    badge:
      "rounded-sm border border-sky-300/50 bg-sky-950/70 px-2 py-1 font-mono text-[11px] font-semibold tracking-[0.16em] text-sky-100",
    accent: "text-sky-300",
    accentBar: "bg-sky-300",
    series: "text-sky-300",
    contextBar: "border-sky-300",
    progressNow: "bg-sky-300",
    buttonIdle:
      "border-white/10 bg-[#13161F] text-[#F5F2EB] hover:border-sky-300/55 hover:shadow-[0_0_22px_rgba(125,211,252,0.18)]",
    optionIndex: "text-sky-300/85",
    revealLiteral: "border-sky-300/35 text-[#949BA8]",
    revealSubtext: "bg-sky-300/12 text-[#F5F2EB] ring-1 ring-sky-300/25",
    revealSubtextLabel: "text-sky-300",
    keyLabel: "text-[#D4AF37]",
    mark: "bg-sky-400/30 text-[#F8F5EE] underline decoration-[#D4AF37] decoration-2 underline-offset-[5px] shadow-[0_0_16px_rgba(125,211,252,0.28)]",
    artwork: "text-sky-200 opacity-[0.16]",
    seasonNumber: "text-sky-100/[0.12]",
  },
  throne: {
    ...DEFAULT_STYLE,
    card: "mood-surface-throne",
    surface: "mood-surface-throne",
    border: "border-amber-600/35",
    glowBar: "bg-gradient-to-r from-rose-500 via-amber-500/85 to-transparent",
    badge:
      "rounded-sm border border-amber-500/55 bg-[#2A160C]/80 px-2 py-1 font-mono text-[11px] font-semibold tracking-[0.16em] text-amber-100",
    accent: "text-amber-400",
    accentBar: "bg-amber-500",
    series: "text-amber-400",
    contextBar: "border-amber-500",
    progressNow: "bg-amber-500",
    buttonIdle:
      "border-white/10 bg-[#13161F] text-[#F5F2EB] hover:border-amber-500/55 hover:shadow-[0_0_22px_rgba(180,83,9,0.22)]",
    optionIndex: "text-amber-400/85",
    revealLiteral: "border-amber-600/40 text-[#949BA8]",
    revealSubtext: "bg-rose-900/35 text-[#F5F2EB] ring-1 ring-amber-500/25",
    revealSubtextLabel: "text-rose-300",
    keyLabel: "text-amber-400",
    mark: "bg-amber-500/30 text-[#F8F5EE] underline decoration-amber-400 decoration-2 underline-offset-[5px] shadow-[0_0_16px_rgba(180,83,9,0.3)]",
    artwork: "text-amber-400 opacity-[0.18]",
    innerFrame: "inset-2 rounded-xl border border-amber-500/15",
    seasonNumber: "text-amber-200/[0.12]",
  },
  sharp: {
    ...DEFAULT_STYLE,
    card: "mood-surface-sharp",
    surface: "mood-surface-sharp",
    border: "border-orange-500/30",
    glowBar: "bg-gradient-to-r from-[#F05438] via-orange-300/70 to-transparent",
    badge:
      "rounded-sm border border-[#F05438]/55 bg-[#2A1210]/80 px-2 py-1 font-mono text-[11px] font-semibold tracking-[0.16em] text-orange-100",
    accent: "text-[#F05438]",
    accentBar: "bg-[#F05438]",
    series: "text-[#F05438]",
    contextBar: "border-[#F05438]",
    progressNow: "bg-[#F05438]",
    buttonIdle:
      "border-white/10 bg-[#13161F] text-[#F5F2EB] hover:border-[#F05438]/60 hover:shadow-[0_0_22px_rgba(240,84,56,0.22)]",
    optionIndex: "text-[#F05438]/90",
    revealLiteral: "border-[#F05438]/40 text-[#949BA8]",
    revealSubtext: "bg-[#F05438]/14 text-[#F5F2EB] ring-1 ring-[#F05438]/30",
    revealSubtextLabel: "text-[#F05438]",
    keyLabel: "text-[#F05438]",
    mark: "bg-[#F05438]/35 text-[#F8F5EE] underline decoration-[#F05438] decoration-2 underline-offset-[5px] shadow-[0_0_16px_rgba(240,84,56,0.32)]",
    artwork: "text-[#F05438] opacity-[0.16]",
    seasonNumber: "text-orange-100/[0.12]",
  },
  nocturne: {
    ...DEFAULT_STYLE,
    card: "mood-surface-nocturne",
    surface: "mood-surface-nocturne",
    border: "border-rose-500/30",
    glowBar: "bg-gradient-to-r from-rose-500 via-sky-400/50 to-transparent",
    badge:
      "rounded-sm border border-rose-400/50 bg-rose-950/70 px-2 py-1 font-mono text-[11px] font-semibold tracking-[0.16em] text-rose-100",
    accent: "text-rose-400",
    accentBar: "bg-rose-500",
    series: "text-rose-400",
    contextBar: "border-rose-400",
    progressNow: "bg-rose-500",
    buttonIdle:
      "border-white/10 bg-[#13161F] text-[#F5F2EB] hover:border-rose-400/55 hover:shadow-[0_0_22px_rgba(244,63,94,0.2)]",
    optionIndex: "text-rose-300/85",
    revealLiteral: "border-rose-400/35 text-[#949BA8]",
    revealSubtext: "bg-rose-500/14 text-[#F5F2EB] ring-1 ring-rose-400/25",
    revealSubtextLabel: "text-rose-300",
    keyLabel: "text-rose-300",
    mark: "bg-rose-500/30 text-[#F8F5EE] underline decoration-rose-300 decoration-2 underline-offset-[5px] shadow-[0_0_16px_rgba(244,63,94,0.28)]",
    artwork: "text-rose-200 opacity-[0.15]",
    seasonNumber: "text-rose-100/[0.12]",
  },
};

export function moodStyle(mood?: Mood): MoodStyle {
  return MOOD_STYLES[mood ?? "default"];
}

export function moodNameOf(mood?: Mood): MoodName {
  return mood ?? "default";
}

export function shotMood(lessons: { mood?: Mood }[]): MoodName {
  const moods = lessons.map((lesson) => lesson.mood).filter(Boolean);
  if (moods.length > 0 && moods.every((mood) => mood === "nocturne")) return "nocturne";
  return moods[0] ?? "default";
}
