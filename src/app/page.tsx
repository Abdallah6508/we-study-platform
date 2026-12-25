import { getAllSubjectsSummary } from "@/lib/subjects";
import { HomeClient } from "@/components/HomeClient";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const subjects = getAllSubjectsSummary();
  return <HomeClient subjects={subjects} />;
}
