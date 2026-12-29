# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Primary**: hiring managers and engineering leaders sizing up whether this person can build and lead. They have eight seconds and have read a hundred of these.
- **Secondary**: engineers and design engineers who arrived through the writing, microcharts, or a talk, and who will look at how the page is built.
- **Tertiary**: future collaborators deciding whether to write.

They skim. They came for proof. They stay if the page has a point of view and does not waste their time.

## Product Purpose

meetguns.com is the portfolio of Ganapati V S, a full-stack engineer. It is a living engineering drawing of the engineer: one sheet with eight figures on it. Nothing is styled to look technical. Things are actually drawn: a filing cabinet with working drawers, dimension brackets, a detail callout under a real loupe, a parts list, a revision list.

The previous design was a printed press sheet, warm and hand-made. This one is cooler and more exact, and it earns attention by being correct rather than by being charming.

The reader should feel: this person is precise, and they are not overselling. Success is a reader who checks any one claim, finds it holds, and writes in.

## Positioning

**Everything on this sheet is the real thing.** That is the whole claim, and every figure is chosen to make it rather than to illustrate it:

- Fig. 1 is a model of the assistant rather than the assistant itself: a cabinet whose left drawers are what it reads and whose right drawers are what it writes. Every drawer is a feature that customers have, checked against the public product page.
- Fig. 2 is Chukki's infinite canvas with five interactive tiles and its four-dot tap zoom.
- Fig. 3's chart tray is the shipped `@microcharts/react` components, taking the live ink through the token bridge. A hand-drawn approximation would have quietly argued against the panel it sits in.
- Fig. 4 plots all 1,040 of scale of time's real sourced milestones on a logarithmic spiral.
- Fig. 6 is `react-spectrum`, the actual npm package from 2019, running.
- Fig. 5 is sgb drawn as a general arrangement with its parts named, and it carries **no numbers at all**, because inventing a plausible-looking rate would have been the easy way to fill the space and the only dishonest thing on the page.
- Fig. 7 draws thirteen years as a dimension, because a career length is a measurement. The number is `CAREER_YEARS`, written once.
- The title block's clock and tenure count from the real first day rather than being typed as round numbers.

A reader who checks any one of these finds it holds. That is why nothing here may be faked to look better.

## Operating Context

One sheet with registration ticks at the corners, a measuring edge down the left, a title block at the foot, and eight figures. Routes: Home, Writing, Résumé, and essays. The reader picks one of six inks and one of two grounds; the sound is muteable from the header and from `m`; shortcuts are shown by holding Shift and `?` opens the help sheet.

## Capabilities and Constraints

- Verifiable numbers live once, in `PUBLIC_WORK` in `lib/resume.ts`, with the two API calls that check them in its comment. The repo count and star total are read live where a page can await them. Current values: 39 original public repos (195 including forks), 2,706 stars, 16 npm packages, 106 chart types, 1.16 kB, 319 stars. A previous set said 55 repos and 15 packages, and neither was true.
- Where a thing can run, it runs. Where a number cannot be verified, it is not written.
- Mechanical values (tokens, ids, durations, sync pairs) live in `AGENTS.md` and `styles/press/tokens.css`. This file and `DESIGN.md` hold intent.

## Brand Commitments

**Three words: Exact. Honest. Alive.**

- **Exact.** Numbers that are checked. Tabular figures. The restraint is part of the credential.
- **Honest.** Nothing is a mock-up of itself. Work done at Tracxn is described at the level of architecture, never with internal metrics, customer names, or anything from the source.
- **Alive.** The page responds to the reader and does not perform. Nothing moves that the reader did not cause, apart from three one-shot draw-ins that are the drawing drawing itself.

### Copy rules

These are hard. They are not style preferences.

