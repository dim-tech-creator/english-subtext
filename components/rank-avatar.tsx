"use client";

import { useId } from "react";
import {
  themePalette,
  type RankName,
} from "@/lib/progress";

type RankAvatarProps = {
  rank: RankName;
  theme?: string | null;
  locked?: boolean;
  size?: number;
  glow?: boolean;
  className?: string;
};

const LOCKED_PRIMARY = "#4B5160";
const LOCKED_SECONDARY = "#2C3140";

export function RankAvatar({
  rank,
  theme = null,
  locked = false,
  size = 40,
  glow = false,
  className = "",
}: RankAvatarProps) {
  const uid = useId().replace(/:/g, "");
  const palette = themePalette(theme, rank);
  const primary = locked ? LOCKED_PRIMARY : palette.primary;
  const secondary = locked ? LOCKED_SECONDARY : palette.secondary;
  const fill = locked ? "#161922" : "#10131B";

  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center ${className}`}
      style={{ width: size, height: size }}
      aria-hidden={locked ? true : undefined}
      role={locked ? undefined : "img"}
      aria-label={locked ? undefined : `Rang ${rank}`}
    >
      {glow && !locked ? (
        <span
          className="rank-halo pointer-events-none absolute inset-[-18%] rounded-full"
          style={{
            background: `radial-gradient(circle, ${primary}55 0%, ${secondary}22 42%, transparent 72%)`,
          }}
        />
      ) : null}
      <svg
        viewBox="0 0 64 64"
        width={size}
        height={size}
        className="relative z-[1]"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`${uid}-stroke`} x1="8" y1="6" x2="56" y2="58">
            <stop offset="0%" stopColor={primary} />
            <stop offset="100%" stopColor={secondary} />
          </linearGradient>
        </defs>
        {rank === "Touriste" ? (
          <TouristeMark
            stroke={`url(#${uid}-stroke)`}
            primary={primary}
            fill={fill}
            locked={locked}
          />
        ) : null}
        {rank === "Observateur" ? (
          <ObservateurMark
            stroke={`url(#${uid}-stroke)`}
            primary={primary}
            fill={fill}
            locked={locked}
          />
        ) : null}
        {rank === "Décodeur" ? (
          <DecodeurMark
            stroke={`url(#${uid}-stroke)`}
            primary={primary}
            secondary={secondary}
            fill={fill}
            locked={locked}
          />
        ) : null}
        {rank === "Stratège" ? (
          <StrategeMark
            stroke={`url(#${uid}-stroke)`}
            primary={primary}
            fill={fill}
            locked={locked}
          />
        ) : null}
        {rank === "Intouchable" ? (
          <IntouchableMark
            stroke={`url(#${uid}-stroke)`}
            primary={primary}
            secondary={secondary}
            fill={fill}
            locked={locked}
          />
        ) : null}
      </svg>
    </span>
  );
}

type MarkProps = {
  stroke: string;
  primary: string;
  secondary?: string;
  fill: string;
  locked: boolean;
};

function dash(locked: boolean) {
  return locked ? "2.4 2.2" : undefined;
}

function TouristeMark({ stroke, primary, fill, locked }: MarkProps) {
  return (
    <>
      <rect
        x="9"
        y="16"
        width="46"
        height="32"
        rx="2"
        fill={fill}
        stroke={stroke}
        strokeWidth="1.6"
        strokeDasharray={dash(locked)}
      />
      <path
        d="M9 24h4.5M9 32h4.5M9 40h4.5M50.5 24H55M50.5 32H55M50.5 40H55"
        stroke={stroke}
        strokeWidth="1.4"
        strokeDasharray={dash(locked)}
      />
      <ellipse
        cx="32"
        cy="32"
        rx="11"
        ry="7.2"
        stroke={stroke}
        strokeWidth="1.5"
        strokeDasharray={dash(locked)}
      />
      <circle cx="32" cy="32" r="3.1" fill={primary} opacity={locked ? 0.45 : 0.95} />
      <circle cx="33.2" cy="30.8" r="0.9" fill={fill} />
    </>
  );
}

