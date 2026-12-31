"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  Bot,
  CheckCircle2,
  ClipboardCheck,
  Columns2,
  Download,
  FileText,
  FlaskConical,
  PlayCircle,
  Video,
} from "lucide-react";
import type { SubjectMeta, UnitData } from "@/types/curriculum";
import { useStudyProgress } from "@/lib/progress";
import { useAppShell } from "@/components/AppShell";
import { PdfBookReader } from "@/components/PdfBookReader";
import { BidiText } from "@/components/BidiText";

interface ActiveBookModal {
  url: string;
  title: string;
  totalPages: number;
  page: number;
}

export function SubjectDashboardClient({
  subject,
  units,
}: {
  subject: SubjectMeta;
  units: UnitData[];
}) {
  const [termFilter, setTermFilter] = useState<"all" | 1 | 2>("all");
  const [activeBook, setActiveBook] = useState<ActiveBookModal | null>(null);
  const { isLessonCompleted, hydrated } = useStudyProgress();
  const { openTutor } = useAppShell();
  const isArabicBook = subject.language === "ar";

  const hasTerm1 = units.some((u) => u.term === 1);
  const hasTerm2 = units.some((u) => u.term === 2);
  const visibleUnits =
    termFilter === "all"
      ? units
      : units.filter((u) => u.term === termFilter);

  const totalLessons = units.reduce((a, u) => a + u.lessons.length, 0);
  const totalQuestions = units.reduce((a, u) => a + u.questions.length, 0);
  const completedLessons = hydrated
    ? units.reduce(
        (a, u) =>
          a + u.lessons.filter((l) => isLessonCompleted(subject.id, l.id)).length,
        0
      )
    : 0;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      {/* Subject Header */}
      <section className="calm-card p-6">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <Link
              href="/"
              className="text-xs text-[var(--text-muted)] hover:text-[var(--accent)]"
            >
              ← كل المواد
            </Link>
            <h1 className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
              <BidiText text={subject.nameAr} />
            </h1>
            <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-[var(--text-muted)]">
              <bdi dir="ltr" className="bidi-ltr font-medium">
                {subject.nameEn}
              </bdi>
              <span>•</span>
              <span>
                <BidiText text={subject.schoolAr} />
              </span>
            </p>
            <p className="mt-2 max-w-2xl text-sm text-[var(--text-secondary)]">
              <BidiText text={subject.descriptionAr} />
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {subject.id === "networks-cybersecurity" && (
              <Link
                href={`/subjects/${subject.id}/labs`}
                className="btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold shadow-sm"
              >
                <FlaskConical className="h-4 w-4" />
                <span>العملي واللابات والامتحانات العملية</span>
              </Link>
            )}
            <Link
              href={`/subjects/${subject.id}/quiz`}
              className={`${
                subject.id === "networks-cybersecurity" ? "btn-secondary" : "btn-primary"
              } inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold`}
            >
              <ClipboardCheck className="h-4 w-4" />
              <span>امتحان شامل ({totalQuestions} سؤال)</span>
            </Link>
            <button
              type="button"
              onClick={() => openTutor(subject.id)}
              className="btn-secondary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-medium"
            >
              <Bot className="h-4 w-4 text-[var(--accent)]" />
              <span>اسأل البوت في المادة</span>
            </button>
          </div>
        </div>

        {/* Term Tabs & Progress */}
        {units.length > 0 && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-soft)] pt-4">
            <div className="flex items-center gap-1.5">
              {(
                [
                  { id: "all" as const, label: `الكل (${units.length} وحدات)` },
                  ...(hasTerm1
                    ? [{ id: 1 as const, label: "الترم الأول" }]
                    : []),
                  ...(hasTerm2
                    ? [{ id: 2 as const, label: "الترم الثاني" }]
                    : []),
                ]
              ).map((tab) => (
                <button
                  key={String(tab.id)}
                  type="button"
                  onClick={() => setTermFilter(tab.id)}
                  className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                    termFilter === tab.id
                      ? "bg-[var(--bg-accent-soft)] text-[var(--accent)]"
                      : "text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="text-xs text-[var(--text-muted)]">
              أنجزت{" "}
              <strong className="text-[var(--text-primary)]">
                {completedLessons} / {totalLessons}
              </strong>{" "}
              درس
            </div>
          </div>
        )}
      </section>

      {units.length === 0 && (
        <section className="calm-card mt-6 p-8 text-center">
          <BookOpen className="mx-auto mb-3 h-10 w-10 text-[var(--accent)] opacity-70" />
          <h2 className="text-base font-bold text-[var(--text-primary)]">
            جاري استخراج وتجهيز كتب {subject.nameAr}
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-xs leading-6 text-[var(--text-secondary)]">
            <BidiText text="أول ما نخلص قراءة وتلخيص ملفات المادة من Google Drive هتظهر هنا كل الوحدات والدروس والكتب المقسومة والاختبارات تلقائياً." />
          </p>
          <Link
            href="/"
            className="btn-secondary mt-5 inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-medium"
          >
            الرجوع لباقي مواد قسمك
          </Link>
        </section>
      )}

      {/* Units List */}
      <div className="mt-6 space-y-5">
        {visibleUnits.map((unit) => {
          const unitCompleted = hydrated
            ? unit.lessons.filter((l) => isLessonCompleted(subject.id, l.id)).length
            : 0;
          const unitPct =
            unit.lessons.length > 0
              ? Math.round((unitCompleted / unit.lessons.length) * 100)
              : 0;

          return (
            <section
              key={unit.id}
              id={`unit-${unit.unitNumber}`}
              className="calm-card overflow-hidden"
            >
              {/* Unit Header */}
              <div className="border-b border-[var(--border-soft)] bg-[var(--bg-surface)] p-5">
                <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span dir="ltr" className="bidi-ltr rounded-lg bg-[var(--bg-accent-soft)] px-2.5 py-0.5 text-xs font-bold text-[var(--accent)]">
                        Unit {unit.unitNumber}
                      </span>
                      <span className="calm-pill rounded-lg px-2 py-0.5 text-[11px]">
                        {unit.term === 1 ? "الترم الأول" : "الترم الثاني"}
                      </span>
                      <span className="text-xs text-[var(--text-muted)]">
                        {unit.lessons.length} دروس • {unit.questions.length} سؤال • {unit.totalPages} صفحة
                      </span>
                    </div>
                    <h2 className="mt-2 text-lg font-bold text-[var(--text-primary)]">
                      <BidiText text={unit.titleAr} />
                    </h2>
                    <p dir="ltr" className="text-left text-xs text-[var(--text-muted)]">
                      {unit.titleEn}
                    </p>
                    <p className="mt-1.5 text-xs text-[var(--text-secondary)]">
                      <BidiText text={unit.descriptionAr} />
                    </p>
                  </div>

                  {/* Unit Direct Actions */}
                  <div className="flex flex-wrap items-center gap-2">
                    {subject.id === "networks-cybersecurity" &&
                      [18, 19, 20, 24].includes(unit.unitNumber) && (
                        <>
                          <Link
                            href={`/subjects/${subject.id}/labs?tab=labs&unit=${unit.unitNumber}`}
                            className="btn-secondary inline-flex items-center gap-1.5 rounded-xl border-[var(--accent)]/40 bg-[var(--bg-accent-soft)]/60 px-3 py-2 text-xs font-semibold text-[var(--accent)]"
                            title="افتح اللابات وشرح كل كوماندات الوحدة دي"
                          >
                            <FlaskConical className="h-3.5 w-3.5" />
                            <span>
                              <BidiText text={`لابات وأوامر Unit ${unit.unitNumber}`} />
                            </span>
                          </Link>
                          <Link
                            href={`/subjects/${subject.id}/labs?tab=exams&scope=unit-${unit.unitNumber}`}
                            className="btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium"
                            title="امتحن عملي على الوحدة دي"
                          >
                            <ClipboardCheck className="h-3.5 w-3.5 text-[var(--accent)]" />
                            <span>
                              <BidiText text={`امتحان عملي Unit ${unit.unitNumber}`} />
                            </span>
                          </Link>
                        </>
                      )}
                    <Link
                      href={`/subjects/${subject.id}/quiz?unit=${unit.unitNumber}`}
                      className="btn-primary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold"
                    >
                      <ClipboardCheck className="h-3.5 w-3.5" />
                      <span>اختبار الوحدة ({unit.questions.length})</span>
                    </Link>

                    <button
                      type="button"
                      onClick={() =>
                        setActiveBook({
                          url: unit.guidePdfUrl,
                          title: `كتاب الشرح — Unit ${unit.unitNumber}: ${unit.titleAr}`,
                          totalPages: unit.totalPages || 1,
                          page: 1,
                        })
                      }
                      className="btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium"
                      title="تصفح كتاب الشرح مباشرة داخل المنصة"
                    >
                      <BookOpen className="h-3.5 w-3.5 text-[var(--accent)]" />
                      <span>تصفح الكتاب</span>
                    </button>

                    {unit.qbPdfUrl && (
                      <button
                        type="button"
                        onClick={() =>
                          setActiveBook({
                            url: unit.qbPdfUrl!,
                            title: `بنك الأسئلة — Unit ${unit.unitNumber}: ${unit.titleAr}`,
                            totalPages: 1,
                            page: 1,
                          })
                        }
                        className="btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium"
                        title="تصفح بنك الأسئلة مباشرة داخل المنصة"
                      >
                        <FileText className="h-3.5 w-3.5 text-[var(--accent)]" />
                        <span>بنك الأسئلة</span>
                      </button>
                    )}

                    <a
                      href={unit.guidePdfUrl}
                      download
                      className="btn-secondary inline-flex items-center gap-1 rounded-xl px-2.5 py-2 text-xs font-medium"
                      title="تحميل كتاب الشرح PDF"
                    >
                      <Download className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                    </a>
                  </div>
                </div>

                {/* Unit progress bar */}
                <div className="mt-4 flex items-center gap-3">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                    <div
                      className="h-full rounded-full bg-[var(--success)] transition-all"
                      style={{ width: `${unitPct}%` }}
                    />
                  </div>
                  <span className="text-[11px] font-medium text-[var(--text-muted)]">
                    {unitCompleted}/{unit.lessons.length}
                  </span>
                </div>
              </div>

              {/* Lessons List */}
              <div className="divide-y divide-[var(--border-soft)] bg-[var(--bg-page)]/40">
                {unit.lessons.map((lesson) => {
                  const done = hydrated && isLessonCompleted(subject.id, lesson.id);
                  const qCount = unit.questions.filter(
                    (q) => q.lessonId === lesson.id
                  ).length;

                  return (
                    <div
                      key={lesson.id}
                      className="flex flex-col justify-between gap-3 px-5 py-3.5 transition hover:bg-[var(--bg-subtle)]/50 sm:flex-row sm:items-center"
                    >
                      <Link
                        href={`/subjects/${subject.id}/units/${unit.id}/lessons/${lesson.id}`}
                        className="flex flex-1 items-start gap-3"
                      >
                        <div
                          className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                            done
                              ? "bg-[var(--success-soft)] text-[var(--success)]"
                              : "bg-[var(--bg-surface)] text-[var(--text-secondary)] border border-[var(--border-soft)]"
                          }`}
                        >
                          {done ? (
                            <CheckCircle2 className="h-4 w-4" />
                          ) : (
                            lesson.lessonNumber
                          )}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-[var(--text-primary)] hover:text-[var(--accent)]">
                            <BidiText text={lesson.titleAr} />
                          </p>
                          <p
                            dir="ltr"
                            className="text-left text-xs text-[var(--text-muted)]"
                          >
                            {lesson.titleEn}
                          </p>
                          <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-[var(--text-muted)]">
                            <span className="inline-flex items-center gap-1">
                              <BookOpen className="h-3 w-3" />ص{" "}
                              <bdi dir="ltr" className="bidi-ltr">
                                {lesson.startPage}–{lesson.endPage}
                              </bdi>
                            </span>
                            {lesson.hasVideo && (
                              <span className="inline-flex items-center gap-1 rounded bg-[var(--success-soft)] px-1.5 py-0.5 font-medium text-[var(--success)]">
                                <Video className="h-3 w-3" /> فيديو جاهز
                              </span>
                            )}
                            {qCount > 0 && (
                              <span>• {qCount} سؤال</span>
                            )}
                          </div>
                        </div>
                      </Link>

                      <div className="flex shrink-0 items-center gap-2">
                        {qCount > 0 && (
                          <Link
                            href={`/subjects/${subject.id}/quiz?unit=${unit.unitNumber}&lesson=${lesson.id}`}
                            className="btn-secondary inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-medium"
                            title="اختبر نفسك في كل أنواع أسئلة الدرس"
                          >
                            <ClipboardCheck className="h-3.5 w-3.5 text-[var(--accent)]" />
                            <span>أسئلة ({qCount})</span>
                          </Link>
                        )}
                        <Link
                          href={`/subjects/${subject.id}/units/${unit.id}/lessons/${lesson.id}?pdf=1&page=${lesson.startPage}`}
                          className="btn-secondary inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-medium"
                          title="افتح الدرس مع الكتاب مقسوم"
                        >
                          <Columns2 className="h-3.5 w-3.5 text-[var(--accent)]" />
                          <span>مع الكتاب</span>
                        </Link>
                        <Link
                          href={`/subjects/${subject.id}/units/${unit.id}/lessons/${lesson.id}`}
                          className="btn-primary inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-[11px] font-semibold"
                        >
                          <PlayCircle className="h-3.5 w-3.5" />
                          <span>ابدأ الدرس</span>
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Dedicated Interactive Unit Question Bank Footer Banner */}
              {unit.questions.length > 0 && (() => {
                const mcqC = unit.questions.filter((q) => q.type === "mcq").length;
                const tfC = unit.questions.filter((q) => q.type === "tf").length;
                const compC = unit.questions.filter((q) => q.type === "complete").length;
                const matchC = unit.questions.filter((q) => q.type === "match").length;
                const shortC = unit.questions.filter((q) => q.type === "short").length;

                return (
                  <div className="mt-4 flex flex-col justify-between gap-4 rounded-xl border border-[var(--accent)]/30 bg-[var(--bg-accent-soft)]/55 p-4 sm:flex-row sm:items-center">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--accent)] text-[var(--on-accent)]">
                          <ClipboardCheck className="h-4 w-4" />
                        </span>
                        <h3 className="text-sm font-bold text-[var(--text-primary)]">
                          <BidiText
                            text={`بنك أسئلة Unit ${unit.unitNumber} التفاعلي (${unit.questions.length} سؤال)`}
                          />
                        </h3>
                      </div>
                      <p className="text-xs text-[var(--text-secondary)]">
                        حل أسئلة بنك الوحدة كلها بتصحيح فوري ذكي + شرح واضح ليه كل إجابة صح من الكتاب.
                      </p>
                      <div className="flex flex-wrap gap-1.5 pt-0.5 text-[11px] text-[var(--text-secondary)]">
                        {mcqC > 0 && (
                          <span className="rounded-md border border-[var(--border-soft)] bg-[var(--bg-surface)] px-2 py-0.5 font-medium">
                            اختياري: {mcqC}
                          </span>
                        )}
                        {tfC > 0 && (
                          <span className="rounded-md border border-[var(--border-soft)] bg-[var(--bg-surface)] px-2 py-0.5 font-medium">
                            صح وغلط: {tfC}
                          </span>
                        )}
                        {compC > 0 && (
                          <span className="rounded-md border border-[var(--border-soft)] bg-[var(--bg-surface)] px-2 py-0.5 font-medium">
                            أكمل: {compC}
                          </span>
                        )}
                        {matchC > 0 && (
                          <span className="rounded-md border border-[var(--border-soft)] bg-[var(--bg-surface)] px-2 py-0.5 font-medium">
                            توصيل: {matchC}
                          </span>
                        )}
                        {shortC > 0 && (
                          <span className="rounded-md border border-[var(--border-soft)] bg-[var(--bg-surface)] px-2 py-0.5 font-medium">
                            مقالي: {shortC}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      <Link
                        href={`/subjects/${subject.id}/quiz?unit=${unit.unitNumber}&mode=practice&limit=0&autostart=1`}
                        className="btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold shadow-sm"
                      >
                        <ClipboardCheck className="h-4 w-4" />
                        <span>حل البنك الآن (مع الشرح)</span>
                      </Link>
                      <Link
                        href={`/subjects/${subject.id}/quiz?unit=${unit.unitNumber}`}
                        className="btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-medium"
                        title="اختار TPK معين أو نوع أسئلة أو امتحان بوقت"
                      >
                        <span>تخصيص / امتحان</span>
                      </Link>
                    </div>
                  </div>
                );
              })()}
            </section>
          );
        })}
      </div>

      {/* Fullscreen In-App Book Reader Modal */}
      {activeBook && (
        <PdfBookReader
          url={activeBook.url}
          title={activeBook.title}
          page={activeBook.page}
          totalPagesHint={activeBook.totalPages}
          isArabicBook={isArabicBook}
          initialFullscreen
          onPageChange={(p) =>
            setActiveBook((prev) => (prev ? { ...prev, page: p } : null))
          }
          onClose={() => setActiveBook(null)}
          downloadUrl={activeBook.url}
        />
      )}
    </div>
  );
}
