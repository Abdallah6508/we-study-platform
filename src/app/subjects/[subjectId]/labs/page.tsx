import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getAllSubjectIds, getSubjectMeta } from "@/lib/subjects";
import { PracticalStudio } from "@/components/PracticalStudio";

export function generateStaticParams() {
  return getAllSubjectIds().map((subjectId) => ({ subjectId }));
}

export default async function PracticalLabsPage({
  params,
}: {
  params: Promise<{ subjectId: string }>;
}) {
  const { subjectId } = await params;
  const subject = getSubjectMeta(subjectId);
  if (!subject) notFound();

  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-12 text-center text-sm text-[var(--text-muted)]">
          جاري تحميل المعمل العملي والامتحانات...
        </div>
      }
    >
      <PracticalStudio
        subjectId={subjectId}
        subjectNameAr={subject.nameAr}
      />
    </Suspense>
  );
}
