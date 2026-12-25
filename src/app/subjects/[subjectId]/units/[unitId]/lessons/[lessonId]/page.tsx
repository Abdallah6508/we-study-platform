import { Suspense } from "react";
import { notFound } from "next/navigation";
import {
  getAllSubjectIds,
  getLessonById,
  getSubjectMeta,
  getSubjectUnits,
} from "@/lib/subjects";
import { LessonStudio } from "@/components/LessonStudio";

export function generateStaticParams() {
  const params: { subjectId: string; unitId: string; lessonId: string }[] = [];
  for (const subjectId of getAllSubjectIds()) {
    const units = getSubjectUnits(subjectId);
    for (const unit of units) {
      for (const lesson of unit.lessons) {
        params.push({
          subjectId,
          unitId: unit.id,
          lessonId: lesson.id,
        });
      }
    }
  }
  return params;
}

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
