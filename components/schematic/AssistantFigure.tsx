"use client";
import { useEffect, useRef, useState } from "react";
import { useCoarsePointer } from "./useCoarsePointer";

/**
 * Fig. 1 — the assistant, as a filing cabinet with a printer on top.
 *
 * The left drawers are what it reads and the right drawers are what it writes.
 * Pick a job and the figure does it: the question slides under the printer, the
 * drawers that job needs come open, and the answer feeds out in the shape that
 * job returns. Every drawer is opened by at least one job, and no job opens a
 * drawer the shipped assistant does not have.
 *
 * It replaced an exploded stack of five layers. That one named the parts, and a
 * reader could finish it without learning what the thing does.
 */

type Drawer = "data" | "web" | "yours" | "files" | "lists" | "alerts";

/* ---- the drawing --------------------------------------------------------- */

/**
 * World units are x along the left front face, y along the right one, z up. The
 * projection is flatter than a true isometric, so the drawer labels, which lie
 * on the faces, stay readable at the 300px a phone gives this figure.
 */
const KX = 0.92;
const KY = 0.387;
const VW = 344;
const VH = 312;
const CX = VW / 2;
const OY = 191;

type Pt = readonly [number, number];
const P = (x: number, y: number, z = 0): Pt => [CX + (x - y) * KX, OY + (x + y) * KY - z];
const pts = (list: Pt[]) => list.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
/** Many strokes, one path. */
const strokes = (...lines: Pt[][]) => lines.map((l) => `M${pts(l)}`).join("");

const W = 150;
const BASE = 12;
const ROW = 32;
/** How far a drawer opens. `.cab-body` in home.css opens to the same number. */
const OPEN = 30;
const TOP = BASE + ROW * 3 + 3;
const DESK = TOP + 14;
const HEAD = DESK + 20;

function Box({ a, b }: { a: [number, number, number]; b: [number, number, number] }) {
  const [x0, y0, z0] = a;
  const [x1, y1, z1] = b;
  return (
    <>
      <polygon
        className="lf"
        points={pts([P(x0, y1, z0), P(x1, y1, z0), P(x1, y1, z1), P(x0, y1, z1)])}
      />
      <polygon
        className="rf"
        points={pts([P(x1, y1, z0), P(x1, y0, z0), P(x1, y0, z1), P(x1, y1, z1)])}
      />
      <polygon
        className="tf"
        points={pts([P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1)])}
      />
    </>
  );
}

/** Type lying on a face: along the left one it runs down, along the right, up. */
const onFace = ([x, y]: Pt, right: boolean) =>
  `matrix(${KX} ${right ? -KY : KY} 0 1 ${x.toFixed(1)} ${y.toFixed(1)})`;

/**
 * Bottom row first: an open drawer hangs in front of the one below it. `rest` is
 * how far each stands open before anyone touches the figure, and no drawer is
 * more than 10 ahead of the one under it, or it covers that one's label.
 */
const DRAWERS: { id: Drawer; label: string; right: boolean; row: number; rest: number }[] = [
  { id: "yours", label: "your files", right: false, row: 0, rest: 3 },
  { id: "alerts", label: "alerts", right: true, row: 0, rest: 0 },
  { id: "web", label: "the web", right: false, row: 1, rest: 8 },
  { id: "lists", label: "saved lists", right: true, row: 1, rest: 5 },
  { id: "data", label: "Tracxn data", right: false, row: 2, rest: 16 },
  { id: "files", label: "new files", right: true, row: 2, rest: 12 },
];

