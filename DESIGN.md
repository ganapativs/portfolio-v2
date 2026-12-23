---
name: meetguns, The Schematic
description: A living engineering drawing of the engineer. One sheet, drawn in line weight rather than shadow, on warm paper by day and graphite by night, in one of six inks.
colors:
  paper: "#f5f3ec"
  raise: "#faf8f1"
  sunk: "#f0ede2"
  ink: "#1d1e1a"
  ink-2: "#42433c"
  ink-3: "#68695f"
  rule-3: "#e6e1d2"
  rule: "#cfc9b6"
  rule-2: "#98937f"
  paper-graphite: "#131417"
  raise-graphite: "#191b1f"
  sunk-graphite: "#15171b"
  ink-graphite: "#e8e9e4"
  ink-2-graphite: "#b6b9bd"
  ink-3-graphite: "#8e9299"
  rule-3-graphite: "#23262b"
  rule-graphite: "#2e3238"
  rule-2-graphite: "#4c525c"
  dust-blue: "oklch(0.47 0.08 240)"
  amber: "#8f5c0c"
  bottle: "oklch(0.45 0.095 158)"
  oxblood: "oklch(0.46 0.115 25)"
  aubergine: "oklch(0.44 0.112 316)"
  olive: "oklch(0.5 0.095 112)"
  dust-blue-graphite: "oklch(0.75 0.075 245)"
  amber-graphite: "#d9962b"
  bottle-graphite: "oklch(0.75 0.092 154)"
  oxblood-graphite: "oklch(0.73 0.11 29)"
  aubergine-graphite: "oklch(0.72 0.105 320)"
  olive-graphite: "oklch(0.78 0.11 108)"
typography:
  body:
    fontFamily: "Hanken Grotesk, Helvetica Neue, Helvetica, Arial, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.55
  small:
    fontFamily: "Hanken Grotesk, Helvetica Neue, Helvetica, Arial, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "IBM Plex Mono, ui-monospace, Menlo, monospace"
    fontSize: "12.5px"
    fontWeight: 400
rounded:
  rule: "0"
  chip: "2px"
  point: "50%"
spacing:
  s-1: "4px"
  s-2: "8px"
  s-3: "12px"
  s-4: "16px"
  s-5: "24px"
  s-6: "32px"
  s-7: "48px"
  s-8: "64px"
  s-9: "96px"
  s-10: "144px"
components:
  chip:
    textColor: "{colors.ink-3}"
    typography: "{typography.label}"
    rounded: "{rounded.chip}"
    padding: "7px 12px"
  chip-hover:
    textColor: "{colors.ink}"
---

# Design System: meetguns, The Schematic

Mechanical values stay authoritative in `AGENTS.md` and `styles/press/tokens.css`. This file is the intent behind them. Voice, copy rules and audience are in `PRODUCT.md`.

## Overview

**Creative North Star: "The Schematic"**

A living engineering drawing. One sheet, with registration ticks at the corners, a measuring edge down the left, a title block at the foot, and eight figures on it. Nothing is styled to look technical. Things are actually drawn. Depth is line weight, never shadow. Corners are square on anything that is drawing geometry. Color marks what is live, what is an action, and what carries meaning.

The previous design was a warm, hand-made press sheet. This one is cooler and more exact.

**Key Characteristics:**

- Six inks and two grounds, with no third axis.
- Line weight instead of shadow.
- Zero radius on drawing geometry.
- Two faces, one job each.
- Motion answers the reader; it does not perform.

## Colors

Two grounds and six inks. Each ink has its own value per ground, tuned for that ground. Values in the frontmatter are the light ground; the `-graphite` keys are the dark ground.

### Primary

- **Dust Blue** (oklch(0.47 0.08 240) on paper, oklch(0.75 0.075 245) on graphite): the default ink. It is the ink a drawing office reproduced in: blueprint stock, the diazo line, the pencil-blue a draughtsman set out with. A working colour rather than a brand one, which is the test all six pass.

### Secondary

