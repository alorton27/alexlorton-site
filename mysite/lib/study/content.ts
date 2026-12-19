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
