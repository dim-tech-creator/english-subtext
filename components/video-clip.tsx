"use client";

import { useState } from "react";
import type { LessonClip } from "@/lib/lessons";
import type { MoodStyle } from "@/lib/moods";

type VideoClipProps = {
  clip: LessonClip;
  mode: "snippet" | "full";
  mood: MoodStyle;
  title: string;
};

const EMBED_FLAGS = "autoplay=1&rel=0&modestbranding=1&playsinline=1";

function snippetSeconds(clip: LessonClip) {
  if (typeof clip.start !== "number" || typeof clip.end !== "number") return null;
  return Math.max(1, Math.round(clip.end - clip.start));
}

function snippetEmbedSrc(clip: LessonClip) {
  const start = typeof clip.start === "number" ? Math.floor(clip.start) : 0;
  const end = typeof clip.end === "number" ? Math.floor(clip.end) : undefined;
  const range = end === undefined ? `start=${start}` : `start=${start}&end=${end}`;
  return `https://www.youtube-nocookie.com/embed/${clip.youtubeId}?${range}&${EMBED_FLAGS}`;
}

function fullEmbedSrc(clip: LessonClip) {
  return `https://www.youtube-nocookie.com/embed/${clip.youtubeId}?${EMBED_FLAGS}`;
}

function youtubeWatchUrl(clip: LessonClip, withStart: boolean) {
  const start =
    withStart && typeof clip.start === "number" ? `&t=${Math.floor(clip.start)}s` : "";
  return `https://www.youtube.com/watch?v=${clip.youtubeId}${start}`;
}

function PlayMark({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={className ?? "h-3.5 w-3.5 fill-current"}
    >
      <path d="M8.4 5.8v12.4L19 12 8.4 5.8Z" />
    </svg>
  );
}

function ClipFrame({
  src,
  title,
  replayKey,
}: {
  src: string;
  title: string;
  replayKey: number;
}) {
  return (
    <div className="relative aspect-video overflow-hidden rounded-xl border border-white/10 bg-[#090A0F]">
      <iframe
        key={replayKey}
        className="absolute inset-0 h-full w-full"
        src={src}
        title={title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
      />
    </div>
  );
}

export function VideoClip({ clip, mode, mood, title }: VideoClipProps) {
  const [open, setOpen] = useState(false);
  const [replayKey, setReplayKey] = useState(0);
  const duration = snippetSeconds(clip);

  if (mode === "snippet") {
    return (
      <div className="mt-4">
        {open ? (
          <div>
            <ClipFrame
              src={snippetEmbedSrc(clip)}
              title={`${title} — extrait`}
              replayKey={replayKey}
            />
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px]">
              <button
                type="button"
                onClick={() => setReplayKey((current) => current + 1)}
                className={`${mood.muted} hover:text-[#F5F2EB]`}
              >
                Rejouer
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className={`${mood.muted} hover:text-[#F5F2EB]`}
              >
                Fermer
              </button>
              <a
                href={youtubeWatchUrl(clip, true)}
                target="_blank"
                rel="noreferrer"
                className={`${mood.muted} hover:text-[#F5F2EB]`}
              >
                Ouvrir sur YouTube ↗
              </a>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setOpen(true)}
            className={`inline-flex min-h-10 items-center gap-2 rounded-full border bg-white/[0.04] px-3.5 py-2 text-sm text-[#F5F2EB] ${mood.border}`}
          >
            <span className={`flex h-5 w-5 items-center justify-center ${mood.accent}`}>
              <PlayMark />
            </span>
            <span>
              Voir l&apos;extrait
              {duration ? ` · ${duration}s` : ""}
            </span>
          </button>
        )}
      </div>
    );
  }

  return (
    <section className="mt-4" aria-label="Scène complète">
      {open ? (
        <div>
          <ClipFrame
            src={fullEmbedSrc(clip)}
            title={`${title} — scène complète`}
            replayKey={replayKey}
          />
          <a
            href={youtubeWatchUrl(clip, false)}
            target="_blank"
            rel="noreferrer"
            className={`mt-2 inline-block text-[12px] ${mood.muted} hover:text-[#F5F2EB]`}
          >
            Ouvrir sur YouTube ↗
          </a>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="group relative block w-full overflow-hidden rounded-xl border border-white/10 bg-[#090A0F] text-left"
          aria-label={`Revoir la scène complète : ${title}`}
        >
          <span className="relative block aspect-video">
            {/* Facade only: the iframe is injected after this click. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`https://i.ytimg.com/vi/${clip.youtubeId}/hqdefault.jpg`}
              alt=""
              className="absolute inset-0 h-full w-full object-cover opacity-45"
            />
            <span className="absolute inset-0 bg-gradient-to-t from-[#090A0F] via-[#090A0F]/70 to-[#090A0F]/35" />
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute -left-8 top-0 h-32 w-32 rounded-full blur-3xl ${mood.accentBar} opacity-30`}
            />
            <span
              className={`absolute left-1/2 top-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-[#090A0F]/80 ${mood.accent}`}
            >
              <PlayMark className="ml-0.5 h-6 w-6 fill-current" />
            </span>
            <span className="absolute inset-x-0 bottom-0 px-4 py-3">
              <span className="block font-serif text-lg tracking-tight text-[#F5F2EB]">
                Scène complète
                {clip.fullDuration ? ` · ${clip.fullDuration}` : ""}
              </span>
              <span className="mt-0.5 block text-sm text-[#C9CED6]">
                Revoir tout l&apos;échange en contexte
              </span>
            </span>
          </span>
        </button>
      )}
    </section>
  );
}
