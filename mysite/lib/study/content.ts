import seed from "@/content/site-content.json";

export type Stat = { v: string; k: string };
export type Row = { a: string; b: string; href?: string };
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

/**
 * Phase 1: content comes from the bundled seed file.
 * Phase 3 swaps this for the Supabase `site_content` row (falling back to the seed).
 */
export async function getStudyContent(): Promise<StudyContent> {
  return seed as StudyContent;
}
