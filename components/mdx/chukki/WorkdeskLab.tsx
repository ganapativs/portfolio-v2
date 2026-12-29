"use client";
import { useEffect, useRef, useState } from "react";
import { useFX } from "@/components/providers/FXProvider";

type ModeId = "wipe" | "drop" | "hide" | "cmd";

const MODES: readonly { id: ModeId; label: string; keyHint: string; note: string }[] = [
  {
    id: "wipe",
    label: "Wipe Compare",
    keyHint: "drag seam",
    note: "Two states of the same page sit at identical coordinates. Drag the divider (or press left and right) to inspect the diff, with snaps at 35%, 50%, and 65%.",
  },
  {
    id: "drop",
    label: "Context Drop",
    keyHint: "drag link",
    note: "Drag a source page onto AI Chat or #design-review to drop its Markdown link straight into the composer. On a keyboard, click a source then a target.",
  },
  {
    id: "hide",
    label: "Hide & Zone",
    keyHint: "⌃⌥H",
    note: "Click any window to frost its picture and redact its title. Flip Screen share on to watch the Private Zone tuck itself away automatically.",
  },
  {
    id: "cmd",
    label: "Command Bar",
    keyHint: "⌃⌥K",
    note: "Instant filtering with zero delay. Use arrow keys to browse, paste any domain like meetguns.com, press Enter to open or Option Enter to split, or type > for actions.",
  },
];

const SOURCES = [
  {
    id: "jelly",
    title: "Monterey Bay Aquarium",
    browser: "Edge",
    url: "https://www.montereybayaquarium.org/animals/animals-a-to-z/sea-nettle",
  },
  {
    id: "hampi",
    title: "Hampi Map",
    browser: "Chrome",
    url: "https://www.openstreetmap.org/#map=14/15.33497/76.46004",
  },
] as const;

const TARGETS = [
  { id: "chat", title: "AI Chat", app: "Chrome" },
  { id: "slack", title: "#design-review", app: "Slack · Canvas App" },
] as const;

type CmdKind = "window" | "tab" | "action" | "url";

type CmdItem = {
  id: string;
  kind: CmdKind;
  title: string;
  sub: string;
  badge: string;
  preview: string;
  url?: string;
};

const CMD_ITEMS: readonly CmdItem[] = [
  {
    id: "w1",
    kind: "window",
    title: "Hampi · Wikipedia",
    sub: "Safari · Private",
    badge: "WINDOW",
    preview:
      "Location, history, and Virupaksha Temple map. Private window stays isolated on its own session.",
    url: "en.wikipedia.org/wiki/Hampi",
  },
  {
    id: "w2",
    kind: "window",
    title: "OpenStreetMap · Hampi",
    sub: "Chrome · Main",
    badge: "WINDOW",
    preview:
      "Live map view centered on Tungabhadra river valley. Paired with Safari in a persistent split.",
    url: "openstreetmap.org/#map=14/15.33/76.46",
  },
  {
    id: "w3",
    kind: "window",
    title: "Ek Type · Anek",
    sub: "Firefox",
    badge: "WINDOW",
    preview: "Multi-script specimen sheet for Devanagari, Kannada, Tamil, and Latin weights.",
    url: "ektype.in/font/anek",
  },
  {
    id: "t1",
    kind: "tab",
    title: "Sarmaya · Hortus Malabaricus",
    sub: "Tab in Chrome",
    badge: "TAB",
    preview: "Jumps straight into this tab inside Chrome even if another tab is currently active.",
    url: "sarmaya.in/objects/hortus-malabaricus",
  },
  {
    id: "t2",
    kind: "tab",
    title: "Playdate · Catalog",
    sub: "Tab in Brave",
    badge: "TAB",
    preview: "Foregrounds Brave and activates the matching tab inside the existing canvas tile.",
    url: "play.date/games",
  },
  {
    id: "a1",
    kind: "action",
    title: "Split with Last",
    sub: "⌃⌥⇧D · pair last two windows",
    badge: "ACTION",
    preview:
      "Places the active window beside the most recently used eligible window in a 50/50 split.",
  },
  {
    id: "a2",
    kind: "action",
    title: "Copy Window Text (OCR)",
    sub: "⌃⌥⇧O · Apple Vision",
    badge: "ACTION",
    preview:
      "Runs Vision OCR directly on the live window picture and copies recognized text to the clipboard.",
  },
  {
    id: "a3",
    kind: "action",
    title: "Park Workspace",
    sub: "save pages and close windows",
    badge: "ACTION",
    preview:
      "Saves the active page from each window, closes them to free RAM, and reopens them on wake.",
  },
  {
    id: "a4",
    kind: "action",
    title: "Pull Window Here",
    sub: "bring a desktop app onto canvas",
    badge: "ACTION",
    preview:
      "Moves a single window from Slack, Figma, VS Code, or Terminal onto the canvas for a while.",
  },
];

