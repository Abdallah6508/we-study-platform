"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Atom,
  BookOpen,
  Calculator,
  ClipboardCheck,
  Code2,
  Globe,
  Languages,
  Moon,
  Radio,
  Shield,
  TrendingUp,
} from "lucide-react";
import type { SubjectSummary } from "@/types/curriculum";
import { BidiText } from "@/components/BidiText";

export function SubjectIcon({
  icon,
  className,
}: {
  icon: string;
  className?: string;
}) {
  switch (icon) {
    case "shield":
      return <Shield className={className} />;
    case "code":
      return <Code2 className={className} />;
    case "radio":
      return <Radio className={className} />;
    case "atom":
      return <Atom className={className} />;
    case "calculator":
      return <Calculator className={className} />;
    case "languages":
      return <Languages className={className} />;
    case "globe":
      return <Globe className={className} />;
    case "trending":
      return <TrendingUp className={className} />;
    case "moon":
      return <Moon className={className} />;
    default:
      return <BookOpen className={className} />;
  }
}

export function SubjectCard({
  subject,
  completedLessonsCount,
}: {
  subject: SubjectSummary;
  completedLessonsCount: number;
}) {
  const hasContent = subject.unitCount > 0;
  const pct =
    subject.lessonCount > 0
      ? Math.round((completedLessonsCount / subject.lessonCount) * 100)
      : 0;

  return (
    <div className="calm-card flex flex-col justify-between p-5 transition hover:border-[var(--border-strong)]">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--bg-accent-soft)] text-[var(--accent)]">
              <SubjectIcon icon={subject.icon} className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[var(--text-primary)]">
                {subject.nameAr}
              </h3>
              <p dir="ltr" className="text-left text-xs text-[var(--text-muted)]">
                {subject.nameEn}
              </p>
            </div>
          </div>

          {hasContent && (
            <span className="text-xs font-medium tabular-nums text-[var(--text-muted)]">
              {subject.questionCount} سؤال
            </span>
          )}
        </div>

        <p className="mt-2.5 text-xs leading-6 text-[var(--text-secondary)]">
          <BidiText text={subject.descriptionAr} />
        </p>

        {hasContent && (
          <div className="mt-3.5">
            <div className="mb-1 flex items-center justify-between text-[11px] tabular-nums text-[var(--text-muted)]">
              <span>
                {subject.unitCount} وحدات • {subject.lessonCount} درساً
              </span>
              <span>
                أنجزت {completedLessonsCount}/{subject.lessonCount} ({pct}%)
              </span>
            </div>
            <div className="h-1 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
              <div
                className="h-full rounded-full bg-[var(--accent)] transition-all"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        )}
      </div>

      <div className="mt-4 flex items-center gap-2 border-t border-[var(--border-soft)] pt-3.5">
        <Link
          href={`/subjects/${subject.id}`}
          className="btn-primary inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold"
        >
          <span>فتح الدروس</span>
          <ArrowLeft className="h-3.5 w-3.5" />
        </Link>
        <Link
          href={`/subjects/${subject.id}/quiz`}
          className="btn-secondary inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium"
        >
          <ClipboardCheck className="h-3.5 w-3.5 text-[var(--accent)]" />
          <span>اختبارات</span>
        </Link>
      </div>
    </div>
  );
}
