"use client";
import { useState } from "react";
import { useFX } from "@/components/providers/FXProvider";

type StepId = "display" | "capture" | "handoff" | "exit";

const STEPS: readonly {
  id: StepId;
  num: string;
  title: string;
  api: string;
  note: string;
}[] = [
  {
    id: "display",
    num: "01",
    title: "Hidden display",
    api: "CGVirtualDisplay",
    note: "Chukki creates one shared virtual screen you cannot see and moves your open browser windows onto it. Each browser keeps drawing at full rate because it thinks the display is physical.",
  },
  {
    id: "capture",
    num: "02",
    title: "Live capture",
    api: "ScreenCaptureKit",
    note: "ScreenCaptureKit sends a live picture of each window to the canvas as a tile. While you pan or zoom, Chukki only moves existing layers and pauses off-screen tiles to stay near 120 fps.",
  },
  {
    id: "handoff",
    num: "03",
    title: "Pointer handoff",
    api: "Accessibility",
    note: "When you go into a tile, your real pointer moves to the same spot in whichever browser owns that window. Hover, clicks, scrolling and typing stay with the browser while Chukki draws its own cursor.",
  },
  {
    id: "exit",
    num: "04",
    title: "Clean exit",
    api: "Quit · lid safe",
    note: "When you quit, every window goes back where it came from in under a second. Chukki finishes removing its hidden display about 6 seconds later in the background, and removes it early before a laptop lid closes so WindowServer stays stable.",
  },
];

function StepIcon({ id }: { id: StepId }) {
  if (id === "display") {
    return (
      <svg className="chk-flow-ico" viewBox="0 0 36 24" aria-hidden="true">
        <rect x="4" y="3" width="28" height="18" strokeDasharray="3 2" />
        <path className="chk-flow-acc" d="M2 7V2h5M34 7V2h-5M2 17v5h5M34 17v5h-5" />
      </svg>
    );
  }
  if (id === "capture") {
    return (
      <svg className="chk-flow-ico" viewBox="0 0 36 24" aria-hidden="true">
        <rect className="chk-flow-wash" x="5" y="4" width="26" height="16" />
        <rect x="5" y="4" width="26" height="16" />
        <path d="M9 9h18M9 14h12" />
        <path className="chk-flow-acc" d="M2 8V2h6M34 8V2h-6M2 16v6h6M34 16v6h-6" />
      </svg>
    );
  }
  if (id === "handoff") {
    return (
      <svg className="chk-flow-ico" viewBox="0 0 36 24" aria-hidden="true">
        <rect x="3" y="4" width="18" height="13" strokeDasharray="2.5 2" />
        <rect x="15" y="7" width="18" height="13" />
        <path d="M20 13.5h8M24 9.5v8" />
        <circle className="chk-flow-dot" cx="24" cy="13.5" r="2" />
      </svg>
    );
  }
  return (
    <svg className="chk-flow-ico" viewBox="0 0 36 24" aria-hidden="true">
      <rect x="5" y="5" width="16" height="14" />
      <path className="chk-flow-acc" d="M23 12h9M28 8l4 4-4 4" />
      <circle className="chk-flow-dot" cx="9" cy="12" r="1.5" />
    </svg>
  );
}

export function HowChukkiWorks() {
  const [active, setActive] = useState(0);
  const [dir, setDir] = useState(1);
  const fx = useFX();

  const pick = (i: number) => {
    if (i === active) return;
    setDir(i > active ? 1 : -1);
    setActive(i);
    fx?.pluck(390 + i * 48);
  };

  const cur = STEPS[active];

  return (
    <div className="chk-flow" role="region" aria-label="How Chukki works, four steps">
      <div className="chk-flow-row">
        {STEPS.map((s, i) => (
          <div className="chk-flow-cell" key={s.id}>
            <button
              type="button"
              className="chk-flow-step"
              data-on={active === i}
              aria-pressed={active === i}
              aria-describedby="chk-flow-note"
              data-cue="self"
              onClick={() => pick(i)}
            >
              <span className="chk-flow-face" aria-hidden="true">
                <span className="chk-flow-num">{s.num}</span>
                <StepIcon id={s.id} />
                <span className="chk-flow-title">{s.title}</span>
                <span className="chk-flow-api">{s.api}</span>
              </span>
            </button>
            {i < STEPS.length - 1 && (
              <svg
                className="chk-flow-arr"
                width="16"
                height="12"
                viewBox="0 0 16 12"
                aria-hidden="true"
              >
                <path
                  d="M1 6h12M9.5 2.5L13.5 6l-4 3.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            )}
          </div>
        ))}
      </div>
      <div className="chk-flow-note xp-note" id="chk-flow-note">
        <div className="cap-in" key={cur.id} style={{ "--cap-dir": dir } as React.CSSProperties}>
          <b>
            {cur.num} · {cur.title} · {cur.api}
          </b>
          {cur.note}
        </div>
        {STEPS.map((s) => (
          <div className="xp-ghost" key={s.id} aria-hidden="true">
            <b>
              {s.num} · {s.title} · {s.api}
            </b>
            {s.note}
          </div>
        ))}
      </div>
    </div>
  );
}
