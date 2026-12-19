import type { MoodName } from "@/lib/moods";

export function MoodMark({ mood, className }: { mood: MoodName; className: string }) {
  if (mood === "default") return null;

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 88 88"
      className={`pointer-events-none absolute right-0 top-0 h-20 w-20 ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
    >
      {mood === "chemistry" ? (
        <>
          <rect x="46" y="10" width="30" height="30" />
          <path d="M46 18h6M70 18h6M46 32h6M70 32h6M54 10v6M68 10v6M54 34v6M68 34v6" />
        </>
      ) : null}
      {mood === "steel" ? (
        <>
          <path d="M52 8v72M62 8v72M72 8v72" />
          <path d="M48 22h28M48 44h28M48 66h28" />
        </>
      ) : null}
      {mood === "throne" ? (
        <>
          <path d="M62 12 78 28 62 44 46 28Z" />
          <path d="M62 20 70 28 62 36 54 28Z" />
          <path d="M40 52h36" />
        </>
      ) : null}
      {mood === "sharp" ? (
        <>
          <path d="M58 18c0 10-6 16-14 18" />
          <path d="M78 18c0 10-6 16-14 18" />
          <path d="M50 18h10M70 18h10" />
        </>
      ) : null}
      {mood === "nocturne" ? (
        <>
          <circle cx="62" cy="28" r="14" />
          <path d="M62 8v8M62 40v8M42 28h8M74 28h8M48 14l6 6M76 42l-6-6" />
        </>
      ) : null}
    </svg>
  );
}
