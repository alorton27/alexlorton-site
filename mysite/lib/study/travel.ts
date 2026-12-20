/**
 * Matches the place names typed in the admin ("USA", "The Bahamas", "Scotland", "Turkiye")
 * to the shapes and dots of the travel map. Several entries can land on one shape
 * (England, Scotland and Northern Ireland all light up the United Kingdom).
 */

export type WorldMap = {
  W: number;
  H: number;
  /** Zoom boxes [x, y, w, h] in map units. */
  views: Record<"world" | "europe" | "caribbean", [number, number, number, number]>;
  countries: { n: string; d: string; c: [number, number]; a: number }[];
  dots: { n: string; c: [number, number] }[];
};

const norm = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/\bst\.?\s/g, "saint ")
    .replace(/\b(rep)\.?(?=\s|$)/g, "republic")
    .replace(/\bis\.(?=\s|$)/g, "islands")
    .replace(/\bherz\.?(?=\s|$)/g, "herzegovina")
    .replace(/\bdem\.?(?=\s|$)/g, "democratic")
    .replace(/\beq\.?(?=\s|$)/g, "equatorial")
    .replace(/\bcent\.?(?=\s|$)/g, "central")
    .replace(/\bn\.(?=\s|$)/g, "north")
    .replace(/\bs\.(?=\s|$)/g, "south")
    .replace(/\bw\.(?=\s|$)/g, "western")
    .replace(/\bfr\.(?=\s|$)/g, "french")
    .replace(/^the\s+/, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

/** Everyday names → the map's own name (both sides normalised). */
const ALIASES: Record<string, string> = {
  usa: "united states of america",
  us: "united states of america",
  "united states": "united states of america",
  america: "united states of america",
  uk: "united kingdom",
  "great britain": "united kingdom",
  britain: "united kingdom",
  england: "united kingdom",
  scotland: "united kingdom",
  wales: "united kingdom",
  "northern ireland": "united kingdom",
  turkiye: "turkey",
  "czech republic": "czechia",
  holland: "netherlands",
  "the netherlands": "netherlands",
  "vatican city": "vatican",
  "holy see": "vatican",
  lichtenstein: "liechtenstein",
  "ivory coast": "cote d ivoire",
  "south korea": "south korea",
  korea: "south korea",
  "north korea": "north korea",
  "dr congo": "democratic republic congo",
  "democratic republic of the congo": "democratic republic congo",
  "republic of the congo": "congo",
  "bosnia": "bosnia and herzegovina",
  swaziland: "eswatini",
  burma: "myanmar",
  "east timor": "timor leste",
  "cabo verde": "cape verde",
  "uae": "united arab emirates",
  "st barts": "saint barthelemy",
  "st maarten": "saint martin",
  "sint maarten": "saint martin",
  "virgin islands": "us virgin islands",
  "usvi": "us virgin islands",
  "bvi": "british virgin islands",
  "tahiti": "french polynesia",
  "bora bora": "french polynesia",
  "hawaii": "united states of america",
  "alaska": "united states of america",
  "palestine": "palestine",
  "macedonia": "north macedonia",
  "russian federation": "russia",
};

export type TravelMatch = {
  /** Shape index → the entries that light it up. */
  shapes: Map<number, string[]>;
  /** Dot index → the entries that light it up. */
  dots: Map<number, string[]>;
  unmatched: string[];
};

export function matchPlaces(places: string[], map: Pick<WorldMap, "countries" | "dots">): TravelMatch {
  const shapeBy = new Map(map.countries.map((c, i) => [norm(c.n), i]));
  const dotBy = new Map(map.dots.map((d, i) => [norm(d.n), i]));
  const shapes = new Map<number, string[]>();
  const dots = new Map<number, string[]>();
  const unmatched: string[] = [];
  for (const p of places) {
    const k = norm(p);
    const key = ALIASES[k] ?? k;
    const si = shapeBy.get(key);
    const di = dotBy.get(key);
    if (si !== undefined) shapes.set(si, [...(shapes.get(si) ?? []), p]);
    else if (di !== undefined) dots.set(di, [...(dots.get(di) ?? []), p]);
    else unmatched.push(p);
  }
  return { shapes, dots, unmatched };
}

/** The map data is large, so it's only fetched when a travel map is on screen. */
let cached: Promise<WorldMap> | null = null;
export function loadWorldMap(): Promise<WorldMap> {
  cached ??= import("./world-map.json").then((m) => (m.default ?? m) as unknown as WorldMap);
  return cached;
}
