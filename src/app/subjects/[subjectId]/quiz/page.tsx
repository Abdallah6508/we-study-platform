import { Suspense } from "react";
import { notFound } from "next/navigation";
import {
  getAllSubjectIds,
  getSubjectMeta,
  getSubjectUnits,
} from "@/lib/subjects";
import { QuizEngine } from "@/components/QuizEngine";

export function generateStaticParams() {
  return getAllSubjectIds().map((subjectId) => ({ subjectId }));
}

export default async function QuizPage({
  params,
}: {
  params: Promise<{ subjectId: string }>;
}) {
  const { subjectId } = await params;
  const subject = getSubjectMeta(subjectId);
  if (!subject) notFound();

  const units = getSubjectUnits(subjectId);

  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-4xl px-4 py-12 text-center text-sm text-[var(--text-muted)]">
          جاري تجهيز مركز الاختبارات...
        </div>
      }
    >
      <QuizEngine
        subjectId={subjectId}
        subjectNameAr={subject.nameAr}
        units={units}
      />
    </Suspense>
  );
}
