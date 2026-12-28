"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Bot,
  Check,
  CheckCircle2,
  Copy,
  Eye,
  FileText,
  FlaskConical,
  RotateCcw,
  Terminal,
  XCircle,
} from "lucide-react";
import {
  getCommandsForLesson,
  gradeSingleCommandInput,
} from "@/lib/lessonCommands";
import { BidiText } from "@/components/BidiText";
import { useAppShell } from "@/components/AppShell";

export function LessonCommandsReview({
  subjectId,
  unitNumber,
  lessonId,
  onOpenPdfPage,
}: {
  subjectId: string;
  unitNumber: number;
  lessonId: string;
  onOpenPdfPage?: (page: number) => void;
}) {
  const commands = useMemo(
    () => getCommandsForLesson(subjectId, lessonId),
    [subjectId, lessonId]
  );
  const { openTutor } = useAppShell();

  const [tab, setTab] = useState<"list" | "drill">("list");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [drillIdx, setDrillIdx] = useState(0);
  const [drillInput, setDrillInput] = useState("");
  const [drillResult, setDrillResult] = useState<{
    correct: boolean;
    feedbackAr: string;
  } | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [masteredIds, setMasteredIds] = useState<string[]>([]);

  if (commands.length === 0) return null;

  const activeCmd = commands[drillIdx % commands.length];

  function handleCopy(id: string, text: string) {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(id);
    setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1500);
  }

  function handleCheckDrill(e: React.FormEvent) {
    e.preventDefault();
    const res = gradeSingleCommandInput(drillInput, activeCmd);
    setDrillResult(res);
    if (res.correct && !masteredIds.includes(activeCmd.id)) {
      setMasteredIds((prev) => [...prev, activeCmd.id]);
    }
  }

  function goToNextDrill() {
    setDrillIdx((i) => (i + 1) % commands.length);
    setDrillInput("");
    setDrillResult(null);
    setShowHint(false);
  }

  return (
    <section
      id="lesson-commands-review"
      dir="rtl"
      className="calm-card overflow-hidden border-[var(--accent)]/30"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-soft)] bg-[var(--bg-accent-soft)]/50 px-5 py-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)] text-white">
            <Terminal className="h-4.5 w-4.5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-[var(--text-primary)]">
              مراجعة كل أوامر الدرس العملية ({commands.length} أمر من الكتاب)
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              كل الكوماندات اللي جت في الدرس ده متجمّعة تحت بعض — راجعها أو اختبر نفسك في كتابتها فوراً!
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setTab("list")}
              className={`rounded-lg px-3 py-1.5 font-semibold transition ${
                tab === "list"
                  ? "bg-[var(--accent)] text-white"
                  : "text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
              }`}
            >
              قائمة الأوامر ({commands.length})
            </button>
            <button
              type="button"
              onClick={() => setTab("drill")}
              className={`rounded-lg px-3 py-1.5 font-semibold transition ${
                tab === "drill"
                  ? "bg-[var(--accent)] text-white"
                  : "text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
              }`}
            >
              اختبر حفظك للأوامر (
              <bdi dir="ltr" className="bidi-ltr">
                {masteredIds.length}/{commands.length}
              </bdi>
              )
            </button>
          </div>

          <Link
            href={`/subjects/${subjectId}/labs?unit=${unitNumber}`}
            className="btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold"
          >
            <FlaskConical className="h-3.5 w-3.5 text-[var(--accent)]" />
            <span>
              <BidiText text={`لابات وامتحان Unit ${unitNumber}`} />
            </span>
          </Link>
        </div>
      </div>

      {/* TAB 1: Complete Commands Cheat-Sheet */}
      {tab === "list" && (
        <div className="divide-y divide-[var(--border-soft)]">
          {commands.map((cmd, idx) => (
            <div
              key={cmd.id}
              className="p-4 transition hover:bg-[var(--bg-subtle)]/35 sm:px-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-[var(--bg-accent-soft)] text-xs font-bold text-[var(--accent)]">
                    {idx + 1}
                  </span>
                  <code
                    dir="ltr"
                    className="bidi-ltr rounded-lg border border-[var(--border-soft)] bg-[var(--bg-subtle)] px-2.5 py-1 font-mono text-xs font-bold text-[var(--accent)] sm:text-sm"
                  >
                    {cmd.command}
                  </code>
                  <span dir="ltr" className="bidi-ltr rounded-md border border-[var(--border-soft)] bg-[var(--bg-surface)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-muted)]">
                    {cmd.mode}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  {cmd.pageRef && onOpenPdfPage && (
                    <button
                      type="button"
                      onClick={() => onOpenPdfPage(cmd.pageRef!)}
                      className="calm-pill inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium hover:border-[var(--accent)] hover:text-[var(--accent)]"
                    >
                      <FileText className="h-3 w-3" />
                      <span>ص {cmd.pageRef}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleCopy(cmd.id, cmd.example)}
                    className="btn-secondary inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium"
                    title="نسخ مثال الأمر"
                  >
                    {copiedId === cmd.id ? (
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
                      openTutor(
                        subjectId,
                        `اشرحلي أمر "${cmd.command}" في الوحدة ${unitNumber} وإزاي بستخدمه عملياً؟`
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

              {/* Syntax & Textbook Example */}
              <div
                dir="ltr"
                className="mt-2.5 grid gap-2 sm:grid-cols-2"
              >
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

              {cmd.examTipAr && (
                <p className="mt-2 rounded-lg bg-[var(--warn-soft)]/70 px-3 py-1.5 text-xs font-medium text-[var(--warn)]">
                  ⚡ تركاية امتحان: <BidiText text={cmd.examTipAr} />
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* TAB 2: Interactive Command Recall Drill */}
      {tab === "drill" && (
        <div className="p-5 sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
            <span>
              الأمر{" "}
              <bdi dir="ltr" className="bidi-ltr font-bold text-[var(--text-primary)]">
                {(drillIdx % commands.length) + 1} / {commands.length}
              </bdi>{" "}
              • الوضع:{" "}
              <bdi dir="ltr" className="bidi-ltr font-bold text-[var(--accent)]">
                {activeCmd.mode}
              </bdi>
            </span>
            <span className="font-semibold text-[var(--success)]">
              أنجزت {masteredIds.length} من {commands.length} أمر ✓
            </span>
          </div>

          <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-page)] p-5">
            <p className="text-xs font-semibold text-[var(--accent)]">
              اكتب الأمر اللي بيقوم بالوظيفة دي:
            </p>
            <p className="mt-2 text-base font-bold leading-relaxed text-[var(--text-primary)]">
              <BidiText text={activeCmd.explanationAr} />
            </p>
            {activeCmd.examTipAr && (
              <p className="mt-2 text-xs text-[var(--text-secondary)]">
                💡 تلميح: <BidiText text={activeCmd.examTipAr} />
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
                  className="btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>تحقق من الأمر</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowHint((s) => !s)}
                  className="btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-medium"
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>{showHint ? "إخفاء الإجابة" : "اكشف الأمر"}</span>
                </button>
                <button
                  type="button"
                  onClick={goToNextDrill}
                  className="btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-medium"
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
              <div className="mt-3 rounded-xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-3">
                <span
                  dir="rtl"
                  className="block text-right text-[11px] font-bold text-[var(--accent)]"
                >
                  الصيغة والمثال من الكتاب (ص {activeCmd.pageRef || "—"})
                </span>
                <pre
                  dir="ltr"
                  className="mt-1.5 overflow-x-auto whitespace-pre-wrap text-left font-mono text-xs text-[var(--text-primary)]"
                >
                  {activeCmd.syntax}
                  {"\n\n"}
                  {activeCmd.example}
                </pre>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