function ObservateurMark({ stroke, primary, fill, locked }: MarkProps) {
  return (
    <>
      <circle
        cx="32"
        cy="32"
        r="22"
        fill={fill}
        stroke={stroke}
        strokeWidth="1.5"
        strokeDasharray={dash(locked)}
      />
      <circle
        cx="32"
        cy="32"
        r="15.5"
        stroke={stroke}
        strokeWidth="1.15"
        opacity="0.85"
        strokeDasharray={dash(locked)}
      />
      <circle
        cx="32"
        cy="32"
        r="8.5"
        stroke={stroke}
        strokeWidth="1.2"
        strokeDasharray={dash(locked)}
      />
      <circle cx="32" cy="32" r="2.4" fill={primary} opacity={locked ? 0.45 : 1} />
      <path
        d="M32 8.5v5.2M32 50.3v5.2M8.5 32h5.2M50.3 32h5.2"
        stroke={stroke}
        strokeWidth="1.5"
        strokeDasharray={dash(locked)}
      />
      <path
        d="M16 16h6M16 16v6M48 16h-6M48 16v6M16 48h6M16 48v-6M48 48h-6M48 48v-6"
        stroke={stroke}
        strokeWidth="1.35"
        strokeDasharray={dash(locked)}
      />
    </>
  );
}

function DecodeurMark({ stroke, primary, secondary, fill, locked }: MarkProps) {
  return (
    <>
      <polygon
        points="32,8 54,50 10,50"
        fill={fill}
        stroke={stroke}
        strokeWidth="1.6"
        strokeLinejoin="miter"
        strokeDasharray={dash(locked)}
      />
      <path
        d="M32 8 32 50M32 28 54 50M32 28 10 50"
        stroke={stroke}
        strokeWidth="1.15"
        opacity="0.9"
        strokeDasharray={dash(locked)}
      />
      <path
        d="M6 34h52"
        stroke={secondary ?? primary}
        strokeWidth="1.7"
        strokeDasharray={dash(locked)}
      />
      <polygon
        points="32,22 37.5,32 32,42 26.5,32"
        fill={primary}
        opacity={locked ? 0.28 : 0.88}
      />
    </>
  );
}

function StrategeMark({ stroke, primary, fill, locked }: MarkProps) {
  return (
    <>
      <path
        d="M18 50h28l-3.2-7.5H21.2L18 50Z"
        fill={fill}
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinejoin="miter"
        strokeDasharray={dash(locked)}
      />
      <path
        d="M23 42.5 21 28.5 28 24.5 26 18.5 34 14.5 39.5 20 46 18.5 43.5 27.5 48 32.5 40.5 36.5 41 42.5Z"
        fill={fill}
        stroke={stroke}
        strokeWidth="1.55"
        strokeLinejoin="miter"
        strokeDasharray={dash(locked)}
      />
      <path
        d="M34 14.5 36.8 20.8 43.2 19.6"
        stroke={primary}
        strokeWidth="1.3"
        opacity={locked ? 0.4 : 0.95}
      />
      <circle cx="36.8" cy="24.2" r="1.35" fill={primary} opacity={locked ? 0.4 : 1} />
    </>
  );
}

function IntouchableMark({ stroke, primary, secondary, fill, locked }: MarkProps) {
  return (
    <>
      <circle
        cx="32"
        cy="32"
        r="24"
        fill={fill}
        stroke={stroke}
        strokeWidth="1.7"
        strokeDasharray={dash(locked)}
      />
      <circle
        cx="32"
        cy="32"
        r="19.2"
        stroke={secondary ?? primary}
        strokeWidth="1.15"
        opacity={locked ? 0.45 : 0.9}
        strokeDasharray={dash(locked)}
      />
      <polygon
        points="32,16 44.5,23.2 44.5,40.8 32,48 19.5,40.8 19.5,23.2"
        stroke={stroke}
        strokeWidth="1.35"
        strokeLinejoin="miter"
        strokeDasharray={dash(locked)}
      />
      <path
        d="M32 16v32M19.5 23.2 44.5 40.8M44.5 23.2 19.5 40.8"
        stroke={stroke}
        strokeWidth="1.05"
        opacity="0.8"
        strokeDasharray={dash(locked)}
      />
      <circle cx="32" cy="32" r="3.2" fill={primary} opacity={locked ? 0.4 : 1} />
    </>
  );
}
