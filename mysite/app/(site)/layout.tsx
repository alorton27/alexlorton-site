import Header, { type FunLink } from "@/components/Header";
import { getStudyContent } from "@/lib/study/store";
import { toolPath } from "@/lib/study/hidden-tools";

const FUN: FunLink[] = [
  { href: "/fun/relax", label: "Relax" },
  { href: "/fun/timer", label: "Timer" },
  { href: "/fun/whiteboard", label: "White Board" },
  { href: "/fun/game", label: "Game" },
  { href: "/fun/pizza-party", label: "Pizza Party" },
];

/** Header and footer for the classic pages (About, Blog, Contact, Fun tools, dashboard). */
export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  // Tools switched off in the admin (Projects) drop out of the Fun menu.
  const content = await getStudyContent();
  const hidden = new Set(content.lab.rows.filter((r) => r.hidden && r.href).map((r) => toolPath(r.href!)));
  const fun = FUN.filter((l) => !hidden.has(l.href));

  return (
    <>
      <Header fun={fun} />
      <div className="min-h-screen">{children}</div>
      <footer className="border-t mt-16">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 py-6 text-sm text-neutral-600 dark:text-neutral-400 flex items-center justify-between">
          <p>© {new Date().getFullYear()} Alex Lorton</p>
          <div className="flex gap-4">
            <a href="/privacy" className="underline">
              Privacy
            </a>
            <a href="mailto:alex@alexlorton.com" className="underline">
              Contact
            </a>
          </div>
        </div>
      </footer>
    </>
  );
}
