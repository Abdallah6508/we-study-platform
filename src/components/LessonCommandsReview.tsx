"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { FlaskConical, Terminal } from "lucide-react";
import {
  getCommandsForLesson,
  getCommandsForUnit,
} from "@/lib/lessonCommands";
import { NETWORKS_PRACTICAL_LABS } from "@/data/practical/networks-practical";
import { CommandGuidePanel } from "@/components/CommandGuidePanel";
import { BidiText } from "@/components/BidiText";

export function LessonCommandsReview({
  subjectId,
  unitNumber,
  lessonId,
  onOpenPdfPage,
}: {
  subjectId: string;
  unitNumber: number;
  lessonId: string;
  onOpenPdfPage?: (page: number) => void;
}) {
  const commands = useMemo(
    () => getCommandsForLesson(subjectId, lessonId),
    [subjectId, lessonId]
  );

  const unitCommandsCount = useMemo(
    () => getCommandsForUnit(subjectId, unitNumber).length,
    [subjectId, unitNumber]
  );

  const relatedLab = useMemo(
    () =>
      subjectId === "networks-cybersecurity"
        ? NETWORKS_PRACTICAL_LABS.find((l) => l.lessonIds.includes(lessonId)) ||
          NETWORKS_PRACTICAL_LABS.find((l) => l.unitNumber === unitNumber) ||
          null
        : null,
    [subjectId, lessonId, unitNumber]
  );

  if (subjectId !== "networks-cybersecurity") return null;

  // Lesson has direct textbook CLI / Bash / RouterOS / Python / GUI commands
  if (commands.length > 0) {
    const labHref = relatedLab
      ? `/subjects/${subjectId}/labs?tab=labs&unit=${unitNumber}&lab=${relatedLab.id}`
      : `/subjects/${subjectId}/labs?tab=labs&unit=${unitNumber}`;

    return (
      <CommandGuidePanel
        id="lesson-commands-review"
        subjectId={subjectId}
        commands={commands}
        titleAr={`شرح ومراجعة كل كوماندات الدرس (${commands.length} أمر من الكتاب)`}
        subtitleAr="كل أمر في الدرس مشروح بالوضع (Prompt)، وتفكيك كل كلمة فيه، ومثال الكتاب، والناتج المتوقع — وتقدر تختبر حفظك للأوامر فوراً!"
        onOpenPdfPage={onOpenPdfPage}
        headerLink={{
          href: labHref,
          labelAr:
            unitCommandsCount > commands.length
              ? `لابات وكل كوماندات Unit ${unitNumber} (${unitCommandsCount} أمر)`
              : `لابات وامتحان Unit ${unitNumber}`,
        }}
      />
    );
  }

  // Conceptual lesson inside a practical unit (Units 18, 19, 20, 24) — be 100% honest (no invented CLI)
  // while guiding the student straight to the matching Architecture/Practical Lab & full Unit Commands Guide!
  if ([18, 19, 20, 24].includes(unitNumber) && unitCommandsCount > 0) {
    const labHref = relatedLab
      ? `/subjects/${subjectId}/labs?tab=labs&unit=${unitNumber}&lab=${relatedLab.id}`
      : `/subjects/${subjectId}/labs?tab=labs&unit=${unitNumber}`;

    return (
      <section
        id="lesson-commands-review"
        dir="rtl"
        className="calm-card flex flex-col justify-between gap-4 border-[var(--accent)]/25 bg-[var(--bg-accent-soft)]/35 p-5 sm:flex-row sm:items-center"
      >
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)]/15 text-[var(--accent)]">
            <Terminal className="h-4.5 w-4.5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-[var(--text-primary)] sm:text-base">
              <BidiText text={`ملحوظة عملية — كوماندات ولابات Unit ${unitNumber}`} />
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
              <BidiText
                text={`الدرس ده في الكتاب نظري/تصميمي بدون أوامر CLI جديدة؛ تقدر تفتح ${
                  relatedLab ? `لاب "${relatedLab.titleAr}"` : `لابات Unit ${unitNumber}`
                } وتراجع شرح كل كوماندات الوحدة ${unitNumber} بالكامل (${unitCommandsCount} أمر من الكتاب) من المعمل العملي.`}
              />
            </p>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <Link
            href={labHref}
            className="btn-primary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold"
          >
            <FlaskConical className="h-3.5 w-3.5" />
            <span>
              <BidiText text={`افتح لاب Unit ${unitNumber}`} />
            </span>
          </Link>
          <Link
            href={`/subjects/${subjectId}/labs?tab=labs&unit=${unitNumber}#unit-commands-guide`}
            className="btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold"
          >
            <Terminal className="h-3.5 w-3.5 text-[var(--accent)]" />
            <span>
              <BidiText text={`شرح كل كوماندات Unit ${unitNumber} (${unitCommandsCount} أمر)`} />
            </span>
          </Link>
        </div>
      </section>
    );
  }

  return null;
}
