"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Bot, Check, Copy, FileText } from "lucide-react";
import type { CommandCategory, LessonCommandItem } from "@/types/practical";
import { COMMAND_CATEGORY_META } from "@/lib/lessonCommands";
import { BidiText } from "@/components/BidiText";

const CATEGORY_BADGE_STYLES: Record<CommandCategory, string> = {
  config: "border-blue-500/25 bg-blue-500/10 text-blue-600 dark:text-blue-300",
  security:
    "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  verify: "border-cyan-500/25 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300",
  troubleshoot:
    "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  recon: "border-rose-500/25 bg-rose-500/10 text-rose-700 dark:text-rose-300",
  automation:
    "border-teal-500/25 bg-teal-500/10 text-teal-700 dark:text-teal-300",
  gui: "border-slate-500/25 bg-slate-500/10 text-slate-700 dark:text-slate-300",
};

export function CommandCardItem({
  cmd,
  index,
  subjectId,
  isHighlighted,
  groupByLesson,
  showLessonLinks,
  onOpenPdfPage,
  onAskTutor,
}: {
  cmd: LessonCommandItem;
  index: number;
  subjectId: string;
  isHighlighted: boolean;
  groupByLesson: boolean;
  showLessonLinks: boolean;
  onOpenPdfPage?: (page: number) => void;
  onAskTutor: (prompt: string) => void;
}) {
  const [copied, setCopied] = useState(false);
  const catMeta = cmd.category ? COMMAND_CATEGORY_META[cmd.category] : null;
  const catStyle = cmd.category ? CATEGORY_BADGE_STYLES[cmd.category] : "";

  function handleCopy() {
    navigator.clipboard?.writeText(cmd.example).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="p-4 transition hover:bg-[var(--bg-subtle)]/30 sm:px-6">
      <div className="flex flex-wrap items-start justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-md bg-[var(--bg-accent-soft)] px-1.5 text-xs font-bold tabular-nums text-[var(--accent)]">
            {index + 1}
          </span>
          <code
            dir="ltr"
            className="bidi-ltr rounded-lg border border-[var(--accent)]/25 bg-[var(--bg-subtle)] px-2.5 py-1 font-mono text-xs font-bold text-[var(--accent)] sm:text-sm"
          >
            {cmd.command}
          </code>
          <span
            dir="ltr"
            className="bidi-ltr rounded-md border border-[var(--border-soft)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono text-[11px] font-medium text-[var(--text-muted)]"
            title="الوضع الذي يُكتب فيه الأمر"
          >
            {cmd.prompt ? `${cmd.prompt} • ${cmd.mode}` : cmd.mode}
          </span>
          {catMeta && (
            <span
              className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${catStyle}`}
            >
              {catMeta.shortAr}
            </span>
          )}
          {isHighlighted && !groupByLesson && (
            <span className="rounded-md bg-[var(--success-soft)] px-2 py-0.5 text-[10px] font-bold text-[var(--success)]">
              داخل اللاب الحالي
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {cmd.pageRef &&
            (onOpenPdfPage ? (
              <button
                type="button"
                onClick={() => onOpenPdfPage(cmd.pageRef!)}
                className="calm-pill inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium hover:border-[var(--accent)] hover:text-[var(--accent)]"
                title="افتح صفحة الأمر في الكتاب"
              >
                <FileText className="h-3 w-3" />
                <span>ص {cmd.pageRef}</span>
              </button>
            ) : (
              <span className="calm-pill inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium">
                <FileText className="h-3 w-3" />
                <span>ص {cmd.pageRef}</span>
              </span>
            ))}

          {showLessonLinks && (
            <Link
              href={`/subjects/${subjectId}/units/unit-${cmd.unitNumber}/lessons/${cmd.lessonId}`}
              className="btn-secondary inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-[var(--accent)]"
            >
              <span>الدرس</span>
            </Link>
          )}

          <button
            type="button"
            onClick={handleCopy}
            className="btn-secondary inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium"
            title="نسخ مثال الأمر"
          >
            {copied ? (
              <>
                <Check className="h-3 w-3 text-[var(--success)]" />
                <span>اتنسخ</span>
              </>
            ) : (
              <>
                <Copy className="h-3 w-3" />
                <span>نسخ</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() =>
              onAskTutor(
                `اشرحلي أمر "${cmd.command}" في الوحدة ${cmd.unitNumber} بالتفصيل مع كل جزء فيه وإزاي بستخدمه عملياً؟`
              )
            }
            className="btn-secondary inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium"
            title="اسأل البوت عن الأمر ده"
          >
            <Bot className="h-3 w-3 text-[var(--accent)]" />
            <span className="hidden sm:inline">اشرحهولي</span>
          </button>
        </div>
      </div>

      <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-primary)]">
        <BidiText text={cmd.explanationAr} />
      </p>

      {cmd.parts && cmd.parts.length > 0 && (
        <div className="mt-3 rounded-xl border border-[var(--border-soft)] bg-[var(--bg-subtle)]/40 p-3">
          <span className="mb-2 block text-[11px] font-bold text-[var(--accent)]">
            تفكيك أجزاء الأمر ومعنى كل كلمة:
          </span>
          <div className="grid gap-1.5 sm:grid-cols-2">
            {cmd.parts.map((pt, pIdx) => (
              <div
                key={pIdx}
                className="flex flex-wrap items-baseline gap-1.5 rounded-lg border border-[var(--border-soft)]/70 bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs"
              >
                <code
                  dir="ltr"
                  className="bidi-ltr rounded bg-[var(--bg-accent-soft)] px-1.5 py-0.5 font-mono text-[11px] font-bold text-[var(--accent)]"
                >
                  {pt.token}
                </code>
                <span className="text-[var(--text-muted)]">←</span>
                <span className="text-[var(--text-secondary)]">
                  <BidiText text={pt.meaningAr} />
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div dir="ltr" className="mt-3 grid gap-2 sm:grid-cols-2">
        <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-page)] px-3 py-2 text-left">
          <span className="block text-[10px] font-bold uppercase tracking-wide text-[var(--text-muted)]">
            Syntax
          </span>
          <pre className="mt-1 overflow-x-auto whitespace-pre-wrap font-mono text-xs text-[var(--text-primary)]">
            {cmd.syntax}
          </pre>
        </div>
        <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-page)] px-3 py-2 text-left">
          <span className="block text-[10px] font-bold uppercase tracking-wide text-[var(--accent)]">
            Textbook Example
          </span>
          <pre className="mt-1 overflow-x-auto whitespace-pre-wrap font-mono text-xs text-[var(--text-primary)]">
            {cmd.example}
          </pre>
        </div>
      </div>

      {(cmd.expectedOutputAr || cmd.expectedOutputCode) && (
        <div className="mt-2.5 rounded-xl border border-[var(--success)]/25 bg-[var(--success-soft)]/30 px-3 py-2 text-xs">
          {cmd.expectedOutputAr && (
            <p className="font-medium text-[var(--text-primary)]">
              <strong className="text-[var(--success)]">الناتج / التأثير المتوقع:</strong>{" "}
              <BidiText text={cmd.expectedOutputAr} />
            </p>
          )}
          {cmd.expectedOutputCode && (
            <pre
              dir="ltr"
              className="mt-1.5 overflow-x-auto rounded-lg border border-[var(--border-soft)] bg-[var(--bg-page)] p-2 text-left font-mono text-[11px] leading-relaxed text-[var(--text-secondary)]"
            >
              {cmd.expectedOutputCode}
            </pre>
          )}
        </div>
      )}

      {cmd.examTipAr && (
        <p className="mt-2 rounded-lg bg-[var(--warn-soft)]/70 px-3 py-1.5 text-xs font-medium text-[var(--warn)]">
          ملاحظة امتحان: <BidiText text={cmd.examTipAr} />
        </p>
      )}
    </div>
  );
}
