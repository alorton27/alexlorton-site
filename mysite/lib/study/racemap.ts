import type { Race } from "./content";
import { MAP_FRAMES, type MapFrame } from "./racemap-land";

/** Where each race starts or finishes, matched on the race name (first match wins, so specific names go first). */
const PLACES: { match: RegExp; city: string; lat: number; lon: number }[] = [
  { match: /jersey city/i, city: "Jersey City", lat: 40.72, lon: -74.07 },
  { match: /sri chinmoy|flushing|queens/i, city: "Queens", lat: 40.74, lon: -73.84 },
  { match: /new york|nyc/i, city: "New York", lat: 40.71, lon: -74.0 },
  { match: /new jersey|long branch/i, city: "Long Branch, NJ", lat: 40.3, lon: -73.99 },
  { match: /marine corps|arlington/i, city: "Arlington, VA", lat: 38.88, lon: -77.1 },
  { match: /wineglass|corning/i, city: "Corning, NY", lat: 42.14, lon: -77.05 },
  { match: /boston/i, city: "Boston", lat: 42.35, lon: -71.08 },
  { match: /buffalo/i, city: "Buffalo", lat: 42.89, lon: -78.88 },
  { match: /chicago/i, city: "Chicago", lat: 41.88, lon: -87.63 },
  { match: /cleveland/i, city: "Cleveland", lat: 41.5, lon: -81.69 },
  { match: /columbus/i, city: "Columbus", lat: 39.96, lon: -83.0 },
  { match: /toledo/i, city: "Toledo", lat: 41.65, lon: -83.54 },
  { match: /philadelphia|philly/i, city: "Philadelphia", lat: 39.95, lon: -75.17 },
  { match: /virginia beach/i, city: "Virginia Beach", lat: 36.85, lon: -75.98 },
  { match: /richmond/i, city: "Richmond", lat: 37.54, lon: -77.44 },
  { match: /pittsburgh/i, city: "Pittsburgh", lat: 40.44, lon: -80.0 },
  { match: /washington|\bdc\b/i, city: "Washington, DC", lat: 38.9, lon: -77.04 },
  { match: /baltimore/i, city: "Baltimore", lat: 39.29, lon: -76.61 },
  { match: /hartford/i, city: "Hartford", lat: 41.76, lon: -72.68 },
  { match: /cincinnati|flying pig/i, city: "Cincinnati", lat: 39.1, lon: -84.51 },
  { match: /indianapolis|monumental/i, city: "Indianapolis", lat: 39.77, lon: -86.16 },
  { match: /detroit/i, city: "Detroit", lat: 42.33, lon: -83.05 },
  { match: /twin cities|minneapolis/i, city: "Minneapolis", lat: 44.98, lon: -93.27 },
  { match: /grandma|duluth/i, city: "Duluth", lat: 46.79, lon: -92.1 },
  { match: /houston/i, city: "Houston", lat: 29.76, lon: -95.37 },
  { match: /austin/i, city: "Austin", lat: 30.27, lon: -97.74 },
  { match: /dallas/i, city: "Dallas", lat: 32.78, lon: -96.8 },
  { match: /miami/i, city: "Miami", lat: 25.77, lon: -80.19 },
  { match: /atlanta/i, city: "Atlanta", lat: 33.75, lon: -84.39 },
  { match: /denver|colfax/i, city: "Denver", lat: 39.74, lon: -104.99 },
  { match: /phoenix|rock .?n.? roll arizona/i, city: "Phoenix", lat: 33.45, lon: -112.07 },
  { match: /las vegas/i, city: "Las Vegas", lat: 36.17, lon: -115.14 },
  { match: /los angeles|\bla marathon/i, city: "Los Angeles", lat: 34.05, lon: -118.24 },
  { match: /san diego/i, city: "San Diego", lat: 32.72, lon: -117.16 },
  { match: /san francisco/i, city: "San Francisco", lat: 37.77, lon: -122.42 },
  { match: /\bcim\b|california international|sacramento/i, city: "Sacramento", lat: 38.58, lon: -121.49 },
  { match: /portland/i, city: "Portland", lat: 45.52, lon: -122.68 },
  { match: /seattle/i, city: "Seattle", lat: 47.61, lon: -122.33 },
  { match: /toronto/i, city: "Toronto", lat: 43.65, lon: -79.38 },
  { match: /montreal/i, city: "Montreal", lat: 45.5, lon: -73.57 },
  { match: /berlin/i, city: "Berlin", lat: 52.52, lon: 13.4 },
  { match: /rotterdam/i, city: "Rotterdam", lat: 51.92, lon: 4.48 },
  { match: /amsterdam/i, city: "Amsterdam", lat: 52.37, lon: 4.9 },
  { match: /paris/i, city: "Paris", lat: 48.86, lon: 2.35 },
  { match: /london/i, city: "London", lat: 51.5, lon: -0.12 },
  { match: /manchester/i, city: "Manchester", lat: 53.48, lon: -2.24 },
  { match: /dublin/i, city: "Dublin", lat: 53.35, lon: -6.26 },
  { match: /frankfurt/i, city: "Frankfurt", lat: 50.11, lon: 8.68 },
  { match: /hamburg/i, city: "Hamburg", lat: 53.55, lon: 9.99 },
  { match: /munich|münchen/i, city: "Munich", lat: 48.14, lon: 11.58 },
  { match: /vienna|wien/i, city: "Vienna", lat: 48.21, lon: 16.37 },
  { match: /valencia/i, city: "Valencia", lat: 39.47, lon: -0.38 },
  { match: /barcelona/i, city: "Barcelona", lat: 41.39, lon: 2.17 },
];

