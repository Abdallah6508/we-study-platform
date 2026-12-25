"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Columns2,
  Download,
  ExternalLink,
  FileText,
  X,
} from "lucide-react";
import type { LessonData, UnitData } from "@/types/curriculum";
import { useStudyProgress } from "@/lib/progress";
import { NotebookMarkdown } from "@/components/NotebookMarkdown";

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";
const IS_STATIC = process.env.NEXT_PUBLIC_STATIC_EXPORT === "1";

function cleanSectionHeading(raw: string): string {
  return raw
    .trim()
    .replace(/^(?:Section\s+[\d.&]+\s*:\s*|\d+\\?\.\s*)/i, "")
    .trim();
}

function cleanSectionMarkdown(raw: string): string {
  return raw
    .replace(/\r\n/g, "\n")
    .trim()
    .replace(/^#{1,3}\s+[^\n]+\n+/, "")
    .replace(/\n+(?:---+|\*\*\*+)\s*$/, "")
    .trim();
}

export function LessonStudio({
  subjectId,
  subjectNameAr,
  subjectLanguage = "bilingual_en",
  unit,
  lesson,
  prevLesson,
  nextLesson,
  lessonQuestionsCount,
}: {
  subjectId: string;
  subjectNameAr: string;
  subjectLanguage?: "bilingual_en" | "ar";
  unit: UnitData;
  lesson: LessonData;
  prevLesson: LessonData | null;
  nextLesson: LessonData | null;
  lessonQuestionsCount: number;
}) {
  const isEnglishSubject = subjectLanguage !== "ar";
  const searchParams = useSearchParams();
  const initialPdfOpen = searchParams.get("pdf") === "1";
  const initialPage = Number(searchParams.get("page")) || lesson.startPage;

  const [splitPdf, setSplitPdf] = useState(initialPdfOpen);
  const [pdfPage, setPdfPage] = useState(initialPage);
  const [hasVideo, setHasVideo] = useState(Boolean(lesson.hasVideo));

  const { isLessonCompleted, toggleLessonComplete, recordVisit, hydrated } =
    useStudyProgress();

  const completed = hydrated && isLessonCompleted(subjectId, lesson.id);

  useEffect(() => {
    recordVisit({
      subjectId,
      unitId: unit.id,
      lessonId: lesson.id,
      lessonTitleAr: lesson.titleAr,
      unitTitleAr: `Unit ${unit.unitNumber}: ${unit.titleAr}`,
    });
  }, [
    subjectId,
    unit.id,
    unit.unitNumber,
    unit.titleAr,
    lesson.id,
    lesson.titleAr,
    recordVisit,
  ]);

  // Dynamically refresh video status in case a video was newly added (local server mode only)
  useEffect(() => {
    if (IS_STATIC) return;
    let active = true;
    fetch(`/api/videos/status?subjectId=${encodeURIComponent(subjectId)}`)
      .then((r) => r.json())
      .then((data) => {
        if (!active) return;
        const found = (data.videos || []).some(
          (v: { lessonId: string }) => v.lessonId === lesson.id
        );
        setHasVideo(found || Boolean(lesson.hasVideo));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [subjectId, lesson.id, lesson.hasVideo]);

  function openPdfAtPage(page: number) {
    setPdfPage(Math.max(1, Math.min(unit.totalPages || 100, page)));
    setSplitPdf(true);
  }

  const pdfViewerSrc = `${unit.guidePdfUrl}#page=${pdfPage}&view=FitH`;

  return (
    <div
      className={
        splitPdf
          ? "mx-auto max-w-[1600px] px-4 py-5 sm:px-6"
          : "mx-auto max-w-5xl px-4 py-6 sm:px-6"
      }
    >
      {/* Slim Top Breadcrumb & Action Bar */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 text-xs text-[var(--text-muted)]">
          <Link href="/" className="hover:text-[var(--accent)]">
            المواد
          </Link>
          <span>/</span>
          <Link
            href={`/subjects/${subjectId}`}
            className="hover:text-[var(--accent)]"
          >
            {subjectNameAr}
          </Link>
          <span>/</span>
          <Link
            href={`/subjects/${subjectId}#unit-${unit.unitNumber}`}
            className="hover:text-[var(--accent)]"
          >
            Unit {unit.unitNumber}: {unit.titleAr}
          </Link>
          <span>/</span>
          <span className="font-medium text-[var(--text-primary)]">
            الدرس {lesson.lessonNumber}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`/subjects/${subjectId}/quiz?unit=${unit.unitNumber}&lesson=${lesson.id}`}
            className="btn-primary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold"
          >
            <ClipboardCheck className="h-4 w-4" />
            <span>أسئلة الدرس ({lessonQuestionsCount})</span>
          </Link>

          <button
            type="button"
            onClick={() => setSplitPdf((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              splitPdf ? "btn-primary" : "btn-secondary"
            }`}
          >
            <Columns2 className="h-4 w-4" />
            <span>
              {splitPdf ? "إغلاق تقسيم الكتاب" : "فتح الكتاب جنب الشرح"}
            </span>
          </button>

          <a
            href={unit.guidePdfUrl}
            download
            className="btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium"
          >
            <Download className="h-3.5 w-3.5 text-[var(--accent)]" />
            <span>تحميل الكتاب PDF</span>
          </a>

          <button
            type="button"
            onClick={() => toggleLessonComplete(subjectId, lesson.id)}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              completed
                ? "border border-[var(--success)] bg-[var(--success-soft)] text-[var(--success)]"
                : "btn-secondary"
            }`}
          >
            <CheckCircle2 className="h-4 w-4" />
            <span>{completed ? "تمت المذاكرة ✓" : "علّم كمُذاكَر"}</span>
          </button>
        </div>
      </div>

      {/* Main Workspace (Single Column OR Split Screen with PDF) */}
      <div
        className={
          splitPdf
            ? "grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start"
            : "space-y-6"
        }
      >
        {/* Lesson Study Content Pane */}
        <div className={splitPdf ? "space-y-6 lg:col-span-7" : "space-y-6"}>
          {/* Video Player — Rendered ONLY when video file exists */}
          {hasVideo && (
            <section className="calm-card overflow-hidden bg-black">
              <video
                controls
                playsInline
                preload="metadata"
                className="aspect-video w-full"
                src={
                  IS_STATIC
                    ? `${BASE_PATH}/videos/${subjectId}/${lesson.id}.mp4`
                    : `/api/videos/${subjectId}/${lesson.id}.mp4`
                }
              >
                متصفحك لا يدعم تشغيل الفيديو.
              </video>
            </section>
          )}

          {/* Unified NotebookLM-Style Study Guide Card */}
          <article
            dir={isEnglishSubject ? "ltr" : "rtl"}
            className={`calm-card p-6 sm:p-10 ${
              isEnglishSubject ? "text-left" : "text-right"
            }`}
          >
            <header className="mb-7 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-soft)] pb-5">
              <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-3xl">
                {isEnglishSubject ? lesson.titleEn : lesson.titleAr}
              </h1>
              <button
                type="button"
                onClick={() => openPdfAtPage(lesson.startPage)}
                className="calm-pill inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>
                  {isEnglishSubject
                    ? `Pages ${lesson.startPage}–${lesson.endPage}`
                    : `ص ${lesson.startPage}–${lesson.endPage}`}
                </span>
              </button>
            </header>

            <div>
              {lesson.sections.map((sec, idx) => {
                const rawHeading = isEnglishSubject
                  ? sec.headingEn || sec.heading
                  : sec.heading;
                const heading = cleanSectionHeading(rawHeading);
                const rawMd = isEnglishSubject
                  ? sec.notebookMarkdownEn ||
                    sec.explanationEn ||
                    sec.englishSummary ||
                    ""
                  : sec.notebookMarkdownAr || sec.explanationAr || "";
                const md = cleanSectionMarkdown(rawMd);

                return (
                  <section key={sec.id}>
                    {idx > 0 && (
                      <hr className="my-8 border-[var(--border-soft)]" />
                    )}

                    <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
                      <h2 className="text-xl font-bold tracking-tight text-[var(--text-primary)] sm:text-2xl">
                        {idx + 1}. {heading}
                      </h2>

                      <button
                        type="button"
                        onClick={() => openPdfAtPage(sec.pageRef)}
                        className="calm-pill inline-flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
                        title={
                          isEnglishSubject
                            ? "Open this page in the textbook PDF"
                            : "افتح الصفحة دي في الكتاب الأصلي"
                        }
                      >
                        <FileText className="h-3.5 w-3.5" />
                        <span>
                          {isEnglishSubject
                            ? `Page ${sec.pageRef}`
                            : `ص ${sec.pageRef}`}
                        </span>
                      </button>
                    </div>

                    <NotebookMarkdown
                      content={md}
                      isArabic={!isEnglishSubject}
                    />
                  </section>
                );
              })}
            </div>
          </article>

          {/* Compact Bottom Navigation Row */}
          <nav className="calm-card flex flex-wrap items-center justify-between gap-3 px-5 py-4 text-sm">
            {prevLesson ? (
              <Link
                href={`/subjects/${subjectId}/units/${unit.id}/lessons/${prevLesson.id}`}
                className="inline-flex items-center gap-1.5 font-medium text-[var(--text-secondary)] hover:text-[var(--accent)]"
              >
                <ArrowRight className="h-4 w-4" />
                <span>
                  الدرس السابق:{" "}
                  {isEnglishSubject ? prevLesson.titleEn : prevLesson.titleAr}
                </span>
              </Link>
            ) : (
              <span />
            )}

            <Link
              href={`/subjects/${subjectId}/quiz?unit=${unit.unitNumber}&lesson=${lesson.id}`}
              className="btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold"
            >
              <ClipboardCheck className="h-4 w-4" />
              <span>اختبر نفسك في الدرس ({lessonQuestionsCount} سؤال)</span>
            </Link>

            {nextLesson ? (
              <Link
                href={`/subjects/${subjectId}/units/${unit.id}/lessons/${nextLesson.id}`}
                className="inline-flex items-center gap-1.5 font-medium text-[var(--accent)] hover:underline"
              >
                <span>
                  الدرس التالي:{" "}
                  {isEnglishSubject ? nextLesson.titleEn : nextLesson.titleAr}
                </span>
                <ArrowLeft className="h-4 w-4" />
              </Link>
            ) : (
              <Link
                href={`/subjects/${subjectId}`}
                className="inline-flex items-center gap-1.5 font-medium text-[var(--accent)] hover:underline"
              >
                <span>الرجوع لقائمة الوحدات</span>
                <ArrowLeft className="h-4 w-4" />
              </Link>
            )}
          </nav>
        </div>

        {/* Split-Screen Original PDF Book Pane */}
        {splitPdf && (
          <aside className="calm-card sticky top-20 flex h-[calc(100vh-6.5rem)] flex-col overflow-hidden lg:col-span-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-soft)] bg-[var(--bg-subtle)] px-3.5 py-2.5 text-xs">
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-[var(--accent)]" />
                <span className="font-bold text-[var(--text-primary)]">
                  الكتاب الأصلي — Unit {unit.unitNumber}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => openPdfAtPage(pdfPage - 1)}
                  disabled={pdfPage <= 1}
                  className="btn-secondary rounded-lg px-2 py-1 text-[11px] disabled:opacity-40"
                >
                  السابق
                </button>
                <span className="rounded-lg bg-[var(--bg-surface)] px-2 py-1 font-mono text-[11px] text-[var(--text-primary)]">
                  ص {pdfPage} / {unit.totalPages}
                </span>
                <button
                  type="button"
                  onClick={() => openPdfAtPage(pdfPage + 1)}
                  disabled={pdfPage >= unit.totalPages}
                  className="btn-secondary rounded-lg px-2 py-1 text-[11px] disabled:opacity-40"
                >
                  التالي
                </button>
                <a
                  href={pdfViewerSrc}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-secondary rounded-lg p-1.5"
                  title="فتح في تاب جديد"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <a
                  href={unit.guidePdfUrl}
                  download
                  className="btn-secondary rounded-lg p-1.5"
                  title="تحميل الكتاب PDF"
                >
                  <Download className="h-3.5 w-3.5" />
                </a>
                <button
                  type="button"
                  onClick={() => setSplitPdf(false)}
                  className="btn-secondary rounded-lg p-1.5"
                  title="إغلاق الكتاب"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <iframe
              key={`${unit.guidePdfUrl}#page=${pdfPage}`}
              src={pdfViewerSrc}
              title={`Student Guide Unit ${unit.unitNumber}`}
              className="h-full w-full flex-1 bg-white"
            />
          </aside>
        )}
      </div>
    </div>
  );
}
