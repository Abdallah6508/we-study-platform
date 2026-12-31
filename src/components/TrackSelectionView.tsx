"use client";

import React from "react";
import { ArrowLeft } from "lucide-react";
import type { SubjectSummary, TrackId } from "@/types/curriculum";
import { TRACKS } from "@/lib/tracks";
import { BidiText } from "@/components/BidiText";
import { TrackIcon } from "@/components/TrackIcon";

export function TrackSelectionView({
  subjects,
  onSelectTrack,
}: {
  subjects: SubjectSummary[];
  onSelectTrack: (trackId: TrackId) => void;
}) {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="max-w-2xl border-b border-[var(--border-soft)] pb-6">
        <p className="text-xs font-semibold tracking-wide text-[var(--accent)]">
          <BidiText text="مدارس WE للتكنولوجيا التطبيقية — الصف الثالث" />
        </p>
        <h1 className="mt-2 text-2xl font-bold leading-snug text-[var(--text-primary)] sm:text-3xl">
          اختر قسمك الدراسي لفتح موادك
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
          تظهر لك المواد المشتركة السبع (فيزياء، رياضيات، عربي، إنجليزي، دراسات، اقتصاد، تربية دينية) مع مادة تخصصك فقط، ويمكنك تبديل القسم في أي وقت من الشريط العلوي.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
        {TRACKS.map((t, idx) => {
          const specSub = subjects.find((s) => s.id === t.specialtySubjectId);
          const readyUnits = specSub?.unitCount || 0;
          const readyLessons = specSub?.lessonCount || 0;
          const readyQuestions = specSub?.questionCount || 0;

          return (
            <button
              key={t.id}
              type="button"
              onClick={() => onSelectTrack(t.id)}
              className={`calm-card group flex flex-col justify-between p-6 text-start transition hover:border-[var(--accent)] ${
                idx === 0 ? "md:border-[var(--accent)]/45" : ""
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--bg-accent-soft)] text-[var(--accent)]">
                    <TrackIcon id={t.id} className="h-5 w-5" />
                  </div>
                  {readyUnits > 0 ? (
                    <span className="rounded-md bg-[var(--success-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--success)]">
                      جاهز للمذاكرة
                    </span>
                  ) : (
                    <span className="calm-pill rounded-md px-2 py-0.5 text-[11px]">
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
                  <p className="mt-4 border-t border-[var(--border-soft)] pt-3 text-xs tabular-nums text-[var(--text-muted)]">
                    {readyUnits} وحدات • {readyLessons} درساً • {readyQuestions} سؤالاً
                  </p>
                )}
              </div>

              <div className="mt-5 flex items-center justify-between text-xs font-semibold text-[var(--accent)]">
                <span>دخول قسم {t.shortAr}</span>
                <ArrowLeft className="h-4 w-4 transition group-hover:-translate-x-1" />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