function DrawerShape({ d, open }: { d: (typeof DRAWERS)[number]; open: boolean }) {
  // `u` runs along the face from its left end, `t` out of it. The end that
  // shows its side is the one at the cabinet's front corner.
  const Q = (u: number, t: number, z: number) => (d.right ? P(W + t, W - u, z) : P(u, W + t, z));
  const [a, b] = [7, W - 7];
  const near = d.right ? a : b;
  const z0 = BASE + d.row * ROW + 1.5;
  const z1 = z0 + ROW - 3;
  const lip = 3;
  const inner = d.right ? a + 4 : b - 4;
  const end = d.right ? b : a;
  const out = OPEN + lip + 1;
  const side = d.right ? "lf" : "rf";
  const clip = `cab-${d.id}`;
  return (
    <g
      className="cab-drawer"
      data-open={open}
      data-writes={d.right}
      style={{ "--rest": d.rest, "--ux": d.right ? KX : -KX, "--uy": KY } as React.CSSProperties}
    >
      {/* The whole drawer is drawn and slides as one piece. This is the volume in
          front of its opening, so whatever is still inside the cabinet is cut. */}
      <clipPath id={clip}>
        <polygon
          points={pts([
            Q(end, 0, z1 + 1),
            Q(near, 0, z1 + 1),
            Q(near, 0, z0 - 1),
            Q(near, out, z0 - 1),
            Q(end, out, z0 - 1),
            Q(end, out, z1 + 1),
          ])}
        />
      </clipPath>
      {/* The recess, and the hover target. It does not move, so a drawer cannot
          slide out from under the pointer that opened it. */}
      <polygon
        className="cab-hole"
        points={pts([Q(a, 0, z0), Q(b, 0, z0), Q(b, 0, z1), Q(a, 0, z1)])}
      />
      <g clipPath={`url(#${clip})`} className="cab-clip">
        <g className="cab-body">
          <polygon
            className="cab-floor"
            points={pts([
              Q(a + 4, -OPEN, z0),
              Q(b - 4, -OPEN, z0),
              Q(b - 4, 0, z0),
              Q(a + 4, 0, z0),
            ])}
          />
          {[0, 1, 2, 3, 4].map((i) => {
            const t = i * 5.6 - 28;
            const tab = a + 12 + ((i * 37) % 4) * 25;
            const z = z1 - 7;
            return (
              <polygon
                key={i}
                className="cab-card"
                points={pts([
                  Q(a + 6, t, z0),
                  Q(b - 6, t, z0),
                  Q(b - 6, t, z),
                  Q(tab + 24, t, z),
                  Q(tab + 22, t, z + 3.5),
                  Q(tab + 2, t, z + 3.5),
                  Q(tab, t, z),
                  Q(a + 6, t, z),
                ])}
              />
            );
          })}
          <polygon
            className={side}
            points={pts([
              Q(inner, -OPEN, z0),
              Q(inner, 0, z0),
              Q(inner, 0, z1 - 7),
              Q(inner, -OPEN, z1 - 7),
            ])}
          />
          <polygon
            className="tf"
            points={pts([Q(a, 0, z1), Q(b, 0, z1), Q(b, lip, z1), Q(a, lip, z1)])}
          />
          <polygon
            className={side}
            points={pts([Q(near, 0, z0), Q(near, lip, z0), Q(near, lip, z1), Q(near, 0, z1)])}
          />
          <polygon
            className={d.right ? "rf" : "lf"}
            points={pts([Q(a, lip, z0), Q(b, lip, z0), Q(b, lip, z1), Q(a, lip, z1)])}
          />
          <path
            className="cab-pull"
            d={`${strokes([Q(b - 28, lip, z0 + 12), Q(b - 11, lip, z0 + 12), Q(b - 11, lip, z0 + 16), Q(b - 28, lip, z0 + 16)])}Z`}
          />
          <text className="cab-label" transform={onFace(Q(a + 9, lip, z0 + 10), d.right)}>
            {d.label}
          </text>
        </g>
      </g>
    </g>
  );
}

/** The sheet stands in the printer's slot: `u` across it, `v` up it. */
const SW = 86;
const SH = 82;
const S = (u: number, v: number) => P(32 + u, 70, HEAD + v);
const across = (v: number, from = 8, to = SW - 8) => [S(from, v), S(to, v)];
const bar = (u: number, v: number, w: number, h = 4.5) =>
  `${strokes([S(u, v), S(u + w, v), S(u + w, v + h), S(u, v + h)])}Z`;

/**
 * The answer a job prints. `fill` is the part the job added, `ink` is what the
 * reader can follow, `line` is the rest of it.
 */
type Sheet = { line: string; ink?: string; fill: string };

