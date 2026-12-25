import { notFound } from "next/navigation";
import { getSubjectMeta, getSubjectUnits } from "@/lib/subjects";
import { SubjectDashboardClient } from "@/components/SubjectDashboardClient";

export const dynamic = "force-dynamic";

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
