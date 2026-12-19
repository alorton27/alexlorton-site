import { studyFontVars } from "@/components/study/fonts";
import ToolBar from "@/components/study/ToolBar";
import { getStudyContent } from "@/lib/study/store";
import { toolPath } from "@/lib/study/hidden-tools";

/** The project pages (/fun/*): a slim bar back to the study instead of the old site header. */
export default async function ToolsLayout({ children }: { children: React.ReactNode }) {
  const content = await getStudyContent();
  // Tool names come from the Projects list in the admin, so renaming one there renames it here.
  const names: Record<string, string> = {};
  for (const r of content.lab.rows) if (r.href?.startsWith("/")) names[toolPath(r.href)] = r.a;
  return (
    <div className={studyFontVars}>
      <ToolBar names={names} />
      {children}
    </div>
  );
}
