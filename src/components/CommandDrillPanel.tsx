"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Eye, RotateCcw, XCircle } from "lucide-react";
import type { LessonCommandItem } from "@/types/practical";
import { gradeSingleCommandInput } from "@/lib/lessonCommands";
import { BidiText } from "@/components/BidiText";

export function CommandDrillPanel({
  drillPool,
  totalCommandsCount,
  masteredIds,
  onMarkMastered,
}: {
  drillPool: LessonCommandItem[];
  totalCommandsCount: number;
  masteredIds: string[];
  onMarkMastered: (cmdId: string) => void;
}) {
  const [drillIdx, setDrillIdx] = useState(0);
  const [drillInput, setDrillInput] = useState("");
  const [drillResult, setDrillResult] = useState<{
    correct: boolean;
    feedbackAr: string;
  } | null>(null);
  const [showHint, setShowHint] = useState(false);

  const poolKey = drillPool.map((c) => c.id).join(",");
  useEffect(() => {
    setDrillIdx(0);
    setDrillInput("");
    setDrillResult(null);
    setShowHint(false);
  }, [poolKey]);

  if (drillPool.length === 0) return null;

  const activeCmd = drillPool[drillIdx % drillPool.length];
  const masteredCount = masteredIds.length;

  function handleCheckDrill(e: React.FormEvent) {
    e.preventDefault();
    const res = gradeSingleCommandInput(drillInput, activeCmd);
    setDrillResult(res);
    if (res.correct) {
      onMarkMastered(activeCmd.id);
    }
  }

  function goToNextDrill() {
    setDrillIdx((i) => (i + 1) % drillPool.length);
    setDrillInput("");
    setDrillResult(null);
    setShowHint(false);
  }

  return (
    <div className="p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
        <span>
          الأمر{" "}
          <bdi dir="ltr" className="bidi-ltr font-bold tabular-nums text-[var(--text-primary)]">
            {(drillIdx % drillPool.length) + 1} / {drillPool.length}
          </bdi>{" "}
          • الوضع:{" "}
          <bdi dir="ltr" className="bidi-ltr font-bold text-[var(--accent)]">
            {activeCmd.prompt
              ? `${activeCmd.prompt} (${activeCmd.mode})`
              : activeCmd.mode}
          </bdi>
        </span>
        <span className="font-semibold tabular-nums text-[var(--success)]">
          أنجزت {masteredCount} من {totalCommandsCount} أمر
        </span>
      </div>

      <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-page)] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold text-[var(--accent)]">
            اكتب الأمر اللي بيقوم بالوظيفة دي:
          </p>
          {activeCmd.lessonTitleAr && (
            <span className="rounded-md bg-[var(--bg-surface)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-muted)]">
              <BidiText text={activeCmd.lessonTitleAr} />
            </span>
          )}
        </div>
        <p className="mt-2 text-base font-bold leading-relaxed text-[var(--text-primary)]">
          <BidiText text={activeCmd.explanationAr} />
        </p>
        {activeCmd.examTipAr && (
          <p className="mt-2 text-xs text-[var(--text-secondary)]">
            تلميح: <BidiText text={activeCmd.examTipAr} />
          </p>
        )}

        <form onSubmit={handleCheckDrill} className="mt-4 space-y-3">
          <input
            type="text"
            dir="ltr"
            value={drillInput}
            onChange={(e) => setDrillInput(e.target.value)}
            placeholder="Type the command here (e.g. switchport port-security mac-address sticky)..."
            className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-3 text-left font-mono text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
          />

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="submit"
              className="btn-primary inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>تحقق من الأمر</span>
            </button>
            <button
              type="button"
              onClick={() => setShowHint((s) => !s)}
              className="btn-secondary inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium"
            >
              <Eye className="h-3.5 w-3.5" />
              <span>{showHint ? "إخفاء الإجابة" : "اكشف الأمر"}</span>
            </button>
            <button
              type="button"
              onClick={goToNextDrill}
              className="btn-secondary inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>الأمر اللي بعده ←</span>
            </button>
          </div>
        </form>

        {drillResult && (
          <div
            className={`mt-4 flex items-start gap-2 rounded-xl border p-3 text-xs font-semibold ${
              drillResult.correct
                ? "border-[var(--success)]/40 bg-[var(--success-soft)] text-[var(--success)]"
                : "border-[var(--danger)]/40 bg-[var(--danger-soft)] text-[var(--danger)]"
            }`}
          >
            {drillResult.correct ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            ) : (
              <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
            )}
            <span>
              <BidiText text={drillResult.feedbackAr} />
            </span>
          </div>
        )}

        {(showHint || (drillResult && !drillResult.correct)) && (
          <div className="mt-3 space-y-2 rounded-xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-3">
            <span
              dir="rtl"
              className="block text-start text-[11px] font-bold text-[var(--accent)]"
            >
              الصيغة والمثال من الكتاب (ص {activeCmd.pageRef || "—"})
            </span>
            <pre
              dir="ltr"
              className="overflow-x-auto whitespace-pre-wrap text-left font-mono text-xs text-[var(--text-primary)]"
            >
              {activeCmd.syntax}
              {"\n\n"}
              {activeCmd.example}
            </pre>
            {activeCmd.parts && activeCmd.parts.length > 0 && (
              <div className="border-t border-[var(--border-soft)] pt-2 text-xs">
                {activeCmd.parts.map((pt, i) => (
                  <p key={i} className="mt-1 text-[var(--text-secondary)]">
                    <code
                      dir="ltr"
                      className="bidi-ltr font-mono font-bold text-[var(--accent)]"
                    >
                      {pt.token}
                    </code>{" "}
                    ← <BidiText text={pt.meaningAr} />
                  </p>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
