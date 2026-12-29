"use client";
import { useRef, useState } from "react";
import { useFX } from "@/components/providers/FXProvider";

type ModeId = "wipe" | "hide" | "drop" | "cmd";

const MODES: readonly { id: ModeId; label: string; keyHint: string; note: string }[] = [
  {
    id: "wipe",
    label: "Wipe Compare",
    keyHint: "drag seam",
    note: "Drag the divider to compare two live split windows in place. Snaps sit at 35%, 50%, and 65% so matching layouts takes one flick.",
  },
  {
    id: "hide",
    label: "Hide",
    keyHint: "⌃⌥H",
    note: "Click any window to put frosted glass over its picture and title. Clicks and keys stay blocked until you reveal it, even after a restart.",
  },
  {
    id: "drop",
    label: "Context Drop",
    keyHint: "⌥ drag",
    note: "In Chukki, hold Option and drag a window strip onto another tile to paste a Markdown link there. Pick a source and a target below to try it.",
  },
  {
    id: "cmd",
    label: "Command Bar",
    keyHint: "⌃⌥K",
    note: "Filtering runs with zero transition delay. Type '>' to show actions only, or switch between All, Windows, and Tabs.",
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

type CmdItem = {
  id: string;
  kind: "window" | "tab" | "action";
  title: string;
  sub: string;
  badge: string;
};

const CMD_ITEMS: readonly CmdItem[] = [
  {
    id: "w1",
    kind: "window",
    title: "Hampi · Wikipedia",
    sub: "Safari · Private",
    badge: "WINDOW",
  },
  {
    id: "w2",
    kind: "window",
    title: "OpenStreetMap · Hampi",
    sub: "Chrome · Main",
    badge: "WINDOW",
  },
  { id: "w3", kind: "window", title: "Ek Type · Anek", sub: "Firefox", badge: "WINDOW" },
  {
    id: "t1",
    kind: "tab",
    title: "Sarmaya · Hortus Malabaricus",
    sub: "Tab in Chrome",
    badge: "TAB",
  },
  { id: "t2", kind: "tab", title: "Playdate · Catalog", sub: "Tab in Brave", badge: "TAB" },
  {
    id: "a1",
    kind: "action",
    title: "Split with Last",
    sub: "⌃⌥⇧D · pair last two windows",
    badge: "ACTION",
  },
  {
    id: "a2",
    kind: "action",
    title: "Copy Window Text (OCR)",
    sub: "⌃⌥⇧O · Apple Vision",
    badge: "ACTION",
  },
  {
    id: "a3",
    kind: "action",
    title: "Park Workspace",
    sub: "save pages and close windows",
    badge: "ACTION",
  },
  {
    id: "a4",
    kind: "action",
    title: "Pull Window Here",
    sub: "bring a desktop app onto canvas",
    badge: "ACTION",
  },
];

type CmdScope = "all" | "window" | "tab" | "action";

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
    raw = Math.max(12, Math.min(88, raw));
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
      setPct((p) => Math.max(12, p - 5));
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      setPct((p) => Math.min(88, p + 5));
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
        aria-valuemin={12}
        aria-valuemax={88}
        aria-valuenow={pct}
        aria-valuetext={`${pct} percent left, ${100 - pct} percent right`}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onKeyDown={onKey}
      >
        {/* Base right pane: Safari · Live */}
        <div className="chk-lab-pane chk-lab-pane-b" aria-hidden="true">
          <div className="chk-lab-pbar is-right">
            <span>Safari · Live</span>
          </div>
          <div className="chk-lab-mock is-right">
            <div className="chk-lab-mock-h">Release Notes</div>
            <div className="chk-lab-mock-sub">120 fps canvas · 7 browsers</div>
            <div className="chk-lab-mock-row">
              <span className="chk-lab-pill">Command Bar</span>
              <span className="chk-lab-pill">Splits</span>
            </div>
            <div className="chk-lab-mock-lines">
              <span style={{ width: "86%" }} />
              <span style={{ width: "74%" }} />
              <span style={{ width: "62%" }} />
            </div>
          </div>
        </div>

        {/* Clipped left pane: Chrome · Staging */}
        <div
          className="chk-lab-pane chk-lab-pane-a"
          style={{ clipPath: `inset(0 ${100 - pct}% 0 0)` }}
          aria-hidden="true"
        >
          <div className="chk-lab-pbar">
            <span>Chrome · Staging</span>
          </div>
          <div className="chk-lab-mock">
            <div className="chk-lab-mock-h">Release Notes</div>
            <div className="chk-lab-mock-sub">0.4s full-screen · Canvas Apps</div>
            <div className="chk-lab-mock-row">
              <span className="chk-lab-pill is-acc">Capture + OCR</span>
              <span className="chk-lab-pill is-acc">Cutouts</span>
            </div>
            <div className="chk-lab-mock-lines">
              <span style={{ width: "92%" }} />
              <span style={{ width: "68%" }} />
              <span style={{ width: "79%" }} />
            </div>
          </div>
        </div>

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

function HidePanel({ fx }: { fx: ReturnType<typeof useFX> }) {
  const [hidden, setHidden] = useState<Record<string, boolean>>({ w2: true });
  const tiles = [
    { id: "w1", title: "OpenStreetMap", browser: "Chrome", detail: "15.3349 N · 76.4600 E" },
    {
      id: "w2",
      title: "Inbox · 4 unread",
      browser: "Safari · Private",
      detail: "private notes and drafts",
    },
    {
      id: "w3",
      title: "Build logs",
      browser: "Terminal · Canvas App",
      detail: "scripts/build.sh · ok",
    },
  ];

  const toggle = (id: string) => {
    fx?.tick();
    setHidden((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="chk-lab-hide-grid">
      {tiles.map((t) => {
        const isHidden = Boolean(hidden[t.id]);
        return (
          <button
            key={t.id}
            type="button"
            className="chk-lab-tile"
            data-hidden={isHidden}
            aria-pressed={isHidden}
            data-cue="self"
            onClick={() => toggle(t.id)}
          >
            <span className="chk-lab-tile-hd">
              <span>{isHidden ? "Hidden window" : t.title}</span>
              <span>{isHidden ? "locked" : t.browser}</span>
            </span>
            <span className="chk-lab-tile-body">
              {isHidden ? (
                <span className="chk-lab-veil">
                  <span className="chk-lab-veil-lbl">Hidden</span>
                  <span className="chk-lab-veil-sub">click to show</span>
                </span>
              ) : (
                <span className="chk-lab-tile-txt">{t.detail}</span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}

function DropPanel({ fx }: { fx: ReturnType<typeof useFX> }) {
  const [picked, setPicked] = useState<string>(SOURCES[0].id);
  const [pasted, setPasted] = useState<Record<string, string[]>>({
    chat: [],
    slack: [],
  });

  const src = SOURCES.find((s) => s.id === picked) ?? SOURCES[0];

  const sendTo = (targetId: string) => {
    const md = `[${src.title}](${src.url})`;
    fx?.pluck(520);
    setPasted((prev) => {
      const list = prev[targetId] ?? [];
      if (list.includes(md)) return prev;
      return { ...prev, [targetId]: [...list, md] };
    });
  };

  const reset = () => {
    fx?.tick();
    setPasted({ chat: [], slack: [] });
  };

  return (
    <div className="chk-lab-drop">
      <div className="chk-lab-drop-col">
        <div className="chk-lab-col-lbl">1. Pick a source window</div>
        {SOURCES.map((s) => (
          <button
            key={s.id}
            type="button"
            className="chk-lab-src"
            data-on={picked === s.id}
            aria-pressed={picked === s.id}
            data-cue="self"
            onClick={() => {
              fx?.tick();
              setPicked(s.id);
            }}
          >
            <span className="chk-lab-src-t">{s.title}</span>
            <span className="chk-lab-src-b">{s.browser}</span>
          </button>
        ))}
      </div>

      <div className="chk-lab-drop-col">
        <div className="chk-lab-col-lbl">
          <span>2. Drop onto target</span>
          <button type="button" className="chk-lab-mini" data-cue="self" onClick={reset}>
            clear
          </button>
        </div>
        {TARGETS.map((t) => {
          const items = pasted[t.id] ?? [];
          return (
            <button
              key={t.id}
              type="button"
              className="chk-lab-dst"
              data-cue="self"
              onClick={() => sendTo(t.id)}
            >
              <span className="chk-lab-src-t">
                {t.title} <em className="chk-lab-src-b">· {t.app}</em>
              </span>
              {items.length === 0 ? (
                <span className="chk-lab-dst-empty">click to paste [{src.title}]</span>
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
    </div>
  );
}

function CommandPanel({ fx }: { fx: ReturnType<typeof useFX> }) {
  const [query, setQuery] = useState("");
  const [scope, setScope] = useState<CmdScope>("all");
  const [ran, setRan] = useState<string | null>(null);

  const actionMode = query.trimStart().startsWith(">");
  const term = (actionMode ? query.trimStart().slice(1) : query).trim().toLowerCase();
  const effectiveScope: CmdScope = actionMode ? "action" : scope;

  const filtered = CMD_ITEMS.filter((item) => {
    if (effectiveScope !== "all" && item.kind !== effectiveScope) return false;
    if (!term) return true;
    return item.title.toLowerCase().includes(term) || item.sub.toLowerCase().includes(term);
  });

  const runItem = (item: CmdItem) => {
    fx?.tick();
    setRan(`${item.badge}: ${item.title}`);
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
            setRan(null);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && filtered[0]) {
              e.preventDefault();
              runItem(filtered[0]);
            }
          }}
          placeholder="Search windows, tabs, or type > for actions"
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
                if (s === "action" && !actionMode) setQuery("> ");
                if (s !== "action" && actionMode) setQuery("");
              }}
            >
              {s === "all"
                ? "All"
                : s === "window"
                  ? "Windows"
                  : s === "tab"
                    ? "Tabs"
                    : "> Actions"}
            </button>
          ))}
        </div>
      </div>

      <div className="chk-lab-cmd-list">
        {filtered.length === 0 ? (
          <div className="chk-lab-cmd-empty">No matches for &quot;{query}&quot;.</div>
        ) : (
          filtered.map((item) => (
            <button
              key={item.id}
              type="button"
              className="chk-lab-cmd-row"
              data-cue="self"
              onClick={() => runItem(item)}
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

      {ran && (
        <div className="chk-lab-cmd-ran" role="status">
          Triggered {ran}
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
        {mode === "hide" && <HidePanel fx={fx} />}
        {mode === "drop" && <DropPanel fx={fx} />}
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