const JOBS: { name: string; ask: string; note: string; open: Drawer[]; sheet: Sheet }[] = [
  {
    name: "build a list",
    ask: "“Put the Series A fintechs in the UK on a list.”",
    note: "It searches Tracxn’s own records and answers with a ranked table and a link on every company. It asks before it saves the list.",
    open: ["data", "lists"],
    sheet: {
      // A ranked table: a link, a value and a bar on each row.
      line: strokes(...[58, 48, 38, 28, 18].map((v) => across(v, 36, 50))),
      ink: strokes(...[58, 48, 38, 28, 18].map((v) => across(v, 8, 28))),
      fill: [22, 17, 13, 8, 5].map((w, i) => bar(56, 56 - i * 10, w)).join(""),
    },
  },
  {
    name: "check the news",
    ask: "“What is new with this company?”",
    note: "Web search is a switch in the chat. With it on, recent news and company sites go into the same answer as the funding history, with the sources named.",
    open: ["data", "web"],
    sheet: {
      // Prose, with a source mark at the end of each paragraph and a source list.
      line: strokes(across(58), across(51), across(44, 8, 50), across(33), across(26, 8, 38)),
      ink: strokes(across(12, 16, 38), across(12, 52, 74)),
      fill: [bar(54, 42, 5), bar(42, 24, 5), bar(8, 10, 5), bar(44, 10, 5)].join(""),
    },
  },
  {
    name: "fill a sheet",
    ask: "“Add the latest round to every row in this sheet.”",
    note: "It reads the sheet you attach, looks up each company and gives you back a filled copy. It can also make Word, PDF, PowerPoint, CSV and JSON files.",
    open: ["yours", "data", "files"],
    sheet: {
      // The sheet that came in, with its empty cells filled.
      line: strokes(
        ...[62, 52, 42, 32, 22, 12].map((v) => across(v)),
        ...[8, 31, 54, 78].map((u) => [S(u, 12), S(u, 62)]),
      ),
      fill: [
        [57, 55],
        [57, 45],
        [34, 35],
        [57, 25],
        [34, 15],
        [57, 15],
      ]
        .map(([u, v]) => bar(u, v, 17, 4))
        .join(""),
    },
  },
  {
    name: "watch a market",
    ask: "“Tell me when a new company fits this search.”",
    note: "It saves the search and sets the alert without leaving the chat. You confirm first, the same as for any change it makes.",
    open: ["data", "alerts"],
    sheet: {
      // A market over time, and the arrival that set the alert off.
      line: strokes([S(8, 62), S(8, 14), S(78, 14)]),
      ink: strokes([S(13, 22), S(23, 27), S(34, 24), S(48, 36), S(62, 50)]),
      fill: bar(59, 47.5, 6, 6),
    },
  },
];

