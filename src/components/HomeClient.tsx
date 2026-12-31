"use client";

import React from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  Atom,
  BookOpen,
  Bot,
  Calculator,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Code2,
  Globe,
  GraduationCap,
  Languages,
  Layers,
  MessageSquareText,
  Moon,
  PlayCircle,
  Radio,
  Shield,
  TrendingUp,
  Video,
} from "lucide-react";
import type { SubjectSummary, TrackId } from "@/types/curriculum";
import { useStudyProgress } from "@/lib/progress";
import {
  isSubjectVisibleForTrack,
  TRACKS,
  useSelectedTrack,
} from "@/lib/tracks";
import { useAppShell } from "@/components/AppShell";
import { BidiText } from "@/components/BidiText";

function SubjectIcon({ icon, className }: { icon: string; className?: string }) {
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
    case "message":
      return <MessageSquareText className={className} />;
    default:
      return <BookOpen className={className} />;
  }
}

function TrackIcon({ id, className }: { id: TrackId; className?: string }) {
  if (id === "networks") return <Shield className={className} />;
  if (id === "programming") return <Code2 className={className} />;
  return <Radio className={className} />;
}

export function HomeClient({ subjects }: { subjects: SubjectSummary[] }) {
  const { progress, hydrated } = useStudyProgress();
  const { track, trackInfo, hydrated: trackHydrated, setTrack } = useSelectedTrack();
  const { openTutor, openTrackSwitcher } = useAppShell();

  // Prevent flash before localStorage hydrates
  if (!trackHydrated) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 text-center text-sm text-[var(--text-muted)]">
        جاري تحميل المنصة...
      </div>
    );
  }

  // ==================== FIRST-VISIT TRACK SELECTION SCREEN ====================
  if (!track || !trackInfo) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
        <div className="mx-auto max-w-2xl text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--bg-accent-soft)] text-[var(--accent)]">
            <GraduationCap className="h-7 w-7" />
          </div>
          <span className="inline-block rounded-lg bg-[var(--bg-accent-soft)] px-3 py-1 text-xs font-semibold text-[var(--accent)]">
            <BidiText text="مدارس WE للتكنولوجيا التطبيقية • الصف الثالث" />
          </span>
          <h1 className="mt-3 text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
            أهلاً بيك! اختار قسمك عشان نجهّزلك موادك
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
            أول ما تختار قسمك، المنصة هتفتحلك كل المواد المشتركة (فيزياء، ماث، عربي، إنجليزي، مهارات التواصل التقني، دراسات، اقتصاد، دين) + مادة تخصصك فقط، وهتخفي باقي التخصصات تلقائياً. وتقدر تغيّر القسم في أي وقت.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
          {TRACKS.map((t) => {
            const specSub = subjects.find((s) => s.id === t.specialtySubjectId);
            const readyUnits = specSub?.unitCount || 0;
            const readyLessons = specSub?.lessonCount || 0;
            const readyQuestions = specSub?.questionCount || 0;

            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTrack(t.id)}
                className="calm-card group flex flex-col justify-between p-6 text-right transition hover:border-[var(--accent)]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--bg-accent-soft)] text-[var(--accent)] transition group-hover:scale-105">
                      <TrackIcon id={t.id} className="h-6 w-6" />
                    </div>
                    {readyUnits > 0 ? (
                      <span className="rounded-lg bg-[var(--success-soft)] px-2.5 py-1 text-[11px] font-semibold text-[var(--success)]">
                        مادة التخصص جاهزة
                      </span>
                    ) : (
                      <span className="calm-pill rounded-lg px-2.5 py-1 text-[11px]">
                        قيد الإضافة
                      </span>
                    )}
                  </div>

                  <h2 className="mt-4 text-lg font-bold text-[var(--text-primary)] group-hover:text-[var(--accent)]">
                    {t.nameAr}
                  </h2>
                  <p dir="ltr" className="text-left text-xs text-[var(--text-muted)]">
                    {t.nameEn}
                  </p>

                  <p className="mt-3 text-xs leading-6 text-[var(--text-secondary)]">
                    <BidiText text={t.descriptionAr} />
                  </p>

                  {readyUnits > 0 && (
                    <div className="mt-4 rounded-xl bg-[var(--bg-subtle)] px-3 py-2 text-[11px] text-[var(--text-secondary)]">
                      {readyUnits} وحدات • {readyLessons} درس • {readyQuestions} سؤال
                    </div>
                  )}
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-[var(--border-soft)] pt-4 text-xs font-semibold text-[var(--accent)]">
                  <span>دخول {t.shortAr}</span>
                  <ArrowLeft className="h-4 w-4 transition group-hover:-translate-x-1" />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // ==================== FILTERED TRACK DASHBOARD ====================
  const visibleSubjects = subjects.filter((s) =>
    isSubjectVisibleForTrack(s.track, track)
  );
  const specialtySubject = visibleSubjects.find((s) => s.track === track);
  const commonSubjects = visibleSubjects.filter((s) => s.track === "common");

  const visibleSubjectIds = new Set(visibleSubjects.map((s) => s.id));
  const totalLessonsAll = visibleSubjects.reduce((a, s) => a + s.lessonCount, 0);
  const completedCount = hydrated
    ? progress.completedLessons.filter((k) => visibleSubjectIds.has(k.split(":")[0])).length
    : 0;
  const mistakesCount = hydrated
    ? Object.values(progress.mistakes).filter((m) =>
        visibleSubjectIds.has(m.subjectId)
      ).length
    : 0;
  const accuracyPct =
    hydrated && progress.answeredTotal > 0
      ? Math.round((progress.correctAnswersTotal / progress.answeredTotal) * 100)
      : null;

  const renderSubjectCard = (sub: SubjectSummary, isSpecialty = false) => {
    const hasContent = sub.unitCount > 0;
    const subCompleted = hydrated
      ? progress.completedLessons.filter((k) => k.startsWith(`${sub.id}:`)).length
      : 0;
    const pct =
      sub.lessonCount > 0 ? Math.round((subCompleted / sub.lessonCount) * 100) : 0;

    return (
      <div
        key={sub.id}
        className={`calm-card flex flex-col justify-between p-5 ${
          isSpecialty ? "border-[var(--accent)]/40" : ""
        }`}
      >
        <div>
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--bg-accent-soft)] text-[var(--accent)]">
                <SubjectIcon icon={sub.icon} className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[var(--text-primary)]">
                  {sub.nameAr}
                </h3>
                <p dir="ltr" className="text-left text-xs text-[var(--text-muted)]">
                  {sub.nameEn}
                </p>
              </div>
            </div>

            {isSpecialty ? (
              <span className="rounded-lg bg-[var(--bg-accent-soft)] px-2.5 py-1 text-[11px] font-semibold text-[var(--accent)]">
                مادة التخصص
              </span>
            ) : hasContent ? (
              <span className="rounded-lg bg-[var(--success-soft)] px-2.5 py-1 text-[11px] font-semibold text-[var(--success)]">
                جاهزة
              </span>
            ) : (
              <span className="calm-pill inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px]">
                <Clock className="h-3 w-3" />
                جاري التجهيز
              </span>
            )}
          </div>

          <p className="mt-3 text-xs leading-6 text-[var(--text-secondary)]">
            <BidiText text={sub.descriptionAr} />
          </p>

          {hasContent && (
            <>
              <div className="mt-3.5 flex flex-wrap gap-1.5 text-[11px]">
                <span className="calm-pill inline-flex items-center gap-1 rounded-lg px-2 py-1">
                  <BookOpen className="h-3 w-3 text-[var(--accent)]" />
                  {sub.unitCount} وحدات • {sub.lessonCount} درس
                </span>
                <span className="calm-pill inline-flex items-center gap-1 rounded-lg px-2 py-1">
                  <ClipboardCheck className="h-3 w-3 text-[var(--accent)]" />
                  {sub.questionCount} سؤال
                </span>
                {sub.videoCount > 0 && (
                  <span className="calm-pill inline-flex items-center gap-1 rounded-lg px-2 py-1">
                    <Video className="h-3 w-3 text-[var(--accent)]" />
                    {sub.videoCount}/{sub.lessonCount} فيديو
                  </span>
                )}
              </div>

              <div className="mt-3.5">
                <div className="mb-1 flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                  <span>تقدّمك</span>
                  <span>
                    {subCompleted}/{sub.lessonCount} ({pct}%)
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                  <div
                    className="h-full rounded-full bg-[var(--accent)] transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            </>
          )}
        </div>

        <div className="mt-4 flex flex-wrap gap-2 border-t border-[var(--border-soft)] pt-3.5">
          {hasContent ? (
            <>
              <Link
                href={`/subjects/${sub.id}`}
                className="btn-primary inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold"
              >
                <span>فتح الدروس</span>
                <ArrowLeft className="h-3.5 w-3.5" />
              </Link>
              <Link
                href={`/subjects/${sub.id}/quiz`}
                className="btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-medium"
              >
                <ClipboardCheck className="h-3.5 w-3.5 text-[var(--accent)]" />
                <span>اختبارات</span>
              </Link>
            </>
          ) : (
            <Link
              href={`/subjects/${sub.id}`}
              className="btn-secondary inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-medium"
            >
              <span>
                <BidiText text="جاري استخراج وتجهيز كتب المادة من Drive..." />
              </span>
            </Link>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      {/* Calm Hero */}
      <section className="calm-card p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--bg-accent-soft)] px-3 py-1 text-xs font-semibold text-[var(--accent)]">
                <Layers className="h-3.5 w-3.5" />
                {trackInfo.nameAr}
              </span>
              <button
                type="button"
                onClick={openTrackSwitcher}
                className="text-xs font-medium text-[var(--text-muted)] underline hover:text-[var(--accent)]"
              >
                تغيير القسم
              </button>
            </div>

            <h1 className="mt-3 text-2xl font-bold leading-snug text-[var(--text-primary)] sm:text-3xl">
              موادك الدراسية جاهزة في مكان واحد هادي
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
              معروضلك دلوقتي الـ 7 مواد المشتركة + مادة تخصص{" "}
              <strong className="text-[var(--text-primary)]">{trackInfo.shortAr}</strong>{" "}
              فقط — بشرح مبسّط 100% من الكتب، تقسيم الشاشة مع الكتاب الأصلي، اختبارات شاملة، وبوت ذكي مجاني.
            </p>
            <div className="mt-5 flex flex-wrap gap-2.5">
              {specialtySubject && specialtySubject.unitCount > 0 && (
                <Link
                  href={`/subjects/${specialtySubject.id}`}
                  className="btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold"
                >
                  <span>ابدأ {specialtySubject.nameAr}</span>
                  <ArrowLeft className="h-4 w-4" />
                </Link>
              )}
              <button
                type="button"
                onClick={() => openTutor(undefined)}
                className="btn-secondary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium"
              >
                <Bot className="h-4 w-4 text-[var(--accent)]" />
                <span>اسأل بوت المنهج في مواد قسمك</span>
              </button>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-2 gap-3 sm:min-w-[260px]">
            <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-page)] p-3.5">
              <span className="text-[11px] text-[var(--text-muted)]">الدروس المنجزة</span>
              <p className="mt-1 text-lg font-bold text-[var(--text-primary)]">
                {completedCount} / {totalLessonsAll}
              </p>
            </div>
            <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-page)] p-3.5">
              <span className="text-[11px] text-[var(--text-muted)]">دقة إجاباتك</span>
              <p className="mt-1 text-lg font-bold text-[var(--success)]">
                {accuracyPct !== null ? `${accuracyPct}%` : "—"}
              </p>
            </div>
            <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-page)] p-3.5">
              <span className="text-[11px] text-[var(--text-muted)]">بنك الأخطاء</span>
              <p className="mt-1 text-lg font-bold text-[var(--danger)]">
                {mistakesCount}
              </p>
            </div>
            <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-page)] p-3.5">
              <span className="text-[11px] text-[var(--text-muted)]">مواد قسمك</span>
              <p className="mt-1 text-lg font-bold text-[var(--accent)]">
                {visibleSubjects.length} مواد
              </p>
            </div>
          </div>
        </div>

        {/* Resume Last Lesson Banner */}
        {hydrated &&
          progress.lastVisited &&
          visibleSubjectIds.has(progress.lastVisited.subjectId) && (
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-soft)] bg-[var(--bg-subtle)] px-4 py-3">
              <div className="flex items-center gap-2.5 text-xs">
                <PlayCircle className="h-4 w-4 shrink-0 text-[var(--accent)]" />
                <span className="text-[var(--text-secondary)]">آخر درس كنت بتذاكره:</span>
                <strong className="text-[var(--text-primary)]">
                  <BidiText
                    text={`${progress.lastVisited.unitTitleAr} — ${progress.lastVisited.lessonTitleAr}`}
                  />
                </strong>
              </div>
              <Link
                href={`/subjects/${progress.lastVisited.subjectId}/units/${progress.lastVisited.unitId}/lessons/${progress.lastVisited.lessonId}`}
                className="text-xs font-semibold text-[var(--accent)] hover:underline"
              >
                كمّل من حيث وقفت ←
              </Link>
            </div>
          )}
      </section>

      {/* Specialty Subject Section */}
      {specialtySubject && (
        <section className="mt-8">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-bold text-[var(--text-primary)]">
              مادة التخصص ({trackInfo.shortAr})
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {renderSubjectCard(specialtySubject, true)}
          </div>
        </section>
      )}

      {/* 7 Common Subjects Section */}
      <section className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-bold text-[var(--text-primary)]">
            المواد المشتركة ({commonSubjects.length} مواد)
          </h2>
          <span className="text-xs text-[var(--text-muted)]">
            مشتركة لجميع الشعب
          </span>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {commonSubjects.map((sub) => renderSubjectCard(sub, false))}
        </div>
      </section>

      {/* Mistakes Bank Callout */}
      {mistakesCount > 0 && specialtySubject && (
        <section className="mt-6">
          <Link
            href={`/subjects/${specialtySubject.id}/quiz?scope=mistakes`}
            className="calm-card flex flex-wrap items-center justify-between gap-3 p-4 transition hover:border-[var(--danger)]"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--danger-soft)] text-[var(--danger)]">
                <AlertCircle className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-[var(--text-primary)]">
                  عندك {mistakesCount} سؤال في بنك الأخطاء
                </p>
                <p className="text-xs text-[var(--text-secondary)]">
                  راجعهم دلوقتي عشان تثبّت الإجابات الصح قبل الامتحان.
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--danger)]">
              <CheckCircle2 className="h-4 w-4" />
              مراجعة بنك الأخطاء ←
            </span>
          </Link>
        </section>
      )}
    </div>
  );
}
