"use client";

import { useId } from "react";
import { THEME_FILTERS, type ThemeStat } from "@/lib/progress";

type ThemeRadarProps = {
  stats: ThemeStat[];
  color: string;
  secondary?: string;
};

const SIZE = 300;
const CX = 150;
const CY = 148;
const RADIUS = 82;
const LEVELS = [0.25, 0.5, 0.75, 1];

function axisPoint(index: number, ratio: number) {
  const angle = -Math.PI / 2 + (index * 2 * Math.PI) / THEME_FILTERS.length;
  return {
    x: CX + Math.cos(angle) * RADIUS * ratio,
    y: CY + Math.sin(angle) * RADIUS * ratio,
  };
}

function polygonPoints(ratio: number) {
  return THEME_FILTERS.map((_, index) => {
    const point = axisPoint(index, ratio);
    return `${point.x},${point.y}`;
  }).join(" ");
}

export function ThemeRadar({ stats, color, secondary }: ThemeRadarProps) {
  const uid = useId().replace(/:/g, "");
  const byTheme = new Map(stats.map((stat) => [stat.theme, stat]));
  const values = THEME_FILTERS.map((theme) => {
    const stat = byTheme.get(theme);
    if (!stat || stat.played === 0) return 0;
    return Math.max(0, Math.min(100, stat.rate)) / 100;
  });
  const hasSignal = values.some((value) => value > 0);
  const shape = values
    .map((value, index) => {
      const point = axisPoint(index, value);
      return `${point.x},${point.y}`;
    })
    .join(" ");
  const accent = secondary ?? color;

  return (
    <svg
      viewBox={`0 0 ${SIZE} ${SIZE}`}
      className="mx-auto h-auto w-full max-w-[280px]"
      role="img"
      aria-label="Radar des cinq thèmes"
    >
      <defs>
        <radialGradient id={`${uid}-fill`} cx="50%" cy="50%" r="65%">
          <stop offset="0%" stopColor={color} stopOpacity="0.38" />
          <stop offset="100%" stopColor={accent} stopOpacity="0.12" />
        </radialGradient>
        <filter id={`${uid}-glow`} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="3.2" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {LEVELS.map((level) => (
        <polygon
          key={level}
          points={polygonPoints(level)}
          fill="none"
          stroke="rgb(255 255 255 / 0.1)"
          strokeWidth="1"
        />
      ))}

      {THEME_FILTERS.map((theme, index) => {
        const edge = axisPoint(index, 1);
        return (
          <line
            key={theme}
            x1={CX}
            y1={CY}
            x2={edge.x}
            y2={edge.y}
            stroke="rgb(255 255 255 / 0.1)"
            strokeWidth="1"
          />
        );
      })}

      {hasSignal ? (
        <polygon
          points={shape}
          fill={`url(#${uid}-fill)`}
          stroke={color}
          strokeWidth="1.6"
          filter={`url(#${uid}-glow)`}
        />
      ) : null}

      {values.map((value, index) => {
        const point = axisPoint(index, value);
        return (
          <circle
            key={THEME_FILTERS[index]}
            cx={point.x}
            cy={point.y}
            r="3.2"
            fill={value > 0 ? color : "rgb(255 255 255 / 0.28)"}
            stroke="#090A0F"
            strokeWidth="1.2"
          />
        );
      })}

      {THEME_FILTERS.map((theme, index) => {
        const label = axisPoint(index, 1.32);
        return (
          <text
            key={theme}
            x={label.x}
            y={label.y}
            textAnchor="middle"
            dominantBaseline="middle"
            fill="#C9CED6"
            fontSize="10"
            letterSpacing="0.08em"
          >
            {theme}
          </text>
        );
      })}
    </svg>
  );
}
