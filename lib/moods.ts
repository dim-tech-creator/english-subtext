import type { Mood } from "@/lib/lessons";

export type MoodName = Mood | "default";

export type MoodStyle = {
  page: string;
  card: string;
  border: string;
  badge: string;
  accent: string;
  accentBar: string;
  progressOn: string;
  progressNow: string;
  progressOff: string;
  button: string;
  buttonIdle: string;
  buttonCorrect: string;
  buttonWrong: string;
  buttonDim: string;
  primaryButton: string;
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
  watermark: string;
};

const DEFAULT_STYLE: MoodStyle = {
  page: "bg-paper text-ink",
  card: "bg-paper-raised",
  border: "border-line",
  badge: "border-line text-muted",
  accent: "text-accent",
  accentBar: "bg-accent",
  progressOn: "bg-ink",
  progressNow: "bg-accent",
  progressOff: "bg-line",
  button: "text-paper bg-ink",
  buttonIdle: "border-line bg-paper-raised text-ink hover:border-ink/40",
  buttonCorrect: "border-good bg-good-soft text-ink",
  buttonWrong: "border-bad bg-bad-soft text-ink",
  buttonDim: "border-line bg-paper-raised text-muted",
  primaryButton: "bg-ink text-paper",
  muted: "text-muted",
  ink: "text-ink",
  revealLiteral: "border-line text-muted",
  revealSubtext: "bg-subtext-soft text-ink",
  revealSubtextLabel: "text-subtext",
  keyBox: "border-line bg-paper-raised",
  keyLabel: "text-accent",
  mark: "bg-mark text-ink",
  good: "text-good",
  bad: "text-bad",
  watermark: "text-ink opacity-[0.07]",
};

export const MOOD_STYLES: Record<MoodName, MoodStyle> = {
  default: DEFAULT_STYLE,
  chemistry: {
    ...DEFAULT_STYLE,
    card: "bg-[#F4F3E8]",
    border: "border-[#C5C9A8]",
    accent: "text-[#2D5A3C]",
    accentBar: "bg-[#2D5A3C]",
    progressNow: "bg-[#2D5A3C]",
    keyLabel: "text-[#2D5A3C]",
    mark: "bg-[#E7D7A8] text-[#1c1915]",
    watermark: "text-[#2D5A3C] opacity-[0.08]",
  },
  steel: {
    ...DEFAULT_STYLE,
    card: "bg-[#F2F4F8]",
    border: "border-[#C9D0DA]",
    accent: "text-[#1E3A5F]",
    accentBar: "bg-[#1E3A5F]",
    progressNow: "bg-[#1E3A5F]",
    keyLabel: "text-[#1E3A5F]",
    mark: "bg-[#E4D3AE] text-[#1c1915]",
    watermark: "text-[#1E3A5F] opacity-[0.07]",
  },
  throne: {
    ...DEFAULT_STYLE,
    card: "bg-[#F4EFE6]",
    border: "border-[#D9CBB8]",
    accent: "text-[#7A2430]",
    accentBar: "bg-[#7A2430]",
    progressNow: "bg-[#7A2430]",
    keyLabel: "text-[#7A2430]",
    mark: "bg-[#E6D3B0] text-[#1c1915]",
    watermark: "text-[#7A2430] opacity-[0.08]",
  },
  sharp: {
    ...DEFAULT_STYLE,
    card: "bg-[#FAF6F0]",
    border: "border-[#E4D5C4]",
    accent: "text-[#B4432C]",
    accentBar: "bg-[#B4432C]",
    progressNow: "bg-[#B4432C]",
    keyLabel: "text-[#B4432C]",
    mark: "bg-[#F0D2C8] text-[#1c1915]",
    watermark: "text-[#1c1915] opacity-[0.07]",
  },
  nocturne: {
    page: "bg-[#0F1115] text-[#F4F1EA]",
    card: "bg-[#171A21]",
    border: "border-[#2A303C]",
    badge: "border-[#2A303C] text-[#9AA3B2]",
    accent: "text-[#E05A47]",
    accentBar: "bg-[#E05A47]",
    progressOn: "bg-[#F4F1EA]",
    progressNow: "bg-[#E05A47]",
    progressOff: "bg-[#2A303C]",
    button: "bg-[#F4F1EA] text-[#0F1115]",
    buttonIdle: "border-[#2A303C] bg-[#171A21] text-[#F4F1EA] hover:border-[#9AA3B2]",
    buttonCorrect: "border-[#34D399] bg-[#12352C] text-[#ECFDF5]",
    buttonWrong: "border-[#F87171] bg-[#3F1D1D] text-[#FEF2F2]",
    buttonDim: "border-[#2A303C] bg-[#171A21] text-[#9AA3B2]",
    primaryButton: "bg-[#F4F1EA] text-[#0F1115]",
    muted: "text-[#9AA3B2]",
    ink: "text-[#F4F1EA]",
    revealLiteral: "border-[#2A303C] text-[#9AA3B2]",
    revealSubtext: "bg-[#24181A] text-[#F4F1EA]",
    revealSubtextLabel: "text-[#E05A47]",
    keyBox: "border-[#2A303C] bg-[#171A21]",
    keyLabel: "text-[#E05A47]",
    mark: "bg-[#3A2A22] text-[#F4F1EA]",
    good: "text-[#6EE7B7]",
    bad: "text-[#FCA5A5]",
    watermark: "text-white opacity-[0.06]",
  },
};

export function moodStyle(mood?: Mood): MoodStyle {
  return MOOD_STYLES[mood ?? "default"];
}

export function shotMood(lessons: { mood?: Mood }[]): MoodName {
  const moods = lessons.map((lesson) => lesson.mood).filter(Boolean);
  if (moods.length > 0 && moods.every((mood) => mood === "nocturne")) return "nocturne";
  return moods[0] ?? "default";
}