- **No drawing-office jargon in front of the reader.** The conceit is in the figures, not in the labels. The header's rule says Home, Writing, Résumé or Essay; the panels say "Open source" and "Writing"; the fig. 5 label says "timeline". "General arrangement", "Specification sheet", "Revision index", "dimension record" and "the written record, newest first" were all removed on 2026-09-03 as mannered. A reader who came for a CV should never have to decode a label. Figure labels that name a real drawing type a reader can picture (filing cabinet, detail callout) stay.
- **Zero em dashes and zero en dashes in visible copy.** Not in prose, not in labels, not in captions, not in metadata strings, not in alt text. Use a full stop, a comma, a colon, or the middot the drawing already uses as a separator. Every one was removed deliberately; do not let one back in.
- **Never the nickname "Guns".** The domain is meetguns.com and the handle is historical. In copy he is Ganapati V S, or "I".
- **First person, present tense.** "I am a full-stack engineer." Not "Ganapati is", not "we".
- **Short sentences. One idea each.** If a sentence has two clauses joined by a dash, it was two sentences.
- **Plain words.** No "leveraged", "spearheaded", "passionate", "cutting-edge", "seamless", "robust". Say what the thing does.
- **Every number verifiable.** See `PUBLIC_WORK` in `lib/resume.ts`. If you cannot verify it, do not write it.
- **No overclaims.** Not "the fastest", not "the best". The work is described at the size it actually is, and the least visible things are allowed to be the most useful ones.
- **Nothing internal from work.** Architecture is public-safe and is the interesting part anyway. No internal metrics, no customer names, nothing from the source. Facts about Tracxn come from its own published pages.

### The generated-prose smells

Visible copy is checked against this list. It is not a style preference either: each of these is a shape that a language model produces by default and a person almost never types. A sentence carrying one of them gets rewritten, not trimmed.

| Smell                 | Looks like                                                                                             | Instead                                                          |
| --------------------- | ------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------- |
| Epigram               | A closing line that sounds quotable. "The restraint is the credential."                                | Say the fact and stop.                                           |
| Metaphor verb         | "the panel **carries** its copy", "the note **rides** the scroll", "the number **lives** in resume.ts" | has, shows, is in                                                |
| Outcome narration     | "Point at a layer and the note appears below."                                                         | Name the control. "Point at a layer to read what it does."       |
| Forced group of three | Any list of exactly three where the third is filler.                                                   | Two, or four, or whatever is true.                               |
| "X, not Y"            | "It is a material, not a hue."                                                                         | Once per page at most. Usually just say what it is.              |
| Decorator             | just, simply, straight, entirely, actually, really                                                     | Delete. The sentence is the same without it.                     |
| "-ing" benefit tail   | "..., making it easier to scan."                                                                       | A second sentence, or nothing.                                   |
| Orphaned this/that/it | A pronoun whose referent is two sentences back.                                                        | Name the thing again.                                            |
| Unsurprising because  | "...because it is faster."                                                                             | Delete the clause. Keep only a cause the reader would not guess. |
| Colon-introduced list | "The job is the team: hiring, planning, shipping."                                                     | "and" like a person.                                             |
| Stacked nouns         | "content validation pass failure"                                                                      | Use a verb.                                                      |

Two more that this site is especially prone to, both from the drawing conceit: **a sentence that is about the page rather than from it** ("this figure shows...") and **an aphorism dressed as a fact** ("a drawing has no rounded corners"). Those belong in AGENTS.md, where they are design rules for whoever edits the code. They do not belong in front of a reader.

The test for a sentence: would he say it out loud to someone who asked about the work? If it would sound written, rewrite it.

## Evidence on Hand

- Public numbers and their checks: `PUBLIC_WORK` and `CAREER_YEARS` in `lib/resume.ts`.
- Real running components: `@microcharts/react` (fig. 3) and `react-spectrum` (fig. 6).
- Absences that must not be fabricated: sgb figures carry no numbers (fig. 5); no internal Tracxn metrics, customer names, or source.

## Product Principles

1. **Everything on the sheet is the real thing.** Where a thing can run, it runs; where it cannot be verified, it is not written.
2. **Exact.** Checked numbers and plain words.
3. **Honest.** Describe the work at the size it is. Tracxn work stays at the level of public-safe architecture.
4. **Alive.** The page answers the reader and never performs.
5. **Choice is offered, not shouted.** The six inks are a choice for the reader, not a brand statement.

## Updating this file

Update PRODUCT.md and DESIGN.md in the same change as any brand surface change: an ink retired, a figure replaced, a rule softened.
