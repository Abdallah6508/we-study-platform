import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getLessonById, getSubjectMeta } from "@/lib/subjects";
import { LessonStudio } from "@/components/LessonStudio";

export const dynamic = "force-dynamic";

export default async function LessonPage({
  params,
}: {
  params: Promise<{ subjectId: string; unitId: string; lessonId: string }>;
}) {
  const { subjectId, unitId, lessonId } = await params;
  const subject = getSubjectMeta(subjectId);
  if (!subject) notFound();

  const data = getLessonById(subjectId, unitId, lessonId);
  if (!data) notFound();

  const lessonQuestionsCount = data.unit.questions.filter(
    (q) => q.lessonId === data.lesson.id
  ).length;

  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-5xl px-4 py-12 text-center text-sm text-[var(--text-muted)]">
          جاري تحميل الدرس...
        </div>
      }
    >
      <LessonStudio
        subjectId={subjectId}
        subjectNameAr={subject.nameAr}
        subjectLanguage={subject.language || "bilingual_en"}
        unit={data.unit}
        lesson={data.lesson}
        prevLesson={data.prevLesson}
        nextLesson={data.nextLesson}
        lessonQuestionsCount={lessonQuestionsCount}
      />
    </Suspense>
  );
}
