"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Bot,
  Check,
  CheckCircle2,
  Copy,
  Eye,
  FileText,
  FlaskConical,
  Layers,
  RotateCcw,
  Search,
  Sparkles,
  Terminal,
  XCircle,
} from "lucide-react";
import type { CommandCategory, LessonCommandItem } from "@/types/practical";
import {
  COMMAND_CATEGORY_META,
  PRACTICAL_LESSON_META,
  gradeSingleCommandInput,
} from "@/lib/lessonCommands";
import { BidiText } from "@/components/BidiText";
import { useAppShell } from "@/components/AppShell";

const CATEGORY_BADGE_STYLES: Record<CommandCategory, string> = {
  config: "border-blue-500/25 bg-blue-500/10 text-blue-600 dark:text-blue-300",
  security: "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  verify: "border-cyan-500/25 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300",
  troubleshoot: "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  recon: "border-rose-500/25 bg-rose-500/10 text-rose-700 dark:text-rose-300",
  automation: "border-violet-500/25 bg-violet-500/10 text-violet-700 dark:text-violet-300",
  gui: "border-indigo-500/25 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300",
};

export interface CommandGuidePanelProps {
  id?: string;
  subjectId: string;
  commands: LessonCommandItem[];
  titleAr: string;
  subtitleAr: string;
  /** Group commands visually by lesson (ideal for full-unit guides inside Labs) */
  groupByLesson?: boolean;
  /** Highlight commands that belong directly to the active lab's lessons */
  highlightLessonIds?: string[];
  /** Show direct link to each command's lesson page */
  showLessonLinks?: boolean;
  /** Optional PDF jump handler (used inside LessonStudio) */
  onOpenPdfPage?: (page: number) => void;
  /** Optional header action link (e.g. jump to Unit Labs from a lesson) */
  headerLink?: { href: string; labelAr: string };
}

