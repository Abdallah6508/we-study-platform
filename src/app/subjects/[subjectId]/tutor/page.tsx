import { notFound } from "next/navigation";
import Link from "next/link";
import { Bot } from "lucide-react";
import { getAllSubjectIds, getSubjectMeta } from "@/lib/subjects";
import { TutorChatPanel } from "@/components/TutorDrawer";

export function generateStaticParams() {
  return getAllSubjectIds().map((subjectId) => ({ subjectId }));
}

export default async function TutorPage({
  params,
}: {
  params: Promise<{ subjectId: string }>;
}) {
  const { subjectId } = await params;
  const subject = getSubjectMeta(subjectId);
  if (!subject) notFound();

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--bg-accent-soft)] text-[var(--accent)]">
            <Bot className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-[var(--text-primary)]">
              بوت المنهج الذكي — {subject.nameAr}
            </h1>
            <p className="text-xs text-[var(--text-muted)]">
              مجاني بالكامل — بيبحث في كل صفحات الكتب ويشرحلك الإجابة ببساطة من المنهج فقط
            </p>
          </div>
        </div>
        <Link
          href={`/subjects/${subjectId}`}
          className="btn-secondary rounded-xl px-3 py-1.5 text-xs font-medium"
        >
          الرجوع للمادة
        </Link>
      </div>

      <div className="calm-card h-[calc(100vh-14rem)] min-h-[500px] overflow-hidden">
        <TutorChatPanel subjectId={subjectId} />
      </div>
    </div>
  );
}