type CmdScope = "all" | "window" | "tab" | "action";

function looksLikeUrl(input: string): string | null {
  const s = input.trim();
  if (!s || s.startsWith(">") || /\s/.test(s)) return null;
  if (/^https?:\/\/\S+$/i.test(s)) return s;
  if (/^[a-z0-9-]+(\.[a-z0-9-]+)+(\/.*)?$/i.test(s)) return `https://${s}`;
  return null;
}

/* ---- 1 · Wipe Compare (pixel-aligned before / after diff) ---------------- */

function DiffFace({ variant }: { variant: "before" | "after" }) {
  const isAfter = variant === "after";
  const rows = [
    {
      label: "Full-screen video",
      value: isAfter ? "0.4s live" : "3.0s blank wait",
      pct: isAfter ? 18 : 92,
    },
    {
      label: "Off-Space streams",
      value: isAfter ? "1 anchor · 1/60s" : "teardown + rebuild",
      pct: isAfter ? 22 : 84,
    },
    {
      label: "External 4K mode",
      value: isAfter ? "3840x2160 locked" : "6720x3780 scaled",
      pct: isAfter ? 52 : 96,
    },
  ];

  return (
    <div className={`chk-lab-diff ${isAfter ? "is-after" : "is-before"}`}>
      <div className="chk-lab-diff-hd">
        <span className="chk-lab-diff-title">Workdesk capture budget</span>
        <span className="chk-lab-diff-tag">{isAfter ? "measured" : "baseline"}</span>
      </div>
      <div className="chk-lab-diff-rows">
        {rows.map((row) => (
          <div className="chk-lab-diff-row" key={row.label}>
            <span className="chk-lab-diff-meta">
              <span className="chk-lab-diff-lbl">{row.label}</span>
              <span className="chk-lab-diff-val">{row.value}</span>
            </span>
            <span className="chk-lab-diff-track">
              <span className="chk-lab-diff-bar" style={{ width: `${row.pct}%` }} />
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function WipePanel({ fx }: { fx: ReturnType<typeof useFX> }) {
  const [pct, setPct] = useState(50);
  const stageRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef(false);
  const lastSnapRef = useRef<number | null>(50);

  const updateFromClientX = (clientX: number) => {
    const el = stageRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    let raw = ((clientX - r.left) / Math.max(1, r.width)) * 100;
    raw = Math.max(10, Math.min(90, raw));
    let snapped: number | null = null;
    for (const s of [35, 50, 65]) {
      if (Math.abs(raw - s) < 2.2) {
        raw = s;
        snapped = s;
        break;
      }
    }
    if (snapped !== null && snapped !== lastSnapRef.current) {
      fx?.tick();
    }
    lastSnapRef.current = snapped;
    setPct(Math.round(raw));
  };

  const onDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = true;
    updateFromClientX(e.clientX);
  };

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current) return;
    updateFromClientX(e.clientX);
  };

  const onUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current) return;
    dragRef.current = false;
    e.currentTarget.releasePointerCapture(e.pointerId);
  };

  const onKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      setPct((p) => Math.max(10, p - 5));
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      setPct((p) => Math.min(90, p + 5));
    }
  };

  return (
    <div className="chk-lab-wipe-wrap">
      <div
        ref={stageRef}
        className="chk-lab-wipe"
        role="slider"
        tabIndex={0}
        aria-label="Wipe Compare split divider"
        aria-valuemin={10}
        aria-valuemax={90}
        aria-valuenow={pct}
        aria-valuetext={`${pct} percent Chrome after, ${100 - pct} percent Safari before`}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onKeyDown={onKey}
      >
        <div className="chk-lab-pane chk-lab-pane-b" aria-hidden="true">
          <DiffFace variant="before" />
        </div>

        <div
          className="chk-lab-pane chk-lab-pane-a"
          style={{ clipPath: `inset(0 ${100 - pct}% 0 0)` }}
          aria-hidden="true"
        >
          <DiffFace variant="after" />
        </div>

        <span
          className="chk-lab-badge is-left"
          style={{ opacity: pct < 26 ? 0.25 : 1 }}
          aria-hidden="true"
        >
          Chrome · After
        </span>
        <span
          className="chk-lab-badge is-right"
          style={{ opacity: pct > 74 ? 0.25 : 1 }}
          aria-hidden="true"
        >
          Safari · Before
        </span>

        <span className="chk-lab-seam" style={{ left: `${pct}%` }} aria-hidden="true">
          <span className="chk-lab-seam-grip" />
        </span>
      </div>

      <div className="chk-lab-subbar">
        <span className="chk-lab-ratio">
          {pct} / {100 - pct}
        </span>
        <span className="chk-lab-snaps">
          {[35, 50, 65].map((s) => (
            <button
              key={s}
              type="button"
              className="chk-lab-mini"
              data-on={pct === s}
              data-cue="self"
              onClick={() => {
                fx?.tick();
                lastSnapRef.current = s;
                setPct(s);
              }}
            >
              {s}/{100 - s}
            </button>
          ))}
        </span>
      </div>
    </div>
  );
}

