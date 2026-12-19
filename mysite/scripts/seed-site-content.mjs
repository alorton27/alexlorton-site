// Seeds (or resets) the Study content row from content/site-content.json.
// Usage: SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... [SITE_CONTENT_ROW=study] npm run seed:content
// Refuses to overwrite an existing row unless you pass --force.
import { readFile } from "node:fs/promises";

const url = process.env.SUPABASE_URL?.replace(/\/+$/, "");
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
const row = process.env.SITE_CONTENT_ROW || "study";
if (!url || !key) { console.error("Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY."); process.exit(1); }

const headers = { apikey: key, "content-type": "application/json" };
if (key.startsWith("eyJ")) headers.authorization = `Bearer ${key}`;

const existing = await fetch(`${url}/rest/v1/site_content?id=eq.${row}&select=id`, { headers }).then((r) => r.json());
if (existing.length && !process.argv.includes("--force")) {
  console.error(`Row "${row}" already exists. Pass --force to overwrite it with the JSON file.`);
  process.exit(1);
}
const data = JSON.parse(await readFile(new URL("../content/site-content.json", import.meta.url), "utf8"));
const res = await fetch(`${url}/rest/v1/site_content?on_conflict=id`, {
  method: "POST",
  headers: { ...headers, prefer: "resolution=merge-duplicates,return=minimal" },
  body: JSON.stringify([{ id: row, data, updated_at: new Date().toISOString() }]),
});
console.log(res.ok ? `Seeded "${row}".` : `Failed: ${res.status} ${await res.text()}`);
