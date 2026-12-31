"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Columns2,
  Download,
  FileText,
  GripVertical,
} from "lucide-react";
import type { LessonData, UnitData } from "@/types/curriculum";
import { useStudyProgress } from "@/lib/progress";
import { NotebookMarkdown } from "@/components/NotebookMarkdown";
import {
  SectionQuestionBank,
  assignLessonQuestionsToSections,
} from "@/components/SectionQuestionBank";
import { LessonCommandsReview } from "@/components/LessonCommandsReview";
import { BidiText } from "@/components/BidiText";

const PdfBookReader = dynamic(
  () => import("@/components/PdfBookReader").then((m) => m.PdfBookReader),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full min-h-[360px] items-center justify-center p-6 text-xs text-[var(--text-muted)]">
        جاري تحميل قارئ الكتاب...
      </div>
    ),
  }
);

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";
const IS_STATIC = process.env.NEXT_PUBLIC_STATIC_EXPORT === "1";
const SPLIT_STORAGE_KEY = "we_split_book_width_pct";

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
  const [bookWidthPct, setBookWidthPct] = useState<number>(50);
  const [isResizing, setIsResizing] = useState(false);

  // Always sync PDF target page to this lesson's first page when switching lessons
  useEffect(() => {
    const paramPage = Number(searchParams.get("page"));
    setPdfPage(paramPage > 0 ? paramPage : lesson.startPage);
  }, [lesson.id, lesson.startPage, searchParams]);

  const splitContainerRef = useRef<HTMLDivElement | null>(null);
  const latestBookPctRef = useRef<number>(50);

  // Restore saved split-screen width preference
  useEffect(() => {
    try {
      const saved = Number(window.localStorage.getItem(SPLIT_STORAGE_KEY));
      if (saved >= 25 && saved <= 75) {
        setBookWidthPct(saved);
        latestBookPctRef.current = saved;
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const updateBookWidthPct = useCallback((pct: number, persist = true) => {
    const clamped = Math.max(25, Math.min(75, Math.round(pct)));
    latestBookPctRef.current = clamped;
    setBookWidthPct(clamped);
    if (persist) {
      try {
        window.localStorage.setItem(SPLIT_STORAGE_KEY, String(clamped));
      } catch {
        // ignore
      }
    }
  }, []);

  const handleResizeStart = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      e.preventDefault();
      const container = splitContainerRef.current;
      if (!container) return;

      setIsResizing(true);
      const isRtl = window.getComputedStyle(container).direction === "rtl";
      const prevCursor = document.body.style.cursor;
      const prevSelect = document.body.style.userSelect;
      document.body.style.cursor = "col-resize";
      document.body.style.userSelect = "none";

      const onMove = (ev: PointerEvent) => {
        const rect = container.getBoundingClientRect();
        if (rect.width <= 0) return;
        const bookPx = isRtl ? ev.clientX - rect.left : rect.right - ev.clientX;
        const pct = (bookPx / rect.width) * 100;
        updateBookWidthPct(pct, false);
      };

      const onUp = () => {
        setIsResizing(false);
        document.body.style.cursor = prevCursor;
        document.body.style.userSelect = prevSelect;
        try {
          window.localStorage.setItem(
            SPLIT_STORAGE_KEY,
            String(latestBookPctRef.current)
          );
        } catch {
          // ignore
        }
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        window.removeEventListener("pointercancel", onUp);
        window.removeEventListener("blur", onUp);
      };

      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", onUp);
      window.addEventListener("blur", onUp);
    },
    [updateBookWidthPct]
  );

  const { isLessonCompleted, toggleLessonComplete, recordVisit, hydrated } =
    useStudyProgress();

  const completed = hydrated && isLessonCompleted(subjectId, lesson.id);

  // Map every question in this lesson to its matching textbook section
  const questionsBySection = useMemo(() => {
    const lessonQuestions = (unit.questions || []).filter(
      (q) => q.lessonId === lesson.id
    );
    return assignLessonQuestionsToSections(
      lesson.sections,
      lessonQuestions,
      lesson.endPage
    );
  }, [unit.questions, lesson.id, lesson.sections, lesson.endPage]);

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
    setPdfPage(Math.max(1, Math.min(unit.totalPages || 999, page)));
    setSplitPdf(true);
  }

  return (
    <div
      className={
        splitPdf
          ? "mx-auto max-w-[1680px] px-4 py-5 sm:px-6"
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
            <BidiText text={`Unit ${unit.unitNumber}: ${unit.titleAr}`} />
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
            onClick={() => {
              if (splitPdf) {
                setSplitPdf(false);
              } else {
                openPdfAtPage(lesson.startPage);
              }
            }}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              splitPdf ? "btn-primary" : "btn-secondary"
            }`}
          >
            <Columns2 className="h-4 w-4" />
            <span>
              {splitPdf ? "إغلاق تقسيم الكتاب" : "فتح الكتاب جنب الشرح"}
            </span>
          </button>

          {/* Quick Split-Ratio Presets (Desktop when Split-Screen is open) */}
          {splitPdf && (
            <div className="hidden items-center gap-0.5 rounded-xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-0.5 text-[11px] lg:inline-flex">
              <button
                type="button"
                onClick={() => updateBookWidthPct(35)}
                className={`rounded-lg px-2 py-1 font-semibold transition ${
                  bookWidthPct <= 40
                    ? "bg-[var(--accent)] text-[var(--on-accent)]"
                    : "text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
                }`}
                title="تكبير مساحة الشرح (65% شرح / 35% كتاب)"
              >
                شرح أكبر
              </button>
              <button
                type="button"
                onClick={() => updateBookWidthPct(50)}
                className={`rounded-lg px-2 py-1 font-mono font-semibold transition ${
                  bookWidthPct > 40 && bookWidthPct < 60
                    ? "bg-[var(--accent)] text-[var(--on-accent)]"
                    : "text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
                }`}
                title="تقسيم متساوي 50 / 50"
              >
                50/50
              </button>
              <button
                type="button"
                onClick={() => updateBookWidthPct(65)}
                className={`rounded-lg px-2 py-1 font-semibold transition ${
                  bookWidthPct >= 60
                    ? "bg-[var(--accent)] text-[var(--on-accent)]"
                    : "text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
                }`}
                title="تكبير مساحة الكتاب (65% كتاب / 35% شرح)"
              >
                كتاب أكبر
              </button>
            </div>
          )}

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

      {/* Main Workspace (Single Column OR Resizable Split Screen with Book Reader) */}
      <div
        ref={splitContainerRef}
        style={
          splitPdf
            ? ({
                "--lesson-w": `calc(${100 - bookWidthPct}% - 10px)`,
                "--book-w": `calc(${bookWidthPct}% - 10px)`,
              } as React.CSSProperties)
            : undefined
        }
        className={
          splitPdf
            ? "flex flex-col gap-5 lg:flex-row lg:items-start lg:gap-0"
            : "space-y-6"
        }
      >
        {/* Lesson Study Content Pane */}
        <div
          className={
            splitPdf
              ? "w-full min-w-0 space-y-6 lg:w-[var(--lesson-w)] lg:shrink-0"
              : "space-y-6"
          }
        >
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
                  {isEnglishSubject ? (
                    `Pages ${lesson.startPage}–${lesson.endPage}`
                  ) : (
                    <>
                      ص{" "}
                      <bdi dir="ltr" className="bidi-ltr">
                        {lesson.startPage}–{lesson.endPage}
                      </bdi>
                    </>
                  )}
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
                        {idx + 1}.{" "}
                        <BidiText
                          text={heading}
                          dir={isEnglishSubject ? "ltr" : "rtl"}
                        />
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
                      hideFocusCallout
                    />

                    <SectionQuestionBank
                      questions={questionsBySection[sec.id] || []}
                      isArabic={!isEnglishSubject}
                    />
                  </section>
                );
              })}
            </div>
          </article>

          {/* Post-Lesson Practical Commands Cheat Sheet & Interactive Recall Drill */}
          <LessonCommandsReview
            subjectId={subjectId}
            unitNumber={unit.unitNumber}
            lessonId={lesson.id}
            onOpenPdfPage={openPdfAtPage}
          />

          {/* Compact Bottom Navigation Row */}
          <nav className="calm-card flex flex-wrap items-center justify-between gap-3 px-5 py-4 text-sm">
            {prevLesson ? (
              <Link
                href={`/subjects/${subjectId}/units/${unit.id}/lessons/${prevLesson.id}`}
                className="inline-flex items-center gap-1.5 font-medium text-[var(--text-secondary)] hover:text-[var(--accent)]"
              >
                <ArrowRight className="h-4 w-4 shrink-0" />
                <span>
                  الدرس السابق:{" "}
                  <bdi
                    dir={isEnglishSubject ? "ltr" : "rtl"}
                    className={isEnglishSubject ? "bidi-ltr" : "bidi-rtl"}
                  >
                    {isEnglishSubject ? prevLesson.titleEn : prevLesson.titleAr}
                  </bdi>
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
                  <bdi
                    dir={isEnglishSubject ? "ltr" : "rtl"}
                    className={isEnglishSubject ? "bidi-ltr" : "bidi-rtl"}
                  >
                    {isEnglishSubject ? nextLesson.titleEn : nextLesson.titleAr}
                  </bdi>
                </span>
                <ArrowLeft className="h-4 w-4 shrink-0" />
              </Link>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                {unit.questions.length > 0 && (
                  <Link
                    href={`/subjects/${subjectId}/quiz?unit=${unit.unitNumber}&mode=practice&limit=0&autostart=1`}
                    className="btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
                  >
                    <ClipboardCheck className="h-4 w-4" />
                    <span>
                      حل بنك الوحدة {unit.unitNumber} الكامل ({unit.questions.length} سؤال + شرح)
                    </span>
                  </Link>
                )}
                <Link
                  href={`/subjects/${subjectId}`}
                  className="inline-flex items-center gap-1.5 font-medium text-[var(--accent)] hover:underline"
                >
                  <span>الرجوع لقائمة الوحدات</span>
                  <ArrowLeft className="h-4 w-4" />
                </Link>
              </div>
            )}
          </nav>
        </div>

        {/* Draggable Split-Screen Resizer Handle (Desktop) */}
        {splitPdf && (
          <div
            role="separator"
            aria-orientation="vertical"
            aria-label="اسحب لتغيير عرض الكتاب والشرح"
            aria-valuenow={bookWidthPct}
            aria-valuemin={25}
            aria-valuemax={75}
            tabIndex={0}
            onPointerDown={handleResizeStart}
            onDoubleClick={() => updateBookWidthPct(50)}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") {
                e.preventDefault();
                updateBookWidthPct(bookWidthPct + 5);
              } else if (e.key === "ArrowLeft") {
                e.preventDefault();
                updateBookWidthPct(bookWidthPct - 5);
              }
            }}
            title="اسحب يمين أو شمال لتغيير العرض • ضغطتين للرجوع 50/50"
            className="group relative hidden w-5 shrink-0 cursor-col-resize touch-none select-none items-center justify-center lg:sticky lg:top-20 lg:flex lg:h-[calc(100vh-6rem)]"
          >
            {/* Full-height subtle vertical divider rail */}
            <div
              className={`h-full w-[3px] rounded-full transition-colors ${
                isResizing
                  ? "bg-[var(--accent)]"
                  : "bg-[var(--border-soft)] group-hover:bg-[var(--accent)]"
              }`}
            />

            {/* Center tactile grip pill */}
            <div
              className={`absolute flex h-14 w-5 items-center justify-center rounded-full border shadow-sm transition ${
                isResizing
                  ? "scale-110 border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)]"
                  : "border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-muted)] group-hover:border-[var(--accent)] group-hover:text-[var(--accent)]"
              }`}
            >
              <GripVertical className="h-4 w-4" />
            </div>

            {/* Live width percentage indicator while dragging */}
            {isResizing && (
              <div className="pointer-events-none absolute top-3 z-30 whitespace-nowrap rounded-lg border border-[var(--accent)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] font-bold text-[var(--text-primary)] shadow-lg">
                الكتاب {bookWidthPct}% • الشرح {100 - bookWidthPct}%
              </div>
            )}
          </div>
        )}

        {/* Split-Screen Built-in Book Reader Pane (Renders pages natively, continuous scroll) */}
        {splitPdf && (
          <div className="w-full min-w-0 lg:sticky lg:top-20 lg:w-[var(--book-w)] lg:shrink-0">
            <PdfBookReader
              key={`${unit.guidePdfUrl}::${lesson.id}`}
              url={unit.guidePdfUrl}
              title={`الكتاب الأصلي — Unit ${unit.unitNumber}`}
              page={pdfPage}
              totalPagesHint={unit.totalPages}
              isArabicBook={!isEnglishSubject}
              onPageChange={(p) => setPdfPage(p)}
              onClose={() => setSplitPdf(false)}
              downloadUrl={unit.guidePdfUrl}
            />
          </div>
        )}
      </div>
    </div>
  );
}
