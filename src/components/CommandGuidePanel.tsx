"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { FlaskConical, Layers, Search, Sparkles, Terminal } from "lucide-react";
import type { CommandCategory, LessonCommandItem } from "@/types/practical";
import {
  COMMAND_CATEGORY_META,
  PRACTICAL_LESSON_META,
} from "@/lib/lessonCommands";
import { BidiText } from "@/components/BidiText";
import { useAppShell } from "@/components/AppShell";
import { CommandCardItem } from "@/components/CommandCardItem";
import { CommandDrillPanel } from "@/components/CommandDrillPanel";

export interface CommandGuidePanelProps {
  id?: string;
  subjectId: string;
  commands: LessonCommandItem[];
  titleAr: string;
  subtitleAr: string;
  groupByLesson?: boolean;
  highlightLessonIds?: string[];
  showLessonLinks?: boolean;
  onOpenPdfPage?: (page: number) => void;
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
  const [masteredIds, setMasteredIds] = useState<string[]>([]);

  const datasetKey = useMemo(
    () => commands.map((c) => c.id).join(","),
    [commands]
  );
  useEffect(() => {
    setSearch("");
    setCatFilter("all");
    setLessonFilter("all");
  }, [datasetKey]);

  const highlightSet = useMemo(
    () => new Set(highlightLessonIds || []),
    [highlightLessonIds]
  );

  const availableCategories = useMemo(() => {
    const seen = new Set<CommandCategory>();
    for (const c of commands) {
      if (c.category) seen.add(c.category);
    }
    return Array.from(seen);
  }, [commands]);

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
  const masteredInCurrent = commands.filter((c) =>
    masteredIds.includes(c.id)
  );

  function handleMarkMastered(cmdId: string) {
    setMasteredIds((prev) => (prev.includes(cmdId) ? prev : [...prev, cmdId]));
  }

  return (
    <section
      id={id}
      dir="rtl"
      className="calm-card overflow-hidden border-[var(--accent)]/30"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-soft)] bg-[var(--bg-accent-soft)]/50 px-5 py-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--accent)] text-[var(--on-accent)]">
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
          <div className="inline-flex rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setTab("list")}
              className={`rounded-md px-3 py-1.5 font-semibold transition ${
                tab === "list"
                  ? "bg-[var(--accent)] text-[var(--on-accent)] shadow-xs"
                  : "text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
              }`}
            >
              شرح الأوامر ({commands.length})
            </button>
            <button
              type="button"
              onClick={() => setTab("drill")}
              className={`rounded-md px-3 py-1.5 font-semibold transition ${
                tab === "drill"
                  ? "bg-[var(--accent)] text-[var(--on-accent)] shadow-xs"
                  : "text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
              }`}
            >
              اختبر حفظك (
              <bdi dir="ltr" className="bidi-ltr tabular-nums">
                {masteredInCurrent.length}/{commands.length}
              </bdi>
              )
            </button>
          </div>

          {headerLink && (
            <Link
              href={headerLink.href}
              className="btn-secondary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold"
            >
              <FlaskConical className="h-3.5 w-3.5 text-[var(--accent)]" />
              <span>
                <BidiText text={headerLink.labelAr} />
              </span>
            </Link>
          )}
        </div>
      </div>

      {tab === "list" && commands.length >= 5 && (
        <div className="space-y-2.5 border-b border-[var(--border-soft)] bg-[var(--bg-page)]/60 px-5 py-3.5">
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute start-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                type="text"
                dir="auto"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="ابحث داخل الأوامر أو الشرح (مثلاً: sticky، trust، overload، isakmp، nmap)..."
                className="w-full rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] py-2 ps-8 pe-3 text-xs text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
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
                          className="bidi-ltr rounded-md bg-[var(--accent)] px-2 py-0.5 text-[11px] font-bold text-[var(--on-accent)]"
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
                      {grp.items.map((cmd, idx) => (
                        <CommandCardItem
                          key={cmd.id}
                          cmd={cmd}
                          index={idx}
                          subjectId={subjectId}
                          isHighlighted={highlightSet.has(cmd.lessonId)}
                          groupByLesson={groupByLesson}
                          showLessonLinks={showLessonLinks}
                          onOpenPdfPage={onOpenPdfPage}
                          onAskTutor={(prompt) => openTutor(subjectId, prompt)}
                        />
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="divide-y divide-[var(--border-soft)]">
              {filteredCommands.map((cmd, idx) => (
                <CommandCardItem
                  key={cmd.id}
                  cmd={cmd}
                  index={idx}
                  subjectId={subjectId}
                  isHighlighted={highlightSet.has(cmd.lessonId)}
                  groupByLesson={groupByLesson}
                  showLessonLinks={showLessonLinks}
                  onOpenPdfPage={onOpenPdfPage}
                  onAskTutor={(prompt) => openTutor(subjectId, prompt)}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {tab === "drill" && (
        <CommandDrillPanel
          drillPool={drillPool}
          totalCommandsCount={commands.length}
          masteredIds={masteredInCurrent.map((c) => c.id)}
          onMarkMastered={handleMarkMastered}
        />
      )}
    </section>
  );
}
