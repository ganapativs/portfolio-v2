"use client";
import { useEffect, useRef, useState } from "react";
import { useFX } from "@/components/providers/FXProvider";
import { useReducedMotion } from "@/components/schematic/useReducedMotion";

const POSTER = "/posts/chukki-browser-windows-on-an-infinite-canvas/tour-poster.webp";
const VIDEO = "/posts/chukki-browser-windows-on-an-infinite-canvas/tour.mp4";

export function ChukkiTour({ width = 1200, height = 752 }: { width?: number; height?: number }) {
  const videoRef = useRef<HTMLVideoElement>(null);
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
          src={VIDEO}
          poster={POSTER}
          width={width}
          height={height}
          muted
          loop
          playsInline
          preload="metadata"
          aria-label="Four-finger tap zooms into a browser window on Chukki's canvas, then moves, resizes, stacks and swaps windows, opens the launcher, and changes the world behind them"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
        />
      </div>
      <figcaption className="chk-tour-bar">
        <span className="chk-tour-cap">
          Live Chrome, Safari, Firefox, Brave and Edge windows: zoom, stack, swap, launcher and
          worlds.
        </span>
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