export function AssistantFigure({ fig, body }: { fig: string; body: string }) {
  // Pointing or tabbing previews a job; a click holds it, and a second click
  // lets go. Touch has no hover, so there the click is the whole interaction.
  const [over, setOver] = useState(-1);
  const [held, setHeld] = useState(-1);
  const coarse = useCoarsePointer();
  const leaveTid = useRef(0);
  useEffect(() => () => window.clearTimeout(leaveTid.current), []);

  const enter = (i: number) => {
    window.clearTimeout(leaveTid.current);
    setOver(i);
  };
  // A beat of grace, so crossing the gap between two buttons does not shut every
  // drawer on the way.
  // Only the job being left: pressing one button blurs the last one pressed.
  const leave = (i: number) => {
    window.clearTimeout(leaveTid.current);
    leaveTid.current = window.setTimeout(() => setOver((o) => (o === i ? -1 : o)), 80);
  };

  const on = over < 0 ? held : over;
  const job = JOBS[on];
  const rest = coarse ? "four jobs · tap one" : "four jobs · point at one";

  return (
    <>
      <span className="p-fig p-fig-lead">{fig}</span>
      <div className="cab" data-on={on >= 0}>
        <svg
          viewBox={`0 0 ${VW} ${VH}`}
          role="img"
          aria-label="A filing cabinet with a printer on top. Its left drawers, marked reads, are Tracxn data, the web and your files. Its right drawers, marked writes, are new files, saved lists and alerts."
        >
          <Box a={[6, 6, 0]} b={[W - 6, W - 6, 6]} />
          <Box a={[0, 0, 6]} b={[W, W, TOP]} />
          {DRAWERS.map((d) => (
            <DrawerShape key={d.id} d={d} open={!!job?.open.includes(d.id)} />
          ))}
          <Box a={[-4, -4, TOP]} b={[W + 4, W + 4, DESK]} />
          <text className="cab-word" transform={onFace(P(6, W + 4, TOP + 4), false)}>
            reads
          </text>
          <text className="cab-word" transform={onFace(P(W + 4, W - 6, TOP + 4), true)}>
            writes
          </text>

          {/* The question. Drawn before the printer, so it slides in under it. */}
          <g className="cab-slip" style={{ "--ux": KX, "--uy": -KY } as React.CSSProperties}>
            <polygon
              className="tf"
              points={pts([
                P(34, 110, DESK),
                P(108, 110, DESK),
                P(108, 138, DESK),
                P(34, 138, DESK),
              ])}
            />
            <path
              className="cab-line"
              d={strokes(
                [P(42, 121, DESK), P(94, 121, DESK)],
                [P(42, 129, DESK), P(76, 129, DESK)],
              )}
            />
          </g>

          <Box a={[20, 44, DESK]} b={[130, 98, HEAD]} />
          <polygon
            className="cab-slot"
            points={pts([P(28, 66, HEAD), P(122, 66, HEAD), P(122, 74, HEAD), P(28, 74, HEAD)])}
          />
          {/* Three models, one chosen: the router, as a row of keys. */}
          {[0, 1, 2].map((i) => (
            <polygon
              key={i}
              className="cab-key"
              data-lit={i === 1}
              points={pts([
                P(90 + i * 11, 98, DESK + 7),
                P(97 + i * 11, 98, DESK + 7),
                P(97 + i * 11, 98, DESK + 13),
                P(90 + i * 11, 98, DESK + 13),
              ])}
            />
          ))}
          <path className="cab-line" d={strokes([P(28, 98, DESK + 10), P(78, 98, DESK + 10)])} />

          <clipPath id="cab-feed">
            <polygon points={pts([S(-2, 0), S(SW + 2, 0), S(SW + 2, SH + 4), S(-2, SH + 4)])} />
          </clipPath>
          <g clipPath="url(#cab-feed)">
            {JOBS.map(({ name, sheet }, i) => (
              <g key={name} className="cab-sheet" data-up={i === Math.max(on, 0)}>
                <polygon points={pts([S(0, -4), S(SW, -4), S(SW, SH), S(0, SH)])} />
                <path className="cab-head" d={strokes(across(SH - 10, 8, 50))} />
                <path className="cab-line" d={sheet.line} />
                {sheet.ink && <path className="cab-ink" d={sheet.ink} />}
                <path className="cab-fill" d={sheet.fill} />
              </g>
            ))}
          </g>
        </svg>

        <div className="cab-jobs">
          {JOBS.map((j, i) => (
            <button
              key={j.name}
              type="button"
              data-on={on === i}
              data-analytics={`cta:assistant.${j.name}`}
              aria-pressed={held === i}
              aria-describedby="xp-cap-assistant"
              onPointerEnter={() => enter(i)}
              onPointerLeave={() => leave(i)}
              // A press focuses the button too, and that must not outlive the
              // press: only focus the browser would draw a ring for previews.
              onFocus={(e) => e.currentTarget.matches(":focus-visible") && enter(i)}
              onBlur={() => leave(i)}
              onClick={() => setHeld(held === i ? -1 : i)}
            >
              {j.name}
            </button>
          ))}
        </div>
      </div>

      {/* One note slot, and it does not resize. Every string it can hold is
          rendered into the same grid cell, all but the live one hidden, so the
          row is as tall as the tallest of them at any width. It is not a live
          region: the buttons point at it with aria-describedby, so it is read
          once, on focus. */}
      <div className="p-body xp-note" id="xp-cap-assistant">
        <div className="cap-in" key={on}>
          <b>{job ? job.ask : rest}</b>
          {job ? job.note : body}
        </div>
        {[{ ask: rest, note: body }, ...JOBS].map((x) => (
          <div className="xp-ghost" key={x.ask} aria-hidden="true">
            <b>{x.ask}</b>
            {x.note}
          </div>
        ))}
      </div>
    </>
  );
}
