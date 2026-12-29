"use client";
import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { useFX } from "@/components/providers/FXProvider";
import { useCoarsePointer } from "./useCoarsePointer";

/**
 * Fig. 2 — Chukki, drawn as its own infinite canvas.
 *
 * Five tiles on a coordinate field, each one part of how the app works. Clicking
 * or tapping a tile zooms the canvas onto it (2×) the way a four-finger tap
 * zooms into a browser window in Chukki; clicking it again, pressing Escape, or
 * clicking empty canvas zooms back out.
 *
 * Every tile is a real button so keyboard users tab through all five, press
 * Enter or Space to zoom, and press Escape to return. The visible frame lives
 * inside `.chk-face` with pointer-events off, so hover emphasis and press
 * scale never move the hit target under the pointer.
 */
type TileId = "hidden" | "capture" | "tap" | "input" | "split";

type Tile = {
  id: TileId;
  label: string;
  tag: string;
  note: string;
  x: number;
  y: number;
  w: number;
  h: number;
  dashed?: boolean;
  glyph: ReactNode;
};

const ZOOM = 2;

const TILES: readonly Tile[] = [
  {
    id: "hidden",
    label: "hidden display",
    tag: "CGVirtualDisplay",
    note: "Chukki creates one hidden virtual display and moves your open browser windows onto it. Each browser treats it as a real screen and keeps drawing.",
    x: 3,
    y: 10,
    w: 30,
    h: 36,
    dashed: true,
    glyph: (
      <svg className="chk-glyph" viewBox="0 0 64 40" aria-hidden="true">
        <rect x="10" y="6" width="44" height="28" strokeDasharray="3 2.5" />
        <path className="chk-live-soft" d="M5 11V6h5M59 11V6h-5M5 29v5h5M59 29v5h-5" />
        <line x1="22" y1="38" x2="42" y2="38" />
      </svg>
    ),
  },
  {
    id: "capture",
    label: "live capture",
    tag: "120 fps",
    note: "ScreenCaptureKit streams live frames of every window onto the canvas and captures tooltip-proof screenshots, H.264 video and Vision OCR off the same feed. Off-screen tiles pause to save CPU.",
    x: 36,
    y: 8,
    w: 29,
    h: 38,
    glyph: (
      <svg className="chk-glyph" viewBox="0 0 64 40" aria-hidden="true">
        <rect className="chk-wash" x="11" y="7" width="42" height="26" />
        <rect x="11" y="7" width="42" height="26" />
        <path d="M16 14h32M16 20h24M16 26h28" className="chk-dim" />
        <path className="chk-live" d="M7 13V4h9M57 13V4h-9M7 27v9h9M57 27v9h-9" />
      </svg>
    ),
  },
  {
    id: "tap",
    label: "four-finger tap",
    tag: "4 dots",
    note: "Chukki means dot in Kannada and Telugu. Tap four fingers on the trackpad to fill the view with one window, and tap again to see them all.",
    x: 68,
    y: 11,
    w: 29,
    h: 37,
    glyph: (
      <svg className="chk-glyph" viewBox="0 0 64 40" aria-hidden="true">
        <circle className="chk-fdot-live" cx="17" cy="23" r="3.4" />
        <circle className="chk-fdot-live" cx="27" cy="14" r="3.4" />
        <circle className="chk-fdot-live" cx="37" cy="14" r="3.4" />
        <circle className="chk-fdot-live" cx="47" cy="23" r="3.4" />
      </svg>
    ),
  },
  {
    id: "input",
    label: "direct input",
    tag: "Accessibility",
    note: "Enter a tile and your pointer jumps to the same spot in whichever app owns that window. Hover, clicks, scroll and keys stay with Chrome, Safari, Firefox, Brave, Edge, Dia and opt-in Canvas Apps.",
    x: 11,
    y: 53,
    w: 37,
    h: 37,
    glyph: (
      <svg className="chk-glyph" viewBox="0 0 64 40" aria-hidden="true">
        <rect x="8" y="6" width="32" height="22" className="chk-dim" strokeDasharray="3 2.5" />
        <rect x="24" y="12" width="32" height="22" />
        <path d="M32 23h16M40 15v16" />
        <circle className="chk-fdot-live" cx="40" cy="23" r="2.2" />
      </svg>
    ),
  },
  {
    id: "split",
    label: "split focus",
    tag: "35 · 50 · 65",
    note: "Drop one window onto another to stack, split or swap, compare pages with Wipe Compare, search via the Command Bar, or hide windows behind frosted glass. On quit, every window returns to your desktop.",
    x: 52,
    y: 52,
    w: 40,
    h: 38,
    glyph: (
      <svg className="chk-glyph" viewBox="0 0 64 40" aria-hidden="true">
        <rect x="8" y="7" width="48" height="26" />
        <line className="chk-live" x1="32" y1="5" x2="32" y2="35" />
        <path d="M24 3v3M32 3v3M40 3v3" className="chk-dim" />
        <line x1="14" y1="15" x2="26" y2="15" className="chk-dim" />
        <line x1="14" y1="21" x2="23" y2="21" className="chk-dim" />
        <line x1="38" y1="15" x2="50" y2="15" className="chk-dim" />
        <line x1="38" y1="21" x2="47" y2="21" className="chk-dim" />
      </svg>
    ),
  },
];

