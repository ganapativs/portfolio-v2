"use client";
import { useEffect, useRef, useState } from "react";
import { useFX } from "@/components/providers/FXProvider";
import { useReducedMotion } from "@/components/schematic/useReducedMotion";

const DEFAULT_POSTER = "/posts/chukki-browser-windows-on-an-infinite-canvas/tour-poster.webp";
const DEFAULT_VIDEO = "/posts/chukki-browser-windows-on-an-infinite-canvas/tour.mp4";
const DEFAULT_CAPTION =
  "Live browser windows on one canvas: zoom, stack, swap, launcher, and worlds.";
const DEFAULT_ARIA =
  "Four-finger tap zooms into a browser window on Chukki's canvas, then moves, resizes, stacks and swaps windows, opens the launcher, and changes the world behind them";

export function ChukkiTour({
  src = DEFAULT_VIDEO,
  poster = DEFAULT_POSTER,
  caption = DEFAULT_CAPTION,
  ariaLabel = DEFAULT_ARIA,
  width = 1200,
  height = 752,
}: {
  src?: string;
  poster?: string;
  caption?: string;
  ariaLabel?: string;
  width?: number;
  height?: number;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const fillRef = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();
  const fx = useFX();
  const [playing, setPlaying] = useState(false);
  const [userPaused, setUserPaused] = useState(false);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (reduced.current || userPaused) {
      v.pause();
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const en of entries) {
          if (en.isIntersecting) {
            void v.play().catch(() => {});
          } else {
            v.pause();
          }
        }
      },
      { threshold: 0.25 },
    );
    io.observe(v);
    return () => {
      io.disconnect();
      v.pause();
    };
  }, [reduced, userPaused]);

  // Subtle loop hairline driven by rAF only while playing.
  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    const tick = () => {
      const v = videoRef.current;
      const fill = fillRef.current;
      if (v && fill && Number.isFinite(v.duration) && v.duration > 0) {
        const frac = Math.max(0, Math.min(1, v.currentTime / v.duration));
        fill.style.transform = `scaleX(${frac.toFixed(4)})`;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  const toggle = () => {
    const v = videoRef.current;
    if (!v) return;
    fx?.tick();
    if (v.paused) {
      setUserPaused(false);
      void v.play().catch(() => {});
    } else {
      setUserPaused(true);
      v.pause();
    }
  };

  return (
    <figure className="chk-tour">
      <div className="chk-tour-frame">
        <video
          ref={videoRef}
          src={src}
          poster={poster}
          width={width}
          height={height}
          muted
          loop
          playsInline
          preload="metadata"
          aria-label={ariaLabel}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onClick={toggle}
        />
        <span className="chk-tour-progress" aria-hidden="true">
          <span ref={fillRef} className="chk-tour-fill" />
        </span>
      </div>
      <figcaption className="chk-tour-bar">
        <span className="chk-tour-cap">{caption}</span>
        <button
          type="button"
          className="chk-tour-btn"
          data-cue="self"
          aria-pressed={playing}
          onClick={toggle}
        >
          {playing ? "pause" : "play"}
        </button>
      </figcaption>
    </figure>
  );
}
