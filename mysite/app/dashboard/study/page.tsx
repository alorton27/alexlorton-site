import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { loadStudyContent, storageConfigured } from "@/lib/study/store";
import { studyFontVars } from "@/components/study/fonts";
import StudyAdmin from "@/components/study/admin/StudyAdmin";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Study admin", robots: { index: false, follow: false } };

export default async function StudyAdminPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login?callbackUrl=/dashboard/study");

  const { content, updatedAt, source } = await loadStudyContent({ fresh: true });
  return (
    <div className={studyFontVars}>
      <StudyAdmin
        initial={content}
        initialUpdatedAt={updatedAt}
        canSave={storageConfigured()}
        source={source}
      />
    </div>
  );
}
