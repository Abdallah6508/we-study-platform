"use client";

import React from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  Bot,
  ClipboardCheck,
  Clock,
  FlaskConical,
  PlayCircle,
} from "lucide-react";
import type { SubjectSummary } from "@/types/curriculum";
import { useStudyProgress } from "@/lib/progress";
import { isSubjectVisibleForTrack, useSelectedTrack } from "@/lib/tracks";
import { useAppShell } from "@/components/AppShell";
import { BidiText } from "@/components/BidiText";
import { SubjectCard, SubjectIcon } from "@/components/SubjectCard";
import { TrackSelectionView } from "@/components/TrackSelectionView";

export function HomeClient({ subjects }: { subjects: SubjectSummary[] }) {
  const { progress, hydrated } = useStudyProgress();
  const { track, trackInfo, hydrated: trackHydrated, setTrack } = useSelectedTrack();
  const { openTutor, openTrackSwitcher } = useAppShell();

  if (!trackHydrated) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 text-center text-sm text-[var(--text-muted)]">
        جاري تحميل المنصة...
      </div>
    );
  }

  if (!track || !trackInfo) {
    return <TrackSelectionView subjects={subjects} onSelectTrack={setTrack} />;
  }

  const visibleSubjects = subjects.filter((s) =>
    isSubjectVisibleForTrack(s.track, track)
  );
  const specialtySubject = visibleSubjects.find((s) => s.track === track);
  const commonSubjects = visibleSubjects.filter((s) => s.track === "common");

  const visibleSubjectIds = new Set(visibleSubjects.map((s) => s.id));
  const totalLessonsAll = visibleSubjects.reduce((a, s) => a + s.lessonCount, 0);
  const totalQuestionsAll = visibleSubjects.reduce((a, s) => a + s.questionCount, 0);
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

  const specCompleted =
    specialtySubject && hydrated
      ? progress.completedLessons.filter((k) => k.startsWith(`${specialtySubject.id}:`)).length
      : 0;
  const specPct =
    specialtySubject && specialtySubject.lessonCount > 0
      ? Math.round((specCompleted / specialtySubject.lessonCount) * 100)
      : 0;

  return (
    <div className="mx-auto max-w-6xl px-4 py-7 sm:px-6">
      <section className="border-b border-[var(--border-soft)] pb-6">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2.5 text-xs">
              <span className="font-semibold text-[var(--accent)]">
                {trackInfo.nameAr}
              </span>
              <span className="text-[var(--border-strong)]">|</span>
              <button
                type="button"
                onClick={openTrackSwitcher}
                className="font-medium text-[var(--text-muted)] underline-offset-4 hover:text-[var(--accent)] hover:underline"
              >
                تغيير القسم
              </button>
            </div>

            <h1 className="mt-2 text-2xl font-bold leading-snug text-[var(--text-primary)] sm:text-3xl">
              مكتبة ومذاكرة الصف الثالث
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
              معروض لك حالياً {visibleSubjects.length} مواد ({totalLessonsAll} درساً و{" "}
              {totalQuestionsAll.toLocaleString("en-US")} سؤال من الكتب الرسمية وبنوك الأسئلة).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-[var(--border-soft)] pt-4 lg:border-t-0 lg:pt-0">
            <div>
              <span className="block text-[11px] text-[var(--text-muted)]">الدروس المنجزة</span>
              <span className="text-lg font-bold tabular-nums text-[var(--text-primary)]">
                {completedCount} / {totalLessonsAll}
              </span>
            </div>
            <div className="h-7 w-px bg-[var(--border-soft)]" />
            <div>
              <span className="block text-[11px] text-[var(--text-muted)]">دقة الإجابات</span>
              <span className="text-lg font-bold tabular-nums text-[var(--success)]">
                {accuracyPct !== null ? `${accuracyPct}%` : "—"}
              </span>
            </div>
            <div className="h-7 w-px bg-[var(--border-soft)]" />
            <div>
              <span className="block text-[11px] text-[var(--text-muted)]">بنك الأخطاء</span>
              <span className="text-lg font-bold tabular-nums text-[var(--danger)]">
                {mistakesCount}
              </span>
            </div>
          </div>
        </div>

        {hydrated &&
          progress.lastVisited &&
          visibleSubjectIds.has(progress.lastVisited.subjectId) && (
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] px-4 py-2.5">
              <div className="flex items-center gap-2 text-xs">
                <PlayCircle className="h-4 w-4 shrink-0 text-[var(--accent)]" />
                <span className="text-[var(--text-muted)]">آخر درس مفتوح:</span>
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
                متابعة المذاكرة ←
              </Link>
            </div>
          )}
      </section>

      {specialtySubject && (
        <section className="mt-7">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-bold text-[var(--text-primary)]">
              مادة التخصص — {trackInfo.shortAr}
            </h2>
            {specialtySubject.unitCount > 0 && (
              <span className="text-xs tabular-nums text-[var(--text-muted)]">
                {specialtySubject.unitCount} وحدات • {specialtySubject.lessonCount} درساً •{" "}
                {specialtySubject.questionCount} سؤالاً
              </span>
            )}
          </div>

          <div className="calm-card grid grid-cols-1 overflow-hidden border-[var(--accent)]/35 lg:grid-cols-12">
            <div className="flex flex-col justify-between p-6 lg:col-span-8">
              <div>
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[var(--accent)] text-[var(--on-accent)]">
                    <SubjectIcon icon={specialtySubject.icon} className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-[var(--text-primary)]">
                      {specialtySubject.nameAr}
                    </h3>
                    <p dir="ltr" className="text-left text-xs text-[var(--text-muted)]">
                      {specialtySubject.nameEn}
                    </p>
                  </div>
                </div>

                <p className="mt-3 max-w-[65ch] text-sm leading-relaxed text-[var(--text-secondary)]">
                  <BidiText text={specialtySubject.descriptionAr} />
                </p>
              </div>

              {specialtySubject.unitCount > 0 && (
                <div className="mt-5">
                  <div className="mb-1.5 flex items-center justify-between text-xs text-[var(--text-muted)]">
                    <span>تقدّمك في مادة التخصص</span>
                    <span className="tabular-nums">
                      {specCompleted} / {specialtySubject.lessonCount} ({specPct}%)
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                    <div
                      className="h-full rounded-full bg-[var(--accent)] transition-all"
                      style={{ width: `${specPct}%` }}
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-col justify-center gap-2.5 border-t border-[var(--border-soft)] bg-[var(--bg-page)]/70 p-5 lg:col-span-4 lg:border-s lg:border-t-0">
              {specialtySubject.unitCount > 0 ? (
                <>
                  <Link
                    href={`/subjects/${specialtySubject.id}`}
                    className="btn-primary inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold"
                  >
                    <span>فتح دروس التخصص</span>
                    <ArrowLeft className="h-4 w-4" />
                  </Link>
                  <div className="grid grid-cols-2 gap-2">
                    <Link
                      href={`/subjects/${specialtySubject.id}/quiz`}
                      className="btn-secondary inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium"
                    >
                      <ClipboardCheck className="h-3.5 w-3.5 text-[var(--accent)]" />
                      <span>الاختبارات</span>
                    </Link>
                    {specialtySubject.id === "networks-cybersecurity" ? (
                      <Link
                        href="/subjects/networks-cybersecurity/labs"
                        className="btn-secondary inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium"
                      >
                        <FlaskConical className="h-3.5 w-3.5 text-[var(--accent)]" />
                        <span>العملي واللابات</span>
                      </Link>
                    ) : (
                      <button
                        type="button"
                        onClick={() => openTutor(specialtySubject.id)}
                        className="btn-secondary inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium"
                      >
                        <Bot className="h-3.5 w-3.5 text-[var(--accent)]" />
                        <span>اسأل البوت</span>
                      </button>
                    )}
                  </div>
                  {specialtySubject.id === "networks-cybersecurity" && (
                    <button
                      type="button"
                      onClick={() => openTutor(specialtySubject.id)}
                      className="btn-secondary inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium"
                    >
                      <Bot className="h-3.5 w-3.5 text-[var(--accent)]" />
                      <span>اسأل البوت في منهج التخصص</span>
                    </button>
                  )}
                </>
              ) : (
                <Link
                  href={`/subjects/${specialtySubject.id}`}
                  className="btn-secondary inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-medium"
                >
                  <Clock className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                  <span>صفحة المادة قيد الإعداد</span>
                </Link>
              )}
            </div>
          </div>
        </section>
      )}

      {mistakesCount > 0 && specialtySubject && (
        <section className="mt-5">
          <Link
            href={`/subjects/${specialtySubject.id}/quiz?scope=mistakes`}
            className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--danger)]/35 bg-[var(--danger-soft)]/70 px-4 py-3 transition hover:border-[var(--danger)]"
          >
            <div className="flex items-center gap-2.5">
              <AlertCircle className="h-4 w-4 shrink-0 text-[var(--danger)]" />
              <p className="text-xs font-semibold text-[var(--text-primary)] sm:text-sm">
                لديك {mistakesCount} سؤالاً في بنك الأخطاء بحاجة للمراجعة قبل الامتحان
              </p>
            </div>
            <span className="text-xs font-semibold text-[var(--danger)]">
              بدء المراجعة ←
            </span>
          </Link>
        </section>
      )}

      <section className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-bold text-[var(--text-primary)]">
            المواد المشتركة ({commonSubjects.length} مواد)
          </h2>
          <span className="text-xs text-[var(--text-muted)]">
            مقررة على جميع الشعب
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {commonSubjects.map((sub) => {
            const subCompleted = hydrated
              ? progress.completedLessons.filter((k) => k.startsWith(`${sub.id}:`)).length
              : 0;
            return (
              <SubjectCard
                key={sub.id}
                subject={sub}
                completedLessonsCount={subCompleted}
              />
            );
          })}
        </div>
      </section>
    </div>
  );
}
