"use client";
import { useEffect, useRef, useState } from "react";
import { useFX } from "@/components/providers/FXProvider";

const VIDEO = "/posts/chukki-from-browser-canvas-to-mac-workdesk/launch-film.mp4";
const POSTER = "/posts/chukki-from-browser-canvas-to-mac-workdesk/launch-poster.webp";
const CAPTIONS = "/posts/chukki-from-browser-canvas-to-mac-workdesk/launch-film.vtt";
const DURATION = 31;

const CHAPTERS: readonly { t: number; label: string; beat: string }[] = [
  { t: 0, label: "The pile", beat: "One jellyfish page gets buried under ten other windows." },
  { t: 8, label: "Spread out", beat: "Chukki lays every open window flat on one canvas." },
  {
    t: 12.5,
    label: "Four-finger tap",
    beat: "Tap in to use the real page, tap again to step out.",
  },
  {
    t: 22.3,
    label: "Seven browsers",
    beat: "Works with the browsers and logins you already have.",
  },
  { t: 25.5, label: "Chukki", beat: "The four dots land on the icon. Free and open source." },
];

function fmtTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

function chapterAt(t: number): number {
  let idx = 0;
  for (let i = 0; i < CHAPTERS.length; i++) {
    if (t >= CHAPTERS[i].t) idx = i;
  }
  return idx;
}

export function ChukkiFilm() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);
  const fx = useFX();

  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(DURATION);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const en of entries) {
          if (!en.isIntersecting && !v.paused) {
            v.pause();
          }
        }
      },
      { threshold: 0.15 },
    );
    io.observe(v);
    return () => io.disconnect();
  }, []);

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    fx?.tick();
    if (v.paused) {
      if (v.ended) v.currentTime = 0;
      setStarted(true);
      void v.play().catch(() => {});
    } else {
      v.pause();
    }
  };

  const toggleMute = () => {
    const v = videoRef.current;
    if (!v) return;
    fx?.tick();
    v.muted = !v.muted;
    setMuted(v.muted);
  };

  const seekToClientX = (clientX: number) => {
    const rail = railRef.current;
    const v = videoRef.current;
    if (!rail || !v) return;
    const rect = rail.getBoundingClientRect();
    const frac = Math.max(0, Math.min(1, (clientX - rect.left) / Math.max(1, rect.width)));
    const next = frac * (v.duration || DURATION);
    v.currentTime = next;
    setTime(next);
  };

  const onRailDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    draggingRef.current = true;
    setStarted(true);
    seekToClientX(e.clientX);
  };

  const onRailMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    seekToClientX(e.clientX);
  };

  const onRailUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    e.currentTarget.releasePointerCapture(e.pointerId);
  };

  const onRailKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const v = videoRef.current;
    if (!v) return;
    const step = e.shiftKey ? 5 : 2;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      v.currentTime = Math.min(v.duration || DURATION, v.currentTime + step);
      setTime(v.currentTime);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      v.currentTime = Math.max(0, v.currentTime - step);
      setTime(v.currentTime);
    } else if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      togglePlay();
    }
  };

  const jumpChapter = (t: number, i: number) => {
    const v = videoRef.current;
    if (!v) return;
    fx?.pluck(390 + i * 36);
    setStarted(true);
    v.currentTime = t;
    setTime(t);
    if (v.paused) void v.play().catch(() => {});
  };

  const activeChapter = chapterAt(time);
  const progress = Math.max(0, Math.min(1, time / Math.max(1, duration)));

  return (
    <figure className="chk-film" aria-label="Chukki 31-second launch film">
      <div className="chk-film-frame">
        <video
          ref={videoRef}
          src={VIDEO}
          poster={POSTER}
          width={1280}
          height={720}
          playsInline
          preload="metadata"
          aria-label="Chukki 31-second launch film: one jellyfish window gets buried, Chukki spreads every window out, a four-finger tap opens and closes the page, seven browser icons appear, and the four dots land on the icon"
          onLoadedMetadata={(e) => {
            const d = e.currentTarget.duration;
            if (Number.isFinite(d) && d > 0) setDuration(d);
          }}
          onTimeUpdate={(e) => {
            if (!draggingRef.current) setTime(e.currentTarget.currentTime);
          }}
          onPlay={() => {
            setStarted(true);
            setPlaying(true);
          }}
          onPause={() => setPlaying(false)}
          onEnded={() => setPlaying(false)}
          onClick={togglePlay}
        >
          <track kind="captions" src={CAPTIONS} srcLang="en" label="English" />
        </video>
        {!started && (
          <button
            type="button"
            className="chk-film-launch"
            data-cue="self"
            onClick={togglePlay}
            aria-label="Watch the 31-second launch film with sound"
          >
            <svg width="12" height="14" viewBox="0 0 12 14" aria-hidden="true">
              <path d="M1 1.2L11 7 1 12.8V1.2Z" fill="currentColor" />
            </svg>
            <span>Watch the 31s film</span>
            <span className="chk-film-sound-tag">sound on</span>
          </button>
        )}
      </div>

      <div className="chk-film-chrome">
        <div
          ref={railRef}
          className="chk-film-rail"
          role="slider"
          tabIndex={0}
          aria-label="Film timeline"
          aria-valuemin={0}
          aria-valuemax={Math.round(duration)}
          aria-valuenow={Math.round(time)}
          aria-valuetext={`${fmtTime(time)} of ${fmtTime(duration)}, ${CHAPTERS[activeChapter].label}`}
          onPointerDown={onRailDown}
          onPointerMove={onRailMove}
          onPointerUp={onRailUp}
          onPointerCancel={onRailUp}
          onKeyDown={onRailKey}
        >
          <span className="chk-film-track" aria-hidden="true">
            <span
              className="chk-film-fill"
              style={{ transform: `scaleX(${progress.toFixed(4)})` }}
            />
          </span>
          {CHAPTERS.slice(1).map((ch) => (
            <span
              key={ch.t}
              className="chk-film-mark"
              aria-hidden="true"
              style={{ left: `${(ch.t / duration) * 100}%` }}
            />
          ))}
        </div>

        <div className="chk-film-chapters" role="group" aria-label="Film chapters">
          {CHAPTERS.map((ch, i) => (
            <button
              key={ch.label}
              type="button"
              className="chk-film-ch"
              data-on={activeChapter === i}
              data-cue="self"
              onClick={() => jumpChapter(ch.t, i)}
            >
              <span className="chk-film-ch-t">{fmtTime(ch.t)}</span>
              <span>{ch.label}</span>
            </button>
          ))}
        </div>

        <figcaption className="chk-film-bar">
          <span className="chk-film-cap">{CHAPTERS[activeChapter].beat}</span>
          <span className="chk-film-controls">
            <span className="chk-film-time">
              {fmtTime(time)} / {fmtTime(duration)}
            </span>
            <button
              type="button"
              className="chk-tour-btn"
              data-cue="self"
              aria-pressed={muted}
              onClick={toggleMute}
            >
              {muted ? "muted" : "sound"}
            </button>
            <button
              type="button"
              className="chk-tour-btn"
              data-cue="self"
              aria-pressed={playing}
              onClick={togglePlay}
            >
              {playing ? "pause" : "play"}
            </button>
          </span>
        </figcaption>
      </div>
    </figure>
  );
}
