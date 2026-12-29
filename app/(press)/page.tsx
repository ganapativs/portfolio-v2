import type { Metadata } from "next";
import dynamic from "next/dynamic";
import Link from "next/link";
import { Career } from "@/components/schematic/Career";
import { CopyEmail } from "@/components/schematic/CopyEmail";
import { PartsList } from "@/components/schematic/PartsList";
import { Portrait } from "@/components/schematic/Portrait";
import { Socials } from "@/components/schematic/Socials";

/**
 * The three heavy figures load as their own chunks.
 *
 * Between them the specimen tray (25 static chart builds so a shuffle can pick
 * eight), the pipeline and the loupe were 60 kB gzipped in this route's chunk
 * group. Next records `next/link`'s client module against that group, so every
 * other route that renders a Link pulled the whole thing in: /resume was
 * downloading and executing all of it and rendering none of it, and a blog post
 * with no charts in it was shipping the entire chart library.
 *
 * `ssr` stays on for all of them. The pipeline's server markup IS its
 * no-flash guarantee (the sketch state in the markup equals the state the JS
 * initialises to), and the loupe's sentence is content.
 *
 * Specimens is NOT in this list any more: it is a server component now (the
 * build draws the sets, the client only flips visibility), so it ships as
 * HTML and its twenty-five chart builds never enter a client chunk at all.
 */
const AssistantFigure = dynamic(() =>
  import("@/components/schematic/AssistantFigure").then((m) => m.AssistantFigure),
);
const ChukkiFigure = dynamic(() =>
  import("@/components/schematic/ChukkiFigure").then((m) => m.ChukkiFigure),
);
const SgbFigure = dynamic(() =>
  import("@/components/schematic/SgbFigure").then((m) => m.SgbFigure),
);
const SpectrumDemo = dynamic(() =>
  import("@/components/schematic/SpectrumDemo").then((m) => m.SpectrumDemo),
);
const Loupe = dynamic(() => import("@/components/schematic/Loupe").then((m) => m.Loupe));
const Pipeline = dynamic(() => import("@/components/schematic/Pipeline").then((m) => m.Pipeline));
import { ScaleFigure } from "@/components/schematic/ScaleFigure";
import { Specimens } from "@/components/schematic/Specimens";
import { published } from "@/lib/posts";
import { CAREER_YEARS, PUBLIC_WORK, speaking } from "@/lib/resume";
import { getStars } from "@/lib/github";
import { StatNumber } from "@/components/LiveStars";
import {
  JsonLd,
  employmentSchema,
  profilePageSchema,
  projectsSchema,
  SITE_URL,
} from "@/lib/jsonld";
import { ASSISTANT, CHUKKI, MICROCHARTS, SCALE, SGB, SPECTRUM } from "./content";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

const DATE = new Intl.DateTimeFormat("en-CA", { timeZone: "UTC" });