export function CommandGuidePanel({
  id,
  subjectId,
  commands,
  titleAr,
  subtitleAr,
  groupByLesson = false,
  highlightLessonIds,
  showLessonLinks = false,
  onOpenPdfPage,
  headerLink,
}: CommandGuidePanelProps) {
  const { openTutor } = useAppShell();

  const [tab, setTab] = useState<"list" | "drill">("list");
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState<CommandCategory | "all">("all");
  const [lessonFilter, setLessonFilter] = useState<string>("all");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Interactive drill state
  const [drillIdx, setDrillIdx] = useState(0);
  const [drillInput, setDrillInput] = useState("");
  const [drillResult, setDrillResult] = useState<{
    correct: boolean;
    feedbackAr: string;
  } | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [masteredIds, setMasteredIds] = useState<string[]>([]);

  // Reset filters & drill smoothly when the command set changes (e.g. switching units/labs)
  const datasetKey = useMemo(
    () => commands.map((c) => c.id).join(","),
    [commands]
  );
  useEffect(() => {
    setSearch("");
    setCatFilter("all");
    setLessonFilter("all");
    setDrillIdx(0);
    setDrillInput("");
    setDrillResult(null);
    setShowHint(false);
  }, [datasetKey]);

  const highlightSet = useMemo(
    () => new Set(highlightLessonIds || []),
    [highlightLessonIds]
  );

  // Available categories present in this command list
  const availableCategories = useMemo(() => {
    const seen = new Set<CommandCategory>();
    for (const c of commands) {
      if (c.category) seen.add(c.category);
    }
    return Array.from(seen);
  }, [commands]);

  // Available lessons present in this command list (for unit-wide filtering)
  const availableLessons = useMemo(() => {
    const map = new Map<
      string,
      { lessonId: string; lessonNumber: number; titleAr: string; count: number }
    >();
    for (const c of commands) {
      const existing = map.get(c.lessonId);
      if (existing) {
        existing.count++;
      } else {
        const meta = PRACTICAL_LESSON_META[c.lessonId];
        map.set(c.lessonId, {
          lessonId: c.lessonId,
          lessonNumber: meta?.lessonNumber || 0,
          titleAr: meta?.titleAr || c.lessonTitleAr || c.lessonId,
          count: 1,
        });
      }
    }
    return Array.from(map.values()).sort(
      (a, b) => a.lessonNumber - b.lessonNumber
    );
  }, [commands]);

  const filteredCommands = useMemo(() => {
    const q = search.trim().toLowerCase();
    return commands.filter((c) => {
      if (catFilter !== "all" && c.category !== catFilter) return false;
      if (lessonFilter === "__lab__") {
        if (highlightSet.size > 0 && !highlightSet.has(c.lessonId)) return false;
      } else if (lessonFilter !== "all" && c.lessonId !== lessonFilter) {
        return false;
      }
      if (!q) return true;
      const inParts = (c.parts || []).some(
        (p) =>
          p.token.toLowerCase().includes(q) ||
          p.meaningAr.toLowerCase().includes(q)
      );
      return (
        c.command.toLowerCase().includes(q) ||
        c.syntax.toLowerCase().includes(q) ||
        c.example.toLowerCase().includes(q) ||
        c.explanationAr.toLowerCase().includes(q) ||
        c.mode.toLowerCase().includes(q) ||
        inParts
      );
    });
  }, [commands, catFilter, lessonFilter, highlightSet, search]);

  const groupedByLesson = useMemo(() => {
    if (!groupByLesson) return null;
    const map = new Map<
      string,
      {
        lessonId: string;
        lessonNumber: number;
        unitNumber: number;
        titleAr: string;
        titleEn: string;
        items: LessonCommandItem[];
      }
    >();
    for (const c of filteredCommands) {
      let grp = map.get(c.lessonId);
      if (!grp) {
        const meta = PRACTICAL_LESSON_META[c.lessonId];
        grp = {
          lessonId: c.lessonId,
          lessonNumber: meta?.lessonNumber || 0,
          unitNumber: c.unitNumber,
          titleAr: meta?.titleAr || c.lessonTitleAr || c.lessonId,
          titleEn: meta?.titleEn || c.lessonTitleEn || "",
          items: [],
        };
        map.set(c.lessonId, grp);
      }
      grp.items.push(c);
    }
    return Array.from(map.values()).sort((a, b) =>
      a.unitNumber !== b.unitNumber
        ? a.unitNumber - b.unitNumber
        : a.lessonNumber - b.lessonNumber
    );
  }, [filteredCommands, groupByLesson]);

  if (commands.length === 0) return null;

  const drillPool = filteredCommands.length > 0 ? filteredCommands : commands;
  const activeCmd = drillPool[drillIdx % drillPool.length];
  const masteredInCurrent = commands.filter((c) =>
    masteredIds.includes(c.id)
  ).length;

  function handleCopy(cmdId: string, text: string) {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(cmdId);
    setTimeout(() => setCopiedId((prev) => (prev === cmdId ? null : prev)), 1500);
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
    setDrillIdx((i) => (i + 1) % drillPool.length);
    setDrillInput("");
    setDrillResult(null);
    setShowHint(false);
  }

  function renderCommandCard(cmd: LessonCommandItem, idx: number) {
    const catMeta = cmd.category ? COMMAND_CATEGORY_META[cmd.category] : null;
    const catStyle = cmd.category ? CATEGORY_BADGE_STYLES[cmd.category] : "";
    const isHighlighted = highlightSet.has(cmd.lessonId);

    return (
      <div
        key={cmd.id}
        className="p-4 transition hover:bg-[var(--bg-subtle)]/30 sm:px-6"
      >
        {/* Top Row: Command Name + Mode/Prompt + Category + Actions */}
        <div className="flex flex-wrap items-start justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-md bg-[var(--bg-accent-soft)] px-1.5 text-xs font-bold text-[var(--accent)]">
              {idx + 1}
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

        {/* Clear Arabic Explanation */}
        <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-primary)]">
          <BidiText text={cmd.explanationAr} />
        </p>

        {/* Parameter-by-Parameter Breakdown (تفكيك أجزاء الأمر) */}
        {cmd.parts && cmd.parts.length > 0 && (
          <div className="mt-3 rounded-xl border border-[var(--border-soft)] bg-[var(--bg-subtle)]/40 p-3">
            <span className="mb-2 block text-[11px] font-bold text-[var(--accent)]">
              🔎 تفكيك أجزاء الأمر ومعنى كل كلمة:
            </span>
            <div className="grid gap-1.5 sm:grid-cols-2">
              {cmd.parts.map((pt, pIdx) => (
                <div
                  key={pIdx}
                  className="flex flex-wrap items-baseline gap-1.5 rounded-lg bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs border border-[var(--border-soft)]/70"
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

        {/* Syntax & Textbook Example Side-by-Side */}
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

        {/* Expected Output / Result */}
        {(cmd.expectedOutputAr || cmd.expectedOutputCode) && (
          <div className="mt-2.5 rounded-xl border border-[var(--success)]/25 bg-[var(--success-soft)]/30 px-3 py-2 text-xs">
            {cmd.expectedOutputAr && (
              <p className="font-medium text-[var(--text-primary)]">
                ✅ <strong className="text-[var(--success)]">الناتج / التأثير المتوقع:</strong>{" "}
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

        {/* Exam Tip */}
        {cmd.examTipAr && (
          <p className="mt-2 rounded-lg bg-[var(--warn-soft)]/70 px-3 py-1.5 text-xs font-medium text-[var(--warn)]">
            ⚡ تركاية امتحان: <BidiText text={cmd.examTipAr} />
          </p>
        )}
      </div>
    );
  }

  return (
    <section
      id={id}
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
              <BidiText text={titleAr} />
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              <BidiText text={subtitleAr} />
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
                  ? "bg-[var(--accent)] text-white shadow-xs"
                  : "text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
              }`}
            >
              شرح الأوامر ({commands.length})
            </button>
            <button
              type="button"
              onClick={() => setTab("drill")}
              className={`rounded-lg px-3 py-1.5 font-semibold transition ${
                tab === "drill"
                  ? "bg-[var(--accent)] text-white shadow-xs"
                  : "text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
              }`}
            >
              اختبر حفظك (
              <bdi dir="ltr" className="bidi-ltr">
                {masteredInCurrent}/{commands.length}
              </bdi>
              )
            </button>
          </div>

          {headerLink && (
            <Link
              href={headerLink.href}
              className="btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold"
            >
              <FlaskConical className="h-3.5 w-3.5 text-[var(--accent)]" />
              <span>
                <BidiText text={headerLink.labelAr} />
              </span>
            </Link>
          )}
        </div>
      </div>

      {/* Filter & Search Toolbar (shown in List view when commands >= 5) */}
      {tab === "list" && commands.length >= 5 && (
        <div className="space-y-2.5 border-b border-[var(--border-soft)] bg-[var(--bg-page)]/60 px-5 py-3.5">
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                type="text"
                dir="auto"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="ابحث داخل الأوامر أو الشرح (مثلاً: sticky, trust, overload, isakmp, nmap)..."
                className="w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-surface)] py-2 pr-8 pl-3 text-xs text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
              />
            </div>

            {availableCategories.length > 1 && (
              <div className="flex flex-wrap items-center gap-1">
                <button
                  type="button"
                  onClick={() => setCatFilter("all")}
                  className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                    catFilter === "all"
                      ? "border-[var(--accent)] bg-[var(--bg-accent-soft)] text-[var(--accent)]"
                      : "border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
                  }`}
                >
                  الكل ({commands.length})
                </button>
                {availableCategories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCatFilter(cat)}
                    className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                      catFilter === cat
                        ? "border-[var(--accent)] bg-[var(--bg-accent-soft)] text-[var(--accent)]"
                        : "border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
                    }`}
                  >
                    {COMMAND_CATEGORY_META[cat].shortAr}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Lesson Filter Strip (shown when multiple lessons are represented, e.g., Full-Unit Guide!) */}
          {availableLessons.length > 1 && (
            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--text-muted)]">
                <Layers className="h-3.5 w-3.5" />
                <span>تصفية بالدرس:</span>
              </span>
              <button
                type="button"
                onClick={() => setLessonFilter("all")}
                className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                  lessonFilter === "all"
                    ? "border-[var(--accent)] bg-[var(--bg-accent-soft)] text-[var(--accent)]"
                    : "border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
                }`}
              >
                كل دروس الوحدة ({commands.length})
              </button>
              {highlightSet.size > 0 && (
                <button
                  type="button"
                  onClick={() => setLessonFilter("__lab__")}
                  className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                    lessonFilter === "__lab__"
                      ? "border-[var(--success)] bg-[var(--success-soft)] text-[var(--success)]"
                      : "border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
                  }`}
                >
                  <Sparkles className="h-3 w-3" />
                  <span>أوامر اللاب الحالي فقط</span>
                </button>
              )}
              {availableLessons.map((les) => (
                <button
                  key={les.lessonId}
                  type="button"
                  onClick={() => setLessonFilter(les.lessonId)}
                  className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                    lessonFilter === les.lessonId
                      ? "border-[var(--accent)] bg-[var(--bg-accent-soft)] text-[var(--accent)]"
                      : "border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
                  }`}
                >
                  الدرس {les.lessonNumber} ({les.count})
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 1: Rich Command Explanations */}
      {tab === "list" && (
        <div>
          {filteredCommands.length === 0 ? (
            <div className="p-8 text-center text-xs text-[var(--text-muted)]">
              مفيش أوامر مطابقة للبحث ده — جرّب تمسح الفلتر أو تبحث بكلمة تانية.
            </div>
          ) : groupedByLesson ? (
            <div className="divide-y-2 divide-[var(--border-soft)]">
              {groupedByLesson.map((grp) => {
                const isLabLesson = highlightSet.has(grp.lessonId);
                return (
                  <div key={grp.lessonId}>
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-soft)] bg-[var(--bg-subtle)]/70 px-5 py-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          dir="ltr"
                          className="bidi-ltr rounded-md bg-[var(--accent)] px-2 py-0.5 text-[11px] font-bold text-white"
                        >
                          Unit {grp.unitNumber} • L{grp.lessonNumber}
                        </span>
                        <h3 className="text-xs font-extrabold text-[var(--text-primary)] sm:text-sm">
                          <BidiText text={grp.titleAr} />
                        </h3>
                        {isLabLesson && (
                          <span className="rounded-md bg-[var(--success-soft)] px-2 py-0.5 text-[10px] font-bold text-[var(--success)]">
                            مرتبط باللاب المفتوح
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-[11px]">
                        <span className="font-semibold text-[var(--text-muted)]">
                          {grp.items.length} أمر
                        </span>
                        {showLessonLinks && (
                          <Link
                            href={`/subjects/${subjectId}/units/unit-${grp.unitNumber}/lessons/${grp.lessonId}#lesson-commands-review`}
                            className="font-semibold text-[var(--accent)] hover:underline"
                          >
                            افتح الدرس ←
                          </Link>
                        )}
                      </div>
                    </div>
                    <div className="divide-y divide-[var(--border-soft)]">
                      {grp.items.map((cmd, idx) => renderCommandCard(cmd, idx))}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="divide-y divide-[var(--border-soft)]">
              {filteredCommands.map((cmd, idx) => renderCommandCard(cmd, idx))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: Interactive Command Recall Drill */}
      {tab === "drill" && (
        <div className="p-5 sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
            <span>
              الأمر{" "}
              <bdi dir="ltr" className="bidi-ltr font-bold text-[var(--text-primary)]">
                {(drillIdx % drillPool.length) + 1} / {drillPool.length}
              </bdi>{" "}
              • الوضع:{" "}
              <bdi dir="ltr" className="bidi-ltr font-bold text-[var(--accent)]">
                {activeCmd.prompt ? `${activeCmd.prompt} (${activeCmd.mode})` : activeCmd.mode}
              </bdi>
            </span>
            <span className="font-semibold text-[var(--success)]">
              أنجزت {masteredInCurrent} من {commands.length} أمر ✓
            </span>
          </div>

          <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-page)] p-5">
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
              <div className="mt-3 space-y-2 rounded-xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-3">
                <span
                  dir="rtl"
                  className="block text-right text-[11px] font-bold text-[var(--accent)]"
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
                        <code dir="ltr" className="bidi-ltr font-mono font-bold text-[var(--accent)]">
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
      )}
    </section>
  );
}