- **Drafting Amber** (#8f5c0c on paper, #d9962b on graphite): the colour of a hard pencil on tracing paper. Weakest on paper at 5.11:1.
- **Bottle** (oklch(0.45 0.095 158), oklch(0.75 0.092 154)).
- **Oxblood** (oklch(0.46 0.115 25), oklch(0.73 0.11 29)).
- **Aubergine** (oklch(0.44 0.112 316), oklch(0.72 0.105 320)).
- **Olive** (oklch(0.5 0.095 112), oklch(0.78 0.11 108)): replaced slate, which was dust blue at ten degrees and half the chroma, a second blue and not a sixth pigment. Amber to bottle is the only gap wide enough for a sixth ink to sit clear of both neighbours. Weakest after amber, 5.32:1 on paper.

Each ink has its own musical pitch, rising across the tray, so playing the picker left to right plays a run. The palette is a choice offered to the reader, not a brand statement.

### Neutral

- **Drawing Paper** (#f5f3ec): the light ground, a warm off-white with the yellow of aged tracing stock. **Raised** (#faf8f1) and **Sunk** (#f0ede2) are its two steps.
- **Graphite** (#131417): the dark ground, a cool near-black with a blue cast. **Raised** (#191b1f) and **Sunk** (#15171b) are its two steps.
- **Ink text**: ink (#1d1e1a), ink-2 (#42433c), ink-3 (#68695f) on paper; (#e8e9e4), (#b6b9bd), (#8e9299) on graphite.
- **Rules**: three weights of line colour, rule-3 (#e6e1d2) faint, rule (#cfc9b6) standard, rule-2 (#98937f) emphasised on paper; (#23262b), (#2e3238), (#4c525c) on graphite.

### Named Rules

**The Two Materials Rule.** The light ground warms as it darkens; the dark ground cools as it lightens. They are two materials, not one material with the lamp off.

**The Ink Is Live Rule.** The ink marks what is live, what is an action, and what carries meaning. A wash is `--accent-soft` (10% of the ink). Solid ink on a field label is wrong.

**The Not-Microcharts Rule.** The sibling microcharts property's six accents are near-equiluminant because chart series must be. A drawing's inks must not be. Do not harmonise this palette toward them.

## Typography

**Display Font:** Hanken Grotesk (with Helvetica Neue, Helvetica, Arial, sans-serif)
**Body Font:** Hanken Grotesk
**Label/Mono Font:** IBM Plex Mono (with ui-monospace, Menlo, monospace)
**Name Font:** Anek Kannada cut (Kannada first in the stack), for the name only. Self-hosted and subsetted.

**Character:** Hanken Grotesk is for what is written. IBM Plex Mono is for what is measured. The reader can tell which class a thing is before reading it.

### Hierarchy

- **Body** (400, 16px, 1.55): prose and panels. Tabular figures on everywhere.
- **Small** (400, 14px, 1.55): secondary text.
- **Label** (IBM Plex Mono, 400, 12.5px): chips and measured values. Captions are 12px; micro and overline are 10.5px with 0.14em tracking.
- Larger steps run 19, 24, 30 and 37px for headings.

### Named Rules

**The Two Faces Rule.** Two faces, one job each, plus the Kannada cut for the name. Never violate it.

## Layout

One sheet, 1040px wide (essays use a 760px reading measure). Sheet margin 24px, gutter 32px, and every page starts 36px below the header rule. Spacing steps are 4, 8, 12, 16, 24, 32, 48, 64, 96, 144. The sheet is the container: what keeps an essay readable is the measure, not a border.

## Elevation & Depth

Line weight, never shadow. 0.75px faint (rule-3), 1px standard (rule), 1.5px emphasised (rule-2). There is not one box-shadow in the design. A sheet of paper does not float.

### Named Rules

**The Heavier Rule Rule.** If a thing needs emphasis, give it a heavier rule.

**The Tracing Paper Rule.** One exception, and the only one: the running header, once it sticks, is translucent and blurred. It is tinted with the ground rather than with white, separated by a rule rather than a shadow, and square. It reads as a sheet of tracing paper laid over the drawing. It is not licence for a second one.

## Shapes

Three radii and no more. **0** is drawing geometry: every rule, panel, slab and axis. **2px** is a touched thing: chips, buttons, swatches, kbd. **50%** is a point: the loupe, station dots, the portrait ripple. Focus is a 2px dashed outline in the live ink at 3px offset, because on a drawing a selection is a construction line.

## Components

### Chips

- **Style:** IBM Plex Mono 12.5px, ink-3 text, 1px rule border, 2px radius, 7px 12px padding.
- **State:** hover darkens the border to rule-2, text to ink, and washes with `--accent-soft`. Copied state takes the ink on border and text. Press scales to 0.97, the one documented exception to `--press` (0.94).

### Signature surfaces

- **The sweep and the iris.** An ink pick is a WebGL band that passes across the sheet and lays the new ink down underneath it. A paper flip is a circle opening from the control. The band is a lit crest with a body, not a flat stripe.
- **The measuring edge.** A scale rule down the left with a traveller that lags the scroll on purpose. It reads its section names off the page.
- **The ask.** "Say hello" is a cell like the ones in the title block: one rule, the raised ground, and the words in the ink. It is not a filled banner.
- **The title block.** Four cells and one contact row, two of them live. It earns its place by being short.
- **The sound.** A drawing-office cue set: a pen touching down, a switch thrown, a pitched note per ink. Muteable from the header and from `m`.
- **The keyboard.** Hold Shift and key glyphs float over the real controls. `?` opens the help sheet.

## Do's and Don'ts

### Do:

- **Do** use line weight for emphasis: 0.75px, 1px, 1.5px.
- **Do** keep radius at 0 on drawing geometry, 2px on touched controls, 50% on points.
- **Do** use Hanken Grotesk for what is written and IBM Plex Mono for what is measured.
- **Do** run motion only in answer to the reader. Duration steps: 140ms fast, 260ms base, 340ms ink.
- **Do** run the real component where it can run.
- **Do** update DESIGN.md and PRODUCT.md in the same change as any brand surface change.

### Don't:

- **Don't** put a container inside a container. The sheet is the container.
- **Don't** add decoration that is not a drawing: gradients, glows, glass, blur, floating cards, drop shadows.
- **Don't** round drawing geometry. Panels, slabs, rules and axes are square.
- **Don't** use colour as decoration.
- **Don't** harmonise the palette toward microcharts.
- **Don't** add entrance choreography or scroll reveals. There are exactly three one-shot draw-ins, each interruptible by touching it.
- **Don't** fake a figure: a screenshot where the component could run, a chart of invented numbers, a plausible percentage.
- **Don't** add a third palette axis. Press runs were removed on purpose.
- **Don't** let the fonts drift.
