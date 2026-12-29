import type { InkId } from "@/lib/ink";

// Post metadata. Body copy lives in content/blog/<slug>/page.mdx; everything
// the site needs to *list* a post is here, so the index, the RSS feed, the
// sitemap, llms.txt and the OG cards all read from one row.
//
// Typed against InkId rather than a component's re-export: this module is
// imported by route handlers, and pulling a component barrel in behind it
// dragged the whole client bundle into the feed.
export type Post = {
  slug: string;
  title: string;
  date: string;
  updated?: string;
  spoiler: string;
  tag: string;
  read: string;
  accent: InkId;
  draft: boolean;
  cover?: string;
  /**
   * Aspect ratio of `cover`, as a CSS ratio. Defaults to 16 / 9. Set it when the
   * artwork isn't that shape — the cover box crops to fill, so a 2:1 image in a
   * 16:9 frame loses its left and right edges.
   */
  coverAspect?: string;
  keywords?: string[];
};

export const posts: Post[] = [
  {
    slug: "chukki-from-browser-canvas-to-mac-workdesk",
    title: "Chukki, from browser canvas to Mac workdesk",
    date: "2026-12-29",
    spoiler:
      "How living inside Chukki turned it into a daily Mac workdesk: Command Bar, persistent splits, tooltip-proof capture, Vision OCR, live cutouts, Canvas Apps, and 0.4s full-screen video.",
    tag: "macos",
    read: "7 min",
    accent: "bottle",
    draft: false,
    cover: "cover.webp",
    coverAspect: "2 / 1",
    keywords: [
      "Chukki",
      "macOS workdesk",
      "infinite canvas",
      "Command Bar",
      "window screenshots",
      "Vision OCR",
      "Wipe Compare",
      "Canvas Apps",
      "ScreenCaptureKit",
      "CGVirtualDisplay",
      "macOS window manager",
      "Swift",
    ],
  },
  {
    slug: "chukki-browser-windows-on-an-infinite-canvas",
    title: "Introducing Chukki: live browser windows on one infinite canvas",
    date: "2026-12-23",
    spoiler:
      "A native Mac app in Swift that puts live windows from Chrome, Safari, Firefox, Brave, Edge and Dia on one canvas, with no migration and zero external packages.",
    tag: "macos",
    read: "6 min",
    accent: "dustblue",
    draft: false,
    cover: "cover.webp",
    coverAspect: "2 / 1",
    keywords: [
      "Chukki",
      "macOS window manager",
      "infinite canvas",
      "Google Chrome",
      "Safari",
      "Firefox",
      "Brave",
      "Microsoft Edge",
      "Dia",
      "Swift",
      "ScreenCaptureKit",
      "CGVirtualDisplay",
      "four-finger tap",
      "WindowServer",
    ],
  },
  {
    slug: "microcharts-word-sized-charts",
    title: "Introducing microcharts: word-sized charts for React",
    date: "2026-07-25",
    spoiler:
      "Why I built microcharts: 106 word-sized chart types for React. Zero dependencies, interactive at 2-7 kB, accessible by default.",
    tag: "dataviz",
    read: "10 min",
    accent: "amber",
    draft: false,
    cover: "hero.webp",
    coverAspect: "2 / 1",
    keywords: [
      "microcharts",
      "React chart library",
      "sparkline",
      "word-sized charts",
      "inline charts",
      "tiny charts",
      "React Server Components",
      "accessible charts",
      "AI streaming charts",
      "MCP server",
    ],
  },
  {
    slug: "aborting-a-fetch-request",
    title: "Aborting a fetch request",
    date: "2020-02-09",
    spoiler:
      "Cancelling in-flight requests with AbortController: the API, the gotchas, and why your dropdowns flicker without it.",
    tag: "fetch",
    read: "2 min",
    accent: "bottle",
    draft: false,
    cover: "cover.webp",
    coverAspect: "2 / 1",
  },
  {
    slug: "introducing-react-spectrum",
    title: "Introducing 'react-spectrum'",
    date: "2019-12-22",
    spoiler: "A small library for generating colourful text placeholders.",
    tag: "react",
    read: "1 min",
    accent: "oxblood",
    draft: false,
    cover: "cover.png",
    coverAspect: "2 / 1",
  },
  {
    slug: "babel-plugins-loose-mode-caveats",
    title: "Babel plugins: 'loose' mode caveats",
    date: "2019-12-18",
    spoiler:
      "What Babel's 'loose' mode actually trades away for smaller output, and when it bites.",
    tag: "babel",
    read: "2 min",
    accent: "amber",
    draft: false,
    cover: "cover.webp",
    coverAspect: "3 / 2",
  },
];
// Newest first — sitemap, RSS and the blog index all treat published[0] as
// the latest post, so the order must not depend on hand-maintained file order.
export const published = posts
  .filter((p) => !p.draft)
  .toSorted((a, b) => +new Date(b.date) - +new Date(a.date));
