import StudyScene from "@/components/study/StudyScene";
import { studyFontVars } from "@/components/study/fonts";
import { getStudyContent } from "@/lib/study/content";

export default async function HomePage() {
  const content = await getStudyContent();
  return (
    <main className={studyFontVars}>
      <StudyScene content={content} />
    </main>
  );
}