function FourDots() {
  return (
    <svg className="chk-mark" width="22" height="10" viewBox="0 0 22 10" aria-hidden="true">
      <circle cx="2.5" cy="6.2" r="1.7" />
      <circle cx="8" cy="3.6" r="1.7" />
      <circle cx="14" cy="3.6" r="1.7" />
      <circle cx="19.5" cy="6.2" r="1.7" />
    </svg>
  );
}

export function ChukkiFigure({ fig, body }: { fig: string; body: string }) {
  const [zoom, setZoom] = useState<TileId | null>(null);
  const [{ hover, dir }, setHover] = useState<{ hover: TileId | null; dir: number }>({
    hover: null,
    dir: 1,
  });
  const coarse = useCoarsePointer();
  const fx = useFX();

  const idx = (id: TileId | null) => TILES.findIndex((t) => t.id === id);
  const zoomedTile = TILES.find((t) => t.id === zoom) ?? null;
  const activeId = zoom ?? hover;
  const cur = TILES.find((t) => t.id === activeId) ?? null;

  const setHovered = (id: TileId | null) => {
    if (id === hover) return;
    const prev = idx(activeId);
    const next = idx(id);
    setHover({ hover: id, dir: next >= prev ? 1 : -1 });
  };

  const toggleTile = (id: TileId) => {
    if (zoom === id) {
      setZoom(null);
      fx?.pluck(330);
      return;
    }
    setZoom(id);
    fx?.pluck(440);
  };

  const zoomOut = () => {
    if (!zoom) return;
    setZoom(null);
    fx?.pluck(330);
  };

  useEffect(() => {
    if (!zoom) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !e.defaultPrevented && !document.querySelector('[role="dialog"]')) {
        setZoom(null);
        fx?.pluck(330);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [zoom, fx]);

  // Percentage transform centers the zoomed tile inside the canvas box.
  const transform = zoomedTile
    ? `translate3d(${(50 - ZOOM * (zoomedTile.x + zoomedTile.w / 2)).toFixed(2)}%, ${(50 - ZOOM * (zoomedTile.y + zoomedTile.h / 2)).toFixed(2)}%, 0) scale(${ZOOM})`
    : "translate3d(0%, 0%, 0) scale(1)";

  const rest = coarse
    ? "five parts · tap a tile to zoom"
    : "five parts · point or click a tile to zoom";

  return (
    <>
      <span className="p-fig p-fig-lead">{fig}</span>
      <div className="chk-wrap" data-zoomed={zoom !== null}>
        <div
          className="chk-stage"
          role="group"
          aria-label="Chukki infinite canvas diagram with five interactive tiles"
        >
          <div className="chk-canvas" style={{ transform }}>
            <div className="chk-grid" aria-hidden="true" />
            {zoom !== null && (
              <button
                type="button"
                className="chk-reset"
                tabIndex={-1}
                aria-label="Zoom out to full canvas"
                data-cue="self"
                onClick={zoomOut}
              />
            )}
            {TILES.map((t) => {
              const isZoomed = zoom === t.id;
              const isOn = activeId === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  className="chk-tile"
                  data-tile={t.id}
                  data-dashed={t.dashed || undefined}
                  data-on={isOn}
                  data-zoomed={isZoomed}
                  aria-pressed={isZoomed}
                  aria-label={`${t.label} (${t.tag})`}
                  aria-describedby="xp-cap-chukki"
                  data-cue="self"
                  style={{
                    left: `${t.x}%`,
                    top: `${t.y}%`,
                    width: `${t.w}%`,
                    height: `${t.h}%`,
                  }}
                  onPointerEnter={() => setHovered(t.id)}
                  onPointerLeave={() => setHovered(null)}
                  onFocus={() => setHovered(t.id)}
                  onBlur={() => setHovered(null)}
                  onClick={() => toggleTile(t.id)}
                >
                  <span className="chk-face" aria-hidden="true">
                    <span className="chk-tbar">
                      <span className="chk-tname">{t.label}</span>
                    </span>
                    <span className="chk-tbody">{t.glyph}</span>
                    <span className="chk-tmeta">{t.tag}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="chk-bar">
          <span className="chk-status">
            <FourDots />
            <span>{zoomedTile ? `${zoomedTile.label} · 2.00×` : "canvas · 1.00×"}</span>
          </span>
          <span className="chk-action">
            {zoomedTile ? (
              <button type="button" className="chk-out" data-cue="self" onClick={zoomOut}>
                zoom out · esc
              </button>
            ) : (
              <span className="chk-hint">{coarse ? "tap a tile" : "click a tile"}</span>
            )}
          </span>
        </div>
      </div>

      <div className="p-body xp-note" id="xp-cap-chukki">
        <div
          className="cap-in"
          key={activeId ?? "rest"}
          style={{ "--cap-dir": dir } as React.CSSProperties}
        >
          <b>{cur ? `${cur.label} · ${cur.tag}` : rest}</b>
          {cur ? cur.note : body}
        </div>
        {[
          { k: "rest", b: rest, n: body },
          ...TILES.map((t) => ({ k: t.id, b: `${t.label} · ${t.tag}`, n: t.note })),
        ].map((x) => (
          <div className="xp-ghost" key={x.k} aria-hidden="true">
            <b>{x.b}</b>
            {x.n}
          </div>
        ))}
      </div>
    </>
  );
}