export default async function HomePage() {
  // The same build-time fetch the résumé makes, so the two pages cannot print
  // different counts of the same account. LiveStars refreshes it in the browser.
  const stars = await getStars();
  return (
    <>
      {/* The home page absorbed /about and /work, so it carries the schema for
          both: who this is, where he has worked, and what he has shipped. */}
      <JsonLd
        data={[profilePageSchema(SITE_URL), projectsSchema(), employmentSchema()].filter(
          (s) => s !== null,
        )}
      />

      {/* ---- fold 1 · the subject ----------------------------------------
          Short sentences, one idea each, first person, present tense. A person
          reading this has about eight seconds and has read a hundred of these. */}
      <section className="subject" id="subject" data-sec="about">
        <div className="intro">
          {/* The claim, at size, before anything else. This page had no h1 and
              nothing above 22px: a reader got atmosphere for three seconds and
              then had to go looking for the point. */}
          <h1>I build the interfaces people work in.</h1>
          <p className="intro-lede">
            Full-stack engineer with a design mind. {CAREER_YEARS} years in, based in Bengaluru.
          </p>
          {/* The internship was at Thinkappz in 2013. Tracxn was 2015, as a
              software engineer, and three earlier drafts of this page got that
              wrong in four places at once. */}
          <p>
            I joined Tracxn in 2015 as a software engineer. I am <strong>VP of Technology</strong>{" "}
            now. Most of the job is the team, the hiring and what we build next. I still write a lot
            of code.
          </p>
          <p>
            Right now that code is a customer-facing <span className="accent">AI assistant</span>{" "}
            over private-market data. On my own time, <span className="accent">Chukki</span>, a Mac
            app that puts live browser windows on one infinite canvas, and{" "}
            <span className="accent">106 word-sized chart types</span> for React.
          </p>
          <p className="intro-ask">
            Open to talking about architecture, hiring loops and open source.
          </p>
          {/* One row. The chip and the five marks are both "how to reach me",
              and stacked they cost the introduction a whole line of height it
              was spending against the portrait beside it. */}
          <div className="intro-actions">
            <CopyEmail />
            <Socials />
          </div>
        </div>

        <Portrait />
      </section>

      {/* ---- fold 2 · the mechanisms ------------------------------------- */}
      <section className="mechs" id="mechanisms" data-sec="projects">
        <article className="panel">
          <h2>The assistant</h2>
          {/* The link sits in the meta line, the way every other plate on this
              sheet carries its links. It used to trail the body paragraph, and
              the body is now the figure's own note slot: a link inside a block
              that swaps on hover leaves and re-enters the tab order under the
              reader, which is how you lose a link to the keyboard. */}
          <p className="meta">
            {ASSISTANT.meta} ·{" "}
            <a
              href={ASSISTANT.href}
              target="_blank"
              rel="noopener"
              data-analytics="cta:project.assistant"
            >
              w.tracxn.com
            </a>
          </p>
          <AssistantFigure fig="fig. 1 · filing cabinet" body={ASSISTANT.body} />
        </article>

        <article className="panel">
          <h2>Chukki</h2>
          <p className="meta">
            {CHUKKI.meta} ·{" "}
            <a
              href={CHUKKI.site}
              target="_blank"
              rel="noopener"
              data-analytics="cta:project.chukki"
            >
              ganapativs.github.io/chukki
            </a>{" "}
            ·{" "}
            <a
              href={CHUKKI.href}
              target="_blank"
              rel="noopener"
              data-analytics="cta:project.chukki-github"
            >
              github
            </a>{" "}
            ·{" "}
            <Link
              href="/blog/chukki-browser-windows-on-an-infinite-canvas"
              data-analytics="nav:home.chukki-post"
            >
              the post
            </Link>
          </p>
          <ChukkiFigure fig="fig. 2 · infinite canvas" body={CHUKKI.body} />
        </article>
      </section>

      {/* Six project figures in three asymmetric pairs. Row 2 flips the ratio
          from row 1 and groups microcharts beside scale of time. */}
      <section className="mechs-mid">
        <article className="panel">
          <span className="p-fig">fig. 3 · detail callout</span>
          <h2>microcharts</h2>
          <p className="meta">
            {MICROCHARTS.meta} ·{" "}
            <a
              href={MICROCHARTS.site}
              target="_blank"
              rel="noopener"
              data-analytics="cta:project.microcharts"
            >
              microcharts.dev
            </a>{" "}
            ·{" "}
            <a
              href={MICROCHARTS.href}
              target="_blank"
              rel="noopener"
              data-analytics="cta:project.microcharts-github"
            >
              github
            </a>{" "}
            ·{" "}
            <Link
              href="/blog/microcharts-word-sized-charts"
              data-analytics="nav:home.microcharts-post"
            >
              the post
            </Link>
          </p>
          <Loupe />
          <Specimens />
        </article>

        <article className="panel">
          <h2>scale of time</h2>
          <p className="meta">
            {SCALE.meta} ·{" "}
            <a
              href={SCALE.href}
              target="_blank"
              rel="noopener"
              data-analytics="cta:project.scale-of-time"
            >
              scale-of-time.vercel.app
            </a>
          </p>
          <ScaleFigure fig="fig. 4 · logarithmic spiral" body={SCALE.body} />
        </article>
      </section>

      <section className="mechs2">
        <article className="panel">
          <h2>sgb</h2>
          <p className="meta">
            {SGB.meta} ·{" "}
            <a href={SGB.href} target="_blank" rel="noopener" data-analytics="cta:project.sgb">
              sgb.vercel.app
            </a>
          </p>
          <SgbFigure fig="fig. 5 · general arrangement" body={SGB.body} />
        </article>

        <article className="panel">
          <span className="p-fig">fig. 6 · live specimen</span>
          <h2>react-spectrum</h2>
          <p className="meta">
            {SPECTRUM.meta} ·{" "}
            <a
              href={SPECTRUM.href}
              target="_blank"
              rel="noopener"
              data-analytics="cta:project.react-spectrum"
            >
              github
            </a>{" "}
            ·{" "}
            <a
              href={SPECTRUM.npm}
              target="_blank"
              rel="noopener"
              data-analytics="cta:project.react-spectrum-npm"
            >
              npm
            </a>
          </p>
          <p className="p-body">{SPECTRUM.body}</p>
          <SpectrumDemo />
        </article>
      </section>

      {/* ---- fold 3 · the records ---------------------------------------- */}
      <section className="records" id="work" data-sec="career">
        <div className="panel">
          <span className="p-fig">fig. 7 · timeline</span>
          <h2>The career</h2>
          <p className="meta">2013 to now · at Tracxn since 2015</p>
          <Career />
        </div>

        <div className="panel">
          <h2 className="sec-label">Open source</h2>
          <p className="meta">
            <StatNumber initial={stars.repos} stat="repos" /> original public repos ·{" "}
            <StatNumber initial={stars.total} stat="total" /> stars · {PUBLIC_WORK.npm} npm packages
          </p>
          <PartsList />
        </div>

        <div className="panel" id="writing">
          <h2 className="sec-label">Writing</h2>
          <p className="meta">newest first</p>
          <div className="rev">
            {published.map((p) => (
              <div className="rev-row" key={p.slug}>
                <span className="d">{DATE.format(new Date(p.date))}</span>
                <span className="t">
                  <Link href={`/blog/${p.slug}`} data-analytics={`nav:home.revision.${p.slug}`}>
                    {p.title}
                  </Link>
                </span>
                <span className="rt">{p.read}</span>
              </div>
            ))}
            {/* A talk is a revision too: same job, different room. */}
            {speaking.map((t) => (
              <div className="rev-row" key={t.event}>
                <span className="d">{t.year}</span>
                <span className="t">
                  {t.event}, {t.place}: {t.detail}
                </span>
                <span className="rt">talk</span>
              </div>
            ))}
          </div>
          <Link className="rev-all" href="/blog" data-analytics="nav:home.all-posts">
            all writing
            {/* Drawn arrow, same as the essay's back link: a typed "→" fell
                back to a different font on phones. Out of the accessible name
                either way. */}
            <svg width="14" height="10" viewBox="0 0 14 10" aria-hidden="true">
              <path
                d="M1 5h11.5M8.5 1l4 4-4 4"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.25"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </Link>
        </div>
      </section>

      <Pipeline />
    </>
  );
}
