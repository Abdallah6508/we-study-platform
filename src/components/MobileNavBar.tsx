"use client";

import React from "react";
import Link from "next/link";
import { BookOpen, Bot, ClipboardCheck, FlaskConical } from "lucide-react";

export function MobileNavBar({
  pathname,
  activeSubjectId,
  showLabsLink,
}: {
  pathname: string | null;
  activeSubjectId: string;
  showLabsLink: boolean;
}) {
  return (
    <nav
      aria-label="التنقل على الموبايل"
      className="flex items-center gap-1 overflow-x-auto border-t border-[var(--border-soft)] bg-[var(--bg-page)]/80 px-3 py-1.5 text-xs md:hidden"
    >
      <Link
        href="/"
        className={`inline-flex shrink-0 items-center gap-1 rounded-md px-2.5 py-1 font-medium ${
          pathname === "/"
            ? "bg-[var(--bg-accent-soft)] text-[var(--accent)]"
            : "text-[var(--text-secondary)]"
        }`}
      >
        <BookOpen className="h-3.5 w-3.5" />
        <span>المواد</span>
      </Link>
      <Link
        href={`/subjects/${activeSubjectId}`}
        className={`shrink-0 rounded-md px-2.5 py-1 font-medium ${
          pathname === `/subjects/${activeSubjectId}`
            ? "bg-[var(--bg-accent-soft)] text-[var(--accent)]"
            : "text-[var(--text-secondary)]"
        }`}
      >
        التخصص
      </Link>
      <Link
        href={`/subjects/${activeSubjectId}/quiz`}
        className={`inline-flex shrink-0 items-center gap-1 rounded-md px-2.5 py-1 font-medium ${
          pathname?.includes("/quiz")
            ? "bg-[var(--bg-accent-soft)] text-[var(--accent)]"
            : "text-[var(--text-secondary)]"
        }`}
      >
        <ClipboardCheck className="h-3.5 w-3.5" />
        <span>الاختبارات</span>
      </Link>
      {showLabsLink && (
        <Link
          href="/subjects/networks-cybersecurity/labs"
          className={`inline-flex shrink-0 items-center gap-1 rounded-md px-2.5 py-1 font-medium ${
            pathname?.includes("/labs")
              ? "bg-[var(--bg-accent-soft)] text-[var(--accent)]"
              : "text-[var(--text-secondary)]"
          }`}
        >
          <FlaskConical className="h-3.5 w-3.5" />
          <span>العملي</span>
        </Link>
      )}
      <Link
        href={`/subjects/${activeSubjectId}/tutor`}
        className={`inline-flex shrink-0 items-center gap-1 rounded-md px-2.5 py-1 font-medium ${
          pathname?.includes("/tutor")
            ? "bg-[var(--bg-accent-soft)] text-[var(--accent)]"
            : "text-[var(--text-secondary)]"
        }`}
      >
        <Bot className="h-3.5 w-3.5" />
        <span>البوت</span>
      </Link>
    </nav>
  );
}
