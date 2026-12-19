import type { MoodName } from "@/lib/moods";

export function MoodArtwork({
  mood,
  className,
  compact = false,
}: {
  mood: MoodName;
  className: string;
  compact?: boolean;
}) {
  if (mood === "default") return null;

  const size = compact
    ? "h-36 w-36 sm:h-40 sm:w-40"
    : "h-52 w-52 sm:h-64 sm:w-64";

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 220 220"
      className={`pointer-events-none absolute ${
        mood === "sharp" ? "-right-6 -top-8" : "-bottom-8 -right-8"
      } ${size} ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.15"
    >
      {mood === "chemistry" ? <ChemistryMotif /> : null}
      {mood === "steel" ? <SteelMotif /> : null}
      {mood === "throne" ? <ThroneMotif /> : null}
      {mood === "sharp" ? <SharpMotif /> : null}
      {mood === "nocturne" ? <NocturneMotif /> : null}
    </svg>
  );
}

function hexPoints(cx: number, cy: number, r: number) {
  return Array.from({ length: 6 }, (_, index) => {
    const angle = (Math.PI / 180) * (60 * index - 30);
    return `${cx + r * Math.cos(angle)},${cy + r * Math.sin(angle)}`;
  }).join(" ");
}

function ChemistryMotif() {
  const cells = [
    [128, 78, 28],
    [168, 102, 28],
    [128, 126, 28],
    [88, 102, 28],
    [168, 54, 22],
    [88, 150, 22],
    [168, 150, 22],
  ] as const;

  return (
    <>
      {cells.map(([cx, cy, r]) => (
        <polygon key={`${cx}-${cy}`} points={hexPoints(cx, cy, r)} />
      ))}
      <polygon points={hexPoints(128, 78, 12)} className="text-amber-300" stroke="currentColor" />
      <circle cx="128" cy="78" r="3.5" fill="currentColor" stroke="none" />
      <circle cx="168" cy="102" r="3" fill="currentColor" stroke="none" />
      <circle cx="88" cy="102" r="3" fill="currentColor" stroke="none" />
    </>
  );
}

function SteelMotif() {
  return (
    <>
      <path d="M78 18v188M98 18v188M118 18v188M138 18v188M158 18v188M178 18v188" />
      <path d="M70 46h116M70 78h116M70 110h116M70 142h116M70 174h116" />
      <path d="M62 198 198 42" strokeWidth="1.6" />
      <path d="M86 206 214 62" opacity="0.7" />
    </>
  );
}

function ThroneMotif() {
  return (
    <>
      <path d="M128 22 198 110 128 198 58 110Z" />
      <path d="M128 48 172 110 128 172 84 110Z" />
      <path d="M128 74 148 110 128 146 108 110Z" />
      <path d="M128 22v176M58 110h140" />
      <path d="M96 54h64M96 166h64" />
    </>
  );
}

function SharpMotif() {
  return (
    <>
      <path
        d="M78 28c0 46-28 74-62 86"
        strokeWidth="10"
        strokeLinecap="square"
      />
      <path
        d="M168 28c0 46-28 74-62 86"
        strokeWidth="10"
        strokeLinecap="square"
      />
      <path d="M42 28h48M132 28h48" strokeWidth="10" />
    </>
  );
}

function NocturneMotif() {
  return (
    <>
      <circle cx="132" cy="118" r="62" />
      <circle cx="132" cy="118" r="38" />
      <circle cx="132" cy="118" r="8" />
      <path d="M132 38v28M132 170v28M52 118h28M184 118h28" />
      <path d="M86 72l16 16M178 164l-16-16M178 72l-16 16M86 164l16-16" />
    </>
  );
}
