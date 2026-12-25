import { notFound } from "next/navigation";
import {
  getAllSubjectIds,
  getSubjectMeta,
  getSubjectUnits,
} from "@/lib/subjects";
import { SubjectDashboardClient } from "@/components/SubjectDashboardClient";

export function generateStaticParams() {
  return getAllSubjectIds().map((subjectId) => ({ subjectId }));
}

export default async function SubjectPage({
  params,
}: {
  params: Promise<{ subjectId: string }>;
}) {
  const { subjectId } = await params;
  const subject = getSubjectMeta(subjectId);
  if (!subject) notFound();

  const units = getSubjectUnits(subjectId);
  return <SubjectDashboardClient subject={subject} units={units} />;
}