export type Pin = { frame: MapFrame["name"]; x: number; y: number; cities: string[]; races: number; label: string };
export type RaceMap = { frames: MapFrame[]; pins: Pin[]; unmapped: string[]; cities: number; countries: number };

const R = Math.PI / 180;
const Y = (lat: number) => Math.log(Math.tan(Math.PI / 4 + (lat * R) / 2));

export function placeFor(race: string) {
  return PLACES.find((p) => p.match.test(race));
}

/** Groups finishes by city, projects them into the US or Europe frame and merges pins that would overlap. */
export function buildRaceMap(races: Race[] = []): RaceMap {
  const byCity = new Map<string, { lat: number; lon: number; n: number }>();
  const unmapped = new Set<string>();
  for (const r of races) {
    const p = placeFor(r.race);
    if (!p) {
      if (r.race.trim()) unmapped.add(r.race.trim());
      continue;
    }
    const c = byCity.get(p.city) ?? { lat: p.lat, lon: p.lon, n: 0 };
    c.n++;
    byCity.set(p.city, c);
  }

  type Raw = { frame: MapFrame; x: number; y: number; city: string; n: number };
  const raw: Raw[] = [];
  let europe = 0;
  let americas = 0;
  for (const [city, c] of byCity) {
    const frame = MAP_FRAMES.find((f) => {
      const x = f.k * (c.lon - f.lon0) * R;
      const y = f.k * (Y(f.lat1) - Y(c.lat));
      return x >= 0 && x <= f.W && y >= 0 && y <= f.H;
    });
    if (!frame) {
      unmapped.add(city);
      continue;
    }
    if (frame.name === "eu") europe++;
    else americas++;
    raw.push({ frame, x: frame.k * (c.lon - frame.lon0) * R, y: frame.k * (Y(frame.lat1) - Y(c.lat)), city, n: c.n });
  }

  // Merge pins closer than this many map pixels, biggest first, so the New York area reads as one dot.
  const MERGE = 9;
  raw.sort((a, b) => b.n - a.n);
  const pins: (Pin & { wx: number; wy: number })[] = [];
  for (const r of raw) {
    const hit = pins.find((p) => p.frame === r.frame.name && Math.hypot(p.x - r.x, p.y - r.y) < MERGE);
    if (hit) {
      hit.cities.push(r.city);
      // Keep the pin at the weighted centre of what it holds.
      hit.wx += r.x * r.n;
      hit.wy += r.y * r.n;
      hit.races += r.n;
      hit.x = hit.wx / hit.races;
      hit.y = hit.wy / hit.races;
    } else {
      pins.push({ frame: r.frame.name, x: r.x, y: r.y, cities: [r.city], races: r.n, label: r.city, wx: r.x * r.n, wy: r.y * r.n });
    }
  }
  // Short labels fit on the map; the tooltip lists every city a merged pin holds.
  for (const p of pins) p.label = p.cities[0];

  // Countries: the US and Canada frame plus each European city counted by a tiny lookup.
  const EU_COUNTRY: Record<string, string> = {
    Berlin: "DE", Frankfurt: "DE", Hamburg: "DE", Munich: "DE", Rotterdam: "NL", Amsterdam: "NL", Paris: "FR",
    London: "UK", Manchester: "UK", Dublin: "IE", Vienna: "AT", Valencia: "ES", Barcelona: "ES",
  };
  const countries = new Set<string>();
  for (const r of raw) countries.add(r.frame.name === "eu" ? EU_COUNTRY[r.city] ?? r.city : r.city === "Toronto" || r.city === "Montreal" ? "CA" : "US");
  void europe;
  void americas;

  return {
    frames: MAP_FRAMES,
    pins: pins.map(({ wx, wy, ...p }) => (void wx, void wy, { ...p, x: Math.round(p.x * 10) / 10, y: Math.round(p.y * 10) / 10 })),
    unmapped: [...unmapped],
    cities: raw.length,
    countries: countries.size,
  };
}
