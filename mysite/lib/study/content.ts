import seed from "@/content/site-content.json";

/** The bundled starting content; also the fallback whenever the database can't be read. */
export const SEED_CONTENT = seed as StudyContent;

export type Stat = { v: string; k: string };
export type Row = {
  a: string;
  b: string;
  href?: string;
  /** Projects only: hidden items are left out of the panel, and their page 404s for visitors. */
  hidden?: boolean;
};
/** One marathon finish, for the Running chart. date is YYYY-MM-DD, time h:mm:ss. */
export type Race = { race: string; date: string; time: string; note?: string };
export type Section = { h: string; rows: Row[] };

/* ── Widgets: optional blocks an admin can add to any pop-out ── */
export type WidgetButton = { label: string; url: string };
export type WidgetPhoto = { src: string; alt: string; caption?: string };
export type WidgetCard = { front: string; back: string };
export type WidgetEvent = { date: string; title: string; detail?: string };
export type Widget =
  | { id: string; type: "buttons"; title?: string; buttons: WidgetButton[] }
  | { id: string; type: "carousel"; title?: string; photos: WidgetPhoto[] }
  | { id: string; type: "cards"; title?: string; cards: WidgetCard[] }
  | { id: string; type: "timeline"; title?: string; events: WidgetEvent[] }
  /* Live widgets: they fill themselves in */
  | { id: string; type: "countdown"; title?: string; label: string; date: string; time?: string; url?: string }
  | { id: string; type: "posts"; title?: string; count: number }
  | { id: string; type: "gameday"; title?: string }
  | { id: string; type: "strava"; title?: string }
  | { id: string; type: "racemap"; title?: string };
export type WidgetType = Widget["type"];
export const WIDGET_TYPES: { type: WidgetType; label: string; help: string }[] = [
  { type: "buttons", label: "Buttons", help: "A row of extra links" },
  { type: "carousel", label: "Photo carousel", help: "Swipeable photos with captions" },
  { type: "cards", label: "Flip cards", help: "Tap to reveal: trivia, Q&A, fun facts" },
  { type: "timeline", label: "Timeline", help: "Dates and milestones, top to bottom" },
  { type: "countdown", label: "Countdown", help: "Days until a race, trip or game" },
  { type: "posts", label: "Latest posts", help: "Your newest Substack posts, updated automatically" },
  { type: "gameday", label: "Ohio State score", help: "Last result and next game, updated automatically" },
  { type: "strava", label: "Latest run", help: "Your most recent public run on Strava" },
  { type: "racemap", label: "Marathon map", help: "A pin for every city in your race history" },
];
/** Widgets that fetch or compute their own content. */
export const LIVE_WIDGETS: WidgetType[] = ["countdown", "posts", "gameday", "strava", "racemap"];

export type PanelContent = {
  kicker: string;
  title: string;
  intro: string;
  accent: string;
  glow: string;
  stats: Stat[];
  rows: Row[];
  sections?: Section[];
  /** Running only: marathon finishes for the chart. */
  races?: Race[];
  /** Extra blocks shown after the highlights, in this order. */
  widgets?: Widget[];
  cta: string;
  /** "#<panelId>" opens another panel (e.g. "#contact"); empty hides the button. */
  ctaUrl?: string;
};

export const PANEL_IDS = [
  "about",
  "career",
  "education",
  "running",
  "buckeyes",
  "life",
  "writing",
  "books",
  "lab",
  "contact",
] as const;
export type PanelId = (typeof PANEL_IDS)[number];

export type StudyContent = {
  home: { kicker: string; title: string; intro: string };
} & Record<PanelId, PanelContent>;

export type SectionId = "home" | PanelId;

/** Every editable section, its usual name, and where it opens from in the room. */
export const SECTIONS: { id: SectionId; label: string; where: string }[] = [
  { id: "home", label: "Home intro", where: "Intro card" },
  { id: "about", label: "Hi, I’m Alex", where: "The window" },
  { id: "career", label: "Professional background", where: "The laptop" },
  { id: "education", label: "Education", where: "Wharton diploma" },
  { id: "running", label: "Running", where: "Bib and medals" },
  { id: "buckeyes", label: "Ohio State", where: "The pennant" },
  { id: "life", label: "Off the clock", where: "Kids’ drawing" },
  { id: "writing", label: "Blog", where: "Notebook" },
  { id: "books", label: "Reading list", where: "Bookshelf" },
  { id: "lab", label: "Projects", where: "Filing cabinet" },
  { id: "contact", label: "Get in touch", where: "Inbox tray" },
];
