import styles from "./blog.module.css";
import sanitizeHtml from "sanitize-html";
import { XMLParser } from "fast-xml-parser";

type Post = {
  title: string;
  link: string;
  pubDate: string;
  bodyHtml: string; // sanitized, full HTML
};

// Safely convert XML node (string | {__cdata|#text|...}) to string
function textify(v: any): string {
  if (v == null) return "";
  if (typeof v === "string") return v;
  if (typeof v === "object") {
    // common shapes from fast-xml-parser
    if (typeof v.__cdata === "string") return v.__cdata;
    if (typeof v["#text"] === "string") return v["#text"];
    // last resort: first string value
    const firstStr = Object.values(v).find((x) => typeof x === "string");
    if (firstStr) return String(firstStr);
  }
  return String(v);
}

async function fetchPosts(): Promise<Post[]> {
  const controller = new AbortController();
  const to = setTimeout(() => controller.abort(), 4000);

  try {
    const res = await fetch("https://alexlorton.substack.com/feed", {
      next: { revalidate: 1800 },
      signal: controller.signal,
      headers: { Accept: "application/rss+xml, text/xml" },
    });
    clearTimeout(to);
    if (!res.ok) return [];

    const xml = await res.text();
    const parser = new XMLParser({
      ignoreAttributes: false,
      attributeNamePrefix: "@_",
      cdataPropName: "__cdata",
      processEntities: true,
    });
    const parsed = parser.parse(xml);
    const items = parsed?.rss?.channel?.item ?? [];

    return items.map((it: any): Post => {
      const title = textify(it?.title);
      const link = textify(it?.link);
      const pubDate = textify(it?.pubDate);

      const raw =
        it?.["content:encoded"]?.__cdata ??
        it?.["content:encoded"] ??
        it?.description ??
        "";
      const rawHtml = typeof raw === "string" ? raw : textify(raw);

      const bodyHtml = sanitizeHtml(rawHtml, {
        allowedTags: sanitizeHtml.defaults.allowedTags.concat([
          "img",
          "figure",
          "figcaption",
          "iframe",
        ]),
        allowedAttributes: {
          ...sanitizeHtml.defaults.allowedAttributes,
          img: [
            "src",
            "alt",
            "title",
            "width",
            "height",
            "srcset",
            "sizes",
            "loading",
          ],
          a: ["href", "name", "target", "rel"],
          iframe: ["src", "width", "height", "allow", "allowfullscreen"],
        },
        transformTags: {
          a: (tagName, attribs) => ({
            tagName: "a",
            attribs: {
              ...attribs,
              rel: attribs.rel ?? "noopener noreferrer",
              target: attribs.target ?? "_blank",
            },
          }),
        },
      });

      return { title, link, pubDate, bodyHtml };
    });
  } catch {
    return [];
  }
}

const slug = (link: string, i: number) => {
  const m = link.match(/\/p\/([a-z0-9-]+)/i);
  return m ? m[1] : `post-${i + 1}`;
};
const fmt = (d: string, month: "short" | "long" = "short") =>
  d ? new Date(d).toLocaleDateString("en-US", { year: "numeric", month, day: "numeric", timeZone: "America/New_York" }) : "";

export const metadata = { title: "Blog · Alex Lorton", description: "Re:Start, Alex Lorton’s Substack." };

export default async function BlogPage() {
  const posts = await fetchPosts();

  return (
    <div className={styles.page}>
      <main className={styles.wrap}>
        <p className={styles.kicker}>Blog</p>
        <h1 className={styles.title}>Re:Start</h1>
        <p className={styles.subtitle}>
          Notes on building companies, running and whatever I’m chewing on. Written on{" "}
          <a href="https://alexlorton.substack.com" target="_blank" rel="noopener noreferrer">
            Substack
          </a>
          , shown here.
        </p>

        {posts.length === 0 ? (
          <p className={styles.empty}>
            The posts couldn’t be loaded just now.{" "}
            <a href="https://alexlorton.substack.com" target="_blank" rel="noopener noreferrer">
              Read them on Substack
            </a>
            .
          </p>
        ) : (
          <nav aria-label="Posts">
            <ul className={styles.toc}>
              {posts.map((p, i) => (
                <li key={p.link}>
                  <a href={`#${slug(p.link, i)}`}>
                    <span className={styles.tocTitle}>{p.title}</span>
                    <span className={styles.tocDate}>{fmt(p.pubDate)}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}

        {posts.map((p, i) => (
          <article key={p.link} id={slug(p.link, i)} className={styles.post}>
            <header className={styles.header}>
              <h2 className={styles.postTitle}>{p.title}</h2>
              {p.pubDate && (
                <time className={styles.date} dateTime={new Date(p.pubDate).toISOString()}>
                  {fmt(p.pubDate, "long")}
                </time>
              )}
            </header>

            {/* Full Substack HTML, sanitised above (includes the hero image) */}
            <div className={styles.body} dangerouslySetInnerHTML={{ __html: p.bodyHtml }} />

            <p className={styles.canonical}>
              <a href={p.link} target="_blank" rel="noopener noreferrer">
                Comment or share on Substack ↗
              </a>
            </p>
          </article>
        ))}
      </main>
    </div>
  );
}