/* ---- 2 · Context Drop (real 1:1 pointer drag + click fallback) ----------- */

type DragState = {
  srcId: string;
  startX: number;
  startY: number;
  x: number;
  y: number;
  moved: boolean;
  overId: string | null;
};

function DropPanel({ fx }: { fx: ReturnType<typeof useFX> }) {
  const [picked, setPicked] = useState<string>(SOURCES[0].id);
  const [pasted, setPasted] = useState<Record<string, string[]>>({
    chat: [],
    slack: [],
  });
  const [flash, setFlash] = useState<string | null>(null);
  const [drag, setDrag] = useState<DragState | null>(null);
  const dragRef = useRef<DragState | null>(null);
  const targetRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
    if (!flash) return;
    const t = window.setTimeout(() => setFlash(null), 1200);
    return () => window.clearTimeout(t);
  }, [flash]);

  const src = SOURCES.find((s) => s.id === picked) ?? SOURCES[0];
  const draggingSrc = drag ? SOURCES.find((s) => s.id === drag.srcId) : null;

  const dropLink = (srcId: string, targetId: string) => {
    const item = SOURCES.find((s) => s.id === srcId);
    if (!item) return;
    const md = `[${item.title}](${item.url})`;
    fx?.pluck(540);
    setPasted((prev) => {
      const list = prev[targetId] ?? [];
      if (list.includes(md)) return prev;
      return { ...prev, [targetId]: [...list, md] };
    });
    setFlash(targetId);
  };

  const hitTestTarget = (clientX: number, clientY: number): string | null => {
    for (const t of TARGETS) {
      const el = targetRefs.current[t.id];
      if (!el) continue;
      const r = el.getBoundingClientRect();
      if (clientX >= r.left && clientX <= r.right && clientY >= r.top && clientY <= r.bottom) {
        return t.id;
      }
    }
    return null;
  };

  // Track active drags on window so fast moves and releases always hit-test
  // cleanly across Chrome, Safari, Firefox, and touch devices.
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const cur = dragRef.current;
      if (!cur) return;
      const dist = Math.hypot(e.clientX - cur.startX, e.clientY - cur.startY);
      const moved = cur.moved || dist >= 6;
      const overId = moved ? hitTestTarget(e.clientX, e.clientY) : null;
      const next: DragState = { ...cur, x: e.clientX, y: e.clientY, moved, overId };
      dragRef.current = next;
      setDrag(next);
    };

    const onUp = (e: PointerEvent) => {
      const cur = dragRef.current;
      if (!cur) return;
      dragRef.current = null;
      setDrag(null);
      if (cur.moved) {
        const hit = hitTestTarget(e.clientX, e.clientY);
        if (hit) dropLink(cur.srcId, hit);
      } else {
        fx?.tick();
      }
    };

    const onCancel = () => {
      if (!dragRef.current) return;
      dragRef.current = null;
      setDrag(null);
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onCancel);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onCancel);
    };
  });

  const onSrcDown = (e: React.PointerEvent<HTMLButtonElement>, srcId: string) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    e.preventDefault();
    setPicked(srcId);
    const next: DragState = {
      srcId,
      startX: e.clientX,
      startY: e.clientY,
      x: e.clientX,
      y: e.clientY,
      moved: false,
      overId: null,
    };
    dragRef.current = next;
    setDrag(next);
  };

  const reset = () => {
    fx?.tick();
    setPasted({ chat: [], slack: [] });
    setFlash(null);
  };

  return (
    <div className="chk-lab-drop">
      <div className="chk-lab-drop-col">
        <div className="chk-lab-col-lbl">1. Drag a window tile</div>
        {SOURCES.map((s) => (
          <button
            key={s.id}
            type="button"
            className="chk-lab-src"
            data-on={picked === s.id}
            data-dragging={drag?.moved && drag.srcId === s.id ? "true" : undefined}
            aria-pressed={picked === s.id}
            aria-label={`${s.title}, ${s.browser}. Drag to a target or press Enter to select.`}
            data-cue="self"
            onPointerDown={(e) => onSrcDown(e, s.id)}
            onClick={(e) => {
              // Pointer events handle mouse/touch; keep Enter/Space working.
              if (e.detail === 0) {
                fx?.tick();
                setPicked(s.id);
              }
            }}
          >
            <span className="chk-lab-src-main">
              <span className="chk-lab-src-t">{s.title}</span>
              <span className="chk-lab-src-b">{s.browser}</span>
            </span>
            <svg
              className="chk-lab-grip"
              width="10"
              height="14"
              viewBox="0 0 10 14"
              aria-hidden="true"
            >
              <circle cx="2.5" cy="3" r="1.1" />
              <circle cx="7.5" cy="3" r="1.1" />
              <circle cx="2.5" cy="7" r="1.1" />
              <circle cx="7.5" cy="7" r="1.1" />
              <circle cx="2.5" cy="11" r="1.1" />
              <circle cx="7.5" cy="11" r="1.1" />
            </svg>
          </button>
        ))}
      </div>

      <div className="chk-lab-drop-col">
        <div className="chk-lab-col-lbl">
          <span>2. Drop onto a target</span>
          <button type="button" className="chk-lab-mini" data-cue="self" onClick={reset}>
            clear
          </button>
        </div>
        {TARGETS.map((t) => {
          const items = pasted[t.id] ?? [];
          const isOver = Boolean(drag?.moved && drag.overId === t.id);
          const isFlash = flash === t.id;
          return (
            <button
              key={t.id}
              ref={(el) => {
                targetRefs.current[t.id] = el;
              }}
              type="button"
              className="chk-lab-dst"
              data-over={isOver ? "true" : undefined}
              data-flash={isFlash ? "true" : undefined}
              data-cue="self"
              onClick={() => dropLink(picked, t.id)}
            >
              <span className="chk-lab-dst-hd">
                <span className="chk-lab-src-t">
                  {t.title} <em className="chk-lab-src-b">· {t.app}</em>
                </span>
                {isFlash && <span className="chk-lab-pasted-tag">pasted</span>}
              </span>
              {isOver ? (
                <span className="chk-lab-dst-over">Release to paste [{draggingSrc?.title}]</span>
              ) : items.length === 0 ? (
                <span className="chk-lab-dst-empty">drop here or click to paste [{src.title}]</span>
              ) : (
                <span className="chk-lab-dst-list">
                  {items.map((line) => (
                    <code key={line}>{line}</code>
                  ))}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {drag?.moved && draggingSrc && (
        <div
          className="chk-lab-ghost"
          aria-hidden="true"
          style={{ transform: `translate3d(${drag.x + 12}px, ${drag.y - 18}px, 0)` }}
        >
          <span>{draggingSrc.title}</span>
          <span className="chk-lab-ghost-b">{draggingSrc.browser}</span>
        </div>
      )}
    </div>
  );
}

/* ---- 3 · Hide & Zone (rich miniatures + frosted glass + screen share) ---- */

function HideMiniContent({ id }: { id: string }) {
  if (id === "w1") {
    return (
      <svg className="chk-lab-mini-map" viewBox="0 0 120 64" aria-hidden="true">
        <path d="M0 16h120M0 36h120M0 52h120M22 0v64M54 0v64M88 0v64" />
        <path className="is-river" d="M-4 46C28 42 52 18 124 22" />
        <circle className="is-pin" cx="54" cy="31" r="3.5" />
      </svg>
    );
  }
  if (id === "w2") {
    return (
      <div className="chk-lab-mini-inbox" aria-hidden="true">
        <div>
          <span className="is-dot" /> <strong>Design review notes</strong>
        </div>
        <div>
          <span className="is-dot" /> <strong>Release checklist</strong>
        </div>
        <div className="is-read">Flight receipt · Bengaluru</div>
      </div>
    );
  }
  return (
    <div className="chk-lab-mini-term" aria-hidden="true">
      <div>$ scripts/build.sh</div>
      <div className="is-ok">compiled Chukki.app</div>
      <div>tests/quit-cycles.sh ok</div>
    </div>
  );
}

function HidePanel({ fx }: { fx: ReturnType<typeof useFX> }) {
  const [sharing, setSharing] = useState(false);
  const [hidden, setHidden] = useState<Record<string, boolean>>({ w2: false });

  const tiles = [
    { id: "w1", title: "OpenStreetMap", browser: "Chrome", zone: null },
    { id: "w2", title: "Personal Inbox", browser: "Safari · Private", zone: "Private Zone" },
    { id: "w3", title: "Build logs", browser: "Terminal · Canvas App", zone: null },
  ];

  const toggleShare = () => {
    const next = !sharing;
    setSharing(next);
    setHidden((prev) => ({ ...prev, w2: next }));
    fx?.pluck(next ? 340 : 480);
  };

  const toggleTile = (id: string) => {
    fx?.tick();
    setHidden((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="chk-lab-hide-wrap">
      <div className="chk-lab-share-bar">
        <span className="chk-lab-share-status">
          {sharing ? "Private Zone auto-hidden during call" : "Click a window to frost it"}
        </span>
        <button
          type="button"
          className="chk-lab-mini"
          data-on={sharing}
          aria-pressed={sharing}
          data-cue="self"
          onClick={toggleShare}
        >
          {sharing ? "Screen share: on" : "Screen share: off"}
        </button>
      </div>

      <div className="chk-lab-hide-grid">
        {tiles.map((t) => {
          const isHidden = Boolean(hidden[t.id]);
          return (
            <button
              key={t.id}
              type="button"
              className="chk-lab-tile"
              data-hidden={isHidden}
              data-zone={t.zone ? "true" : undefined}
              aria-pressed={isHidden}
              data-cue="self"
              onClick={() => toggleTile(t.id)}
            >
              <span className="chk-lab-tile-hd">
                <span>{isHidden ? "Hidden window" : t.title}</span>
                <span>{isHidden ? (t.zone ? t.zone : "locked") : t.browser}</span>
              </span>
              <span className="chk-lab-tile-body">
                <span className="chk-lab-tile-inner">
                  <HideMiniContent id={t.id} />
                </span>
                {isHidden && (
                  <span className="chk-lab-veil" aria-hidden="true">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <path
                        d="M2 2l12 12M6.7 6.8a1.9 1.9 0 0 0 2.5 2.5M4.5 4.8C3 5.8 1.9 7.2 1.5 8c.9 1.9 3.4 4.5 6.5 4.5 1.1 0 2.1-.3 3-.8M7.1 3.6c.3 0 .6-.1.9-.1 3.1 0 5.6 2.6 6.5 4.5-.3.6-.8 1.4-1.6 2.1"
                        stroke="currentColor"
                        strokeWidth="1.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    <span className="chk-lab-veil-lbl">Hidden</span>
                    <span className="chk-lab-veil-sub">click to show</span>
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ---- 4 · Command Bar (instant 0ms, arrows, URL paste, live preview) ------ */

function CommandPanel({ fx }: { fx: ReturnType<typeof useFX> }) {
  const [query, setQuery] = useState("");
  const [scope, setScope] = useState<CmdScope>("all");
  const [activeIdx, setActiveIdx] = useState(0);
  const [ran, setRan] = useState<string | null>(null);

  const actionMode = query.trimStart().startsWith(">");
  const term = (actionMode ? query.trimStart().slice(1) : query).trim().toLowerCase();
  const effectiveScope: CmdScope = actionMode ? "action" : scope;
  const parsedUrl = looksLikeUrl(query);

  const urlRow: CmdItem[] = parsedUrl
    ? [
        {
          id: "url-open",
          kind: "url",
          title: parsedUrl,
          sub: "Open link · ⌥↩ Open in Split",
          badge: "URL",
          preview:
            "Opens this URL in your active browser, or side by side with the current window.",
          url: parsedUrl,
        },
      ]
    : [];

  const filtered = [
    ...urlRow,
    ...CMD_ITEMS.filter((item) => {
      if (effectiveScope !== "all" && item.kind !== effectiveScope) return false;
      if (!term) return true;
      return item.title.toLowerCase().includes(term) || item.sub.toLowerCase().includes(term);
    }),
  ];

  const safeIdx = filtered.length > 0 ? Math.min(activeIdx, filtered.length - 1) : 0;
  const current = filtered[safeIdx] ?? null;

  const runItem = (item: CmdItem, split = false) => {
    fx?.tick();
    const verb = split ? "Opened in split" : item.kind === "action" ? "Ran" : "Opened";
    setRan(`${verb}: ${item.title}`);
  };

  return (
    <div className="chk-lab-cmd">
      <div className="chk-lab-cmd-top">
        <input
          type="text"
          className="chk-lab-cmd-in"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActiveIdx(0);
            setRan(null);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setActiveIdx((i) => (filtered.length ? (i + 1) % filtered.length : 0));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setActiveIdx((i) =>
                filtered.length ? (i - 1 + filtered.length) % filtered.length : 0,
              );
            } else if (e.key === "Enter" && current) {
              e.preventDefault();
              runItem(current, e.altKey);
            }
          }}
          placeholder="Search, paste a URL, or type > for actions"
          aria-label="Filter simulated Command Bar"
        />
        <div className="chk-lab-scopes" role="group" aria-label="Filter scope">
          {(["all", "window", "tab", "action"] as const).map((s) => (
            <button
              key={s}
              type="button"
              className="chk-lab-mini"
              data-on={effectiveScope === s}
              data-cue="self"
              onClick={() => {
                fx?.tick();
                setScope(s);
                setActiveIdx(0);
                setRan(null);
                if (s === "action" && !actionMode) setQuery("> ");
                if (s !== "action" && actionMode) setQuery("");
              }}
            >
              {s === "all" ? "All" : s === "window" ? "Windows" : s === "tab" ? "Tabs" : "Actions"}
            </button>
          ))}
        </div>
      </div>

      <div className="chk-lab-cmd-body">
        <div className="chk-lab-cmd-list">
          {filtered.length === 0 ? (
            <div className="chk-lab-cmd-empty">No matches for &quot;{query}&quot;.</div>
          ) : (
            filtered.map((item, i) => (
              <button
                key={item.id}
                type="button"
                className="chk-lab-cmd-row"
                data-active={i === safeIdx ? "true" : undefined}
                data-cue="self"
                onMouseEnter={() => setActiveIdx(i)}
                onClick={() => {
                  setActiveIdx(i);
                  runItem(item, false);
                }}
              >
                <span className="chk-lab-cmd-main">
                  <span className="chk-lab-cmd-t">{item.title}</span>
                  <span className="chk-lab-cmd-s">{item.sub}</span>
                </span>
                <span className="chk-lab-cmd-b">{item.badge}</span>
              </button>
            ))
          )}
        </div>

        <aside className="chk-lab-cmd-preview" aria-label="Selected item preview">
          {current ? (
            <>
              <div className="chk-lab-prev-k">{current.badge}</div>
              <div className="chk-lab-prev-t">{current.title}</div>
              {current.url && <div className="chk-lab-prev-u">{current.url}</div>}
              <p className="chk-lab-prev-p">{current.preview}</p>
              <div className="chk-lab-prev-acts">
                <button
                  type="button"
                  className="chk-lab-mini"
                  data-on="true"
                  data-cue="self"
                  onClick={() => runItem(current, false)}
                >
                  {current.kind === "action" ? "Run" : "Open"}
                </button>
                {current.kind !== "action" && (
                  <button
                    type="button"
                    className="chk-lab-mini"
                    data-cue="self"
                    onClick={() => runItem(current, true)}
                  >
                    Open in Split
                  </button>
                )}
              </div>
            </>
          ) : (
            <p className="chk-lab-prev-p">
              Try typing &quot;hampi&quot;, &quot;meetguns.com&quot;, or &quot;&gt; ocr&quot;.
            </p>
          )}
        </aside>
      </div>

      {ran && (
        <div className="chk-lab-cmd-ran" role="status">
          {ran}
        </div>
      )}
    </div>
  );
}

export function WorkdeskLab() {
  const [mode, setMode] = useState<ModeId>("wipe");
  const [dir, setDir] = useState(1);
  const fx = useFX();

  const pickMode = (id: ModeId) => {
    if (id === mode) return;
    const prevIdx = MODES.findIndex((m) => m.id === mode);
    const nextIdx = MODES.findIndex((m) => m.id === id);
    setDir(nextIdx > prevIdx ? 1 : -1);
    setMode(id);
    fx?.pluck(390 + nextIdx * 42);
  };

  const cur = MODES.find((m) => m.id === mode) ?? MODES[0];

  return (
    <div className="chk-lab" role="region" aria-label="Interactive Chukki workdesk preview">
      <div className="chk-lab-tabs" role="tablist" aria-label="Workdesk features">
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            role="tab"
            className="chk-lab-tab"
            aria-selected={mode === m.id}
            data-on={mode === m.id}
            data-cue="self"
            onClick={() => pickMode(m.id)}
          >
            <span>{m.label}</span>
            <span className="chk-lab-key">{m.keyHint}</span>
          </button>
        ))}
      </div>

      <div className="chk-lab-stage">
        {mode === "wipe" && <WipePanel fx={fx} />}
        {mode === "drop" && <DropPanel fx={fx} />}
        {mode === "hide" && <HidePanel fx={fx} />}
        {mode === "cmd" && <CommandPanel fx={fx} />}
      </div>

      <div className="chk-lab-note xp-note">
        <div className="cap-in" key={cur.id} style={{ "--cap-dir": dir } as React.CSSProperties}>
          {cur.note}
        </div>
        {MODES.map((m) => (
          <div className="xp-ghost" key={m.id} aria-hidden="true">
            {m.note}
          </div>
        ))}
      </div>
    </div>
  );
}
