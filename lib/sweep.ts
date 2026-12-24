import type { ShaderController, SweepHandle, SweepOptions } from "glimm";

/**
 * The band's settings. Ink only: a paper flip is the iris in lib/vt.ts, since
 * a band from the left is what made the theme switch flicker. `swellAmount`
 * stays 0 or the shader draws a white ridge.
 */
const SWEEP: SweepOptions = {
  sweepMs: 760,
  outroMs: 60,
  midpoint: 0.48,
  easing: "linear",
  bandTight: 13,
  waveAmount: 1,
  rippleAmount: 1,
  waveSpeed: 0.8,
  brightness: 0.9,
  peakAlpha: 0.85,
  swellAmount: 0,
};

/**
 * Fetched on the first ink pick, so a reader who never touches the palette
 * pays for neither. Not memoised: `import()` caches a success and retries a
 * failure, and a kept rejection would lose the band until a reload.
 *
 * `playSweep` and not `GlimmProvider`: since 0.3.1 the provider's `sweep()`
 * runs inside `document.startViewTransition` and applies the change at once,
 * trusting the old page snapshot to hide it until the band has passed. This
 * site hides that snapshot (`::view-transition-old(root)` in base.css), so the
 * ink snapped on the press and the band crossed a sheet already repainted.
 * `playSweep` only drives the controller, and the swap stays at the midpoint.
 */
const loadGlimm = () => Promise.all([import("glimm"), import("./sweep-shader")]);

/** The band's canvas and its shader, built once, on the first sweep. */
let controller: ShaderController | null = null;

function ensureController(create: (typeof import("./sweep-shader"))["createWavyShader"]) {
  if (controller) return controller;
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  // z-index 60: over the sheet, under the header's 70 (see `.hd`).
  canvas.style.cssText =
    "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:60";
  document.body.append(canvas);
  controller = create({ canvas });
  if (!controller) canvas.remove();
  return controller;
}

/** The sweep still crossing the sheet, if there is one. */
let inFlight: { handle: SweepHandle; once: () => void } | null = null;

/** Which press is the current one, so a stale fetch cannot start a second band. */
let seq = 0;

/**
 * Run a palette change inside a glimm sweep, with a guarantee that it runs.
 *
 * glimm applies the change at the band's midpoint, which is driven by
 * requestAnimationFrame. A browser freezes rAF in a hidden tab, so a reader who
 * flips the paper and immediately switches tabs comes back to the old theme:
 * the band was suspended somewhere before its midpoint and the swap never
 * happened. The same is true of anything else that can stall the loop, and of a
 * context that fails to build at all.
 *
 * So the change is fired by whichever comes first, the midpoint or a timer, and
 * `apply` is made idempotent so it cannot happen twice. The timer is set well
 * past the sweep's own duration; when the sweep is healthy it never wins.
 *
 * A second press while the band is still crossing is its own problem.
 * `playSweep` continues from the controller's current progress by design, which
 * is right for a page navigation: the band keeps moving forward instead of
 * snapping back. For a toggle it is wrong. Press the theme twice quickly and
 * the second sweep starts at whatever progress the first had reached, so if
 * that is past the midpoint the swap fires at once and the band is already
 * leaving the screen. The reader sees the paper change with no pass over it,
 * which reads as the animation being broken rather than as it being fast.
 *
 * So an interrupted sweep is landed immediately, cancelled, and the band is
 * wound back to the start before the next one plays. Every press gets a pass.
 */
export function sweepApply(
  apply: () => void,
  /** `hexes` is the ink being replaced, then the one replacing it. */
  { hexes, direction }: { hexes: [string, string]; direction: "ltr" | "ttb" },
) {
  const prev = inFlight;
  if (prev) {
    // The change it was carrying still has to happen, and now rather than on
    // its guard timer a second later.
    prev.once();
    prev.handle.cancel();
    controller?.setProgress(0);
    controller?.setAlpha(0);
    inFlight = null;
  }
  // After the interrupt, so the landing above still counts as current.
  const id = ++seq;

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return apply();

  let ran = false;
  const once = () => {
    // A newer press has its own ink to apply, and this one would undo it.
    if (ran || id !== seq) return;
    ran = true;
    apply();
  };
  // Started before the module is asked for, so it covers the fetch as well as a
  // frozen rAF. A press that never gets its band still gets its ink.
  const guard = window.setTimeout(once, 1600);
  const land = () => {
    once();
    window.clearTimeout(guard);
  };

  loadGlimm().then(([g, s]) => {
    // A second press while the first was still fetching: that press owns the
    // band now, and this one is already stale. The interrupt above could not
    // catch it, because nothing was in flight yet to catch.
    if (id !== seq) return land();
    const ctrl = ensureController(s.createWavyShader);
    if (!ctrl) return land();
    const handle = g.playSweep(ctrl, {
      ...SWEEP,
      palette: g.accentPair(...hexes),
      direction,
      onMidpoint: once,
    });
    const settle = () => {
      window.clearTimeout(guard);
      if (inFlight?.handle === handle) inFlight = null;
    };
    handle.done.then(settle, settle);
    inFlight = { handle, once };
  }, land);
}
