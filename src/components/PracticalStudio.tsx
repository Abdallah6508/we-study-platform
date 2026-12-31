"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  BookOpen,
  Bot,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Copy,
  Eye,
  FlaskConical,
  HelpCircle,
  ListChecks,
  Network,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Terminal,
  Wrench,
  XCircle,
} from "lucide-react";
import { NETWORKS_PRACTICAL_LABS } from "@/data/practical/networks-practical";
import {
  NETWORKS_LESSON_COMMANDS,
  PRACTICAL_LESSON_META,
  getCommandsForUnit,
  gradePracticalTaskSubmission,
  type TaskGradeResult,
} from "@/lib/lessonCommands";
import { generatePracticalExam } from "@/lib/practicalExamGenerator";
import { TopologyDiagram } from "@/components/TopologyDiagram";
import { CommandGuidePanel } from "@/components/CommandGuidePanel";
import { BidiBlock, BidiText } from "@/components/BidiText";
import { hasArabicText } from "@/lib/bidi";
import { useAppShell } from "@/components/AppShell";
import type { PracticalExamScope } from "@/types/practical";

const LAB_PROGRESS_KEY = "we_practical_lab_steps_v1";

const EXAM_SCOPES: {
  scope: PracticalExamScope;
  labelAr: string;
  subAr: string;
  termLabel: string;
}[] = [
  { scope: "term1", labelAr: "امتحان عملي الترم الأول", subAr: "Units 17–20 شامل", termLabel: "الترم الأول" },
  { scope: "unit-18", labelAr: "امتحان عملي الوحدة 18", subAr: "SSH • SVI • Port-Sec • DHCP • DAI", termLabel: "Unit 18" },
  { scope: "unit-19", labelAr: "امتحان عملي الوحدة 19", subAr: "Kali Recon • Nmap • CVSS • AAA", termLabel: "Unit 19" },
  { scope: "unit-20", labelAr: "امتحان عملي الوحدة 20", subAr: "NAT/PAT • IPsec • GRE • MikroTik", termLabel: "Unit 20" },
  { scope: "unit-24", labelAr: "امتحان عملي الوحدة 24", subAr: "SDN Controller • Telnetlib • Netmiko", termLabel: "Unit 24" },
  { scope: "term2", labelAr: "امتحان عملي الترم الثاني", subAr: "Azure Cloud + DevNet Automation", termLabel: "الترم الثاني" },
  { scope: "all", labelAr: "امتحان عملي شامل للمنهج", subAr: "Units 17–24 (الترمين معاً)", termLabel: "شامل" },
];

function CopyCodeBlock({
  code,
  title,
  tone = "default",
}: {
  code: string;
  title?: string;
  tone?: "default" | "verify" | "output";
}) {
  const [copied, setCopied] = useState(false);

  function copy() {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1400);
  }

  const boxClass =
    tone === "verify"
      ? "border-[var(--success)]/35 bg-[var(--success-soft)]/25"
      : tone === "output"
        ? "border-slate-500/30 bg-slate-950/90 text-slate-100"
        : "border-[var(--border-soft)] bg-[var(--bg-page)]";

  return (
    <div dir="ltr" className={`overflow-hidden rounded-xl border text-left ${boxClass}`}>
      <div
        className={`flex items-center justify-between border-b px-3 py-1.5 ${
          tone === "output"
            ? "border-slate-800 bg-slate-900/90 text-slate-300"
            : "border-[var(--border-soft)] bg-[var(--bg-subtle)]/70"
        }`}
      >
        <span
          className={`font-mono text-[10px] font-bold uppercase tracking-wide ${
            tone === "output" ? "text-emerald-400" : "text-[var(--text-muted)]"
          }`}
        >
          {title ||
            (tone === "verify"
              ? "Verification Commands"
              : tone === "output"
                ? "Expected Terminal Output"
                : "CLI / Code")}
        </span>
        {tone !== "output" && (
          <button
            type="button"
            onClick={copy}
            className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--accent)]"
          >
            {copied ? (
              <>
                <Check className="h-3 w-3 text-[var(--success)]" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3 w-3" />
                <span>Copy</span>
              </>
            )}
          </button>
        )}
      </div>
      <pre
        className={`overflow-x-auto p-3 font-mono text-xs leading-relaxed ${
          tone === "output" ? "text-emerald-200/95" : "text-[var(--text-primary)]"
        }`}
      >
        {code}
      </pre>
    </div>
  );
}

export function PracticalStudio({
  subjectId,
  subjectNameAr,
}: {
  subjectId: string;
  subjectNameAr: string;
}) {
  const searchParams = useSearchParams();
  const { openTutor } = useAppShell();

  const paramTab = searchParams.get("tab");
  const paramUnit = Number(searchParams.get("unit")) || 0;
  const paramLab = searchParams.get("lab");
  const paramScope = searchParams.get("scope") as PracticalExamScope | null;

  const [activeTab, setActiveTab] = useState<"labs" | "exams" | "commands">(
    paramTab === "exams" || paramTab === "commands" ? paramTab : "labs"
  );

  // Labs tab state
  const [labFilter, setLabFilter] = useState<"all" | "term1" | "term2" | number>(
    paramUnit && [18, 19, 20, 24].includes(paramUnit) ? paramUnit : "all"
  );

  const filteredLabs = useMemo(() => {
    if (labFilter === "all") return NETWORKS_PRACTICAL_LABS;
    if (labFilter === "term1") return NETWORKS_PRACTICAL_LABS.filter((l) => l.term === 1);
    if (labFilter === "term2") return NETWORKS_PRACTICAL_LABS.filter((l) => l.term === 2);
    return NETWORKS_PRACTICAL_LABS.filter((l) => l.unitNumber === labFilter);
  }, [labFilter]);

  const [selectedLabId, setSelectedLabId] = useState<string>(() => {
    if (paramLab && NETWORKS_PRACTICAL_LABS.some((l) => l.id === paramLab)) {
      return paramLab;
    }
    return filteredLabs[0]?.id || NETWORKS_PRACTICAL_LABS[0].id;
  });

  useEffect(() => {
    if (!filteredLabs.some((l) => l.id === selectedLabId) && filteredLabs[0]) {
      setSelectedLabId(filteredLabs[0].id);
    }
  }, [filteredLabs, selectedLabId]);

  const activeLab =
    filteredLabs.find((l) => l.id === selectedLabId) || NETWORKS_PRACTICAL_LABS[0];

  // All textbook commands for the ENTIRE unit of the currently selected lab
  const activeLabUnitCommands = useMemo(
    () => getCommandsForUnit(subjectId, activeLab.unitNumber),
    [subjectId, activeLab.unitNumber]
  );

  // Persisted interactive step completion checklist per lab
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(LAB_PROGRESS_KEY);
      if (saved) setCompletedSteps(JSON.parse(saved));
    } catch {
      // ignore storage errors
    }
  }, []);

  function toggleLabStep(labId: string, stepIdx: number) {
    const key = `${labId}::${stepIdx}`;
    setCompletedSteps((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      try {
        window.localStorage.setItem(LAB_PROGRESS_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }

  function resetLabSteps(labId: string, total: number) {
    setCompletedSteps((prev) => {
      const next = { ...prev };
      for (let i = 0; i < total; i++) delete next[`${labId}::${i}`];
      try {
        window.localStorage.setItem(LAB_PROGRESS_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }

  const activeLabDoneSteps = activeLab.steps.filter(
    (_, idx) => completedSteps[`${activeLab.id}::${idx}`]
  ).length;
  const activeLabProgressPct =
    activeLab.steps.length > 0
      ? Math.round((activeLabDoneSteps / activeLab.steps.length) * 100)
      : 0;

  // Exams tab state
  const [examScope, setExamScope] = useState<PracticalExamScope>(
    paramScope && EXAM_SCOPES.some((e) => e.scope === paramScope)
      ? paramScope
      : paramUnit && [18, 19, 20, 24].includes(paramUnit)
        ? (`unit-${paramUnit}` as PracticalExamScope)
        : "term1"
  );
  const [variantIdx, setVariantIdx] = useState<number>(0);
  const activeExam = useMemo(
    () => generatePracticalExam(examScope, variantIdx),
    [examScope, variantIdx]
  );

  const [taskInputs, setTaskInputs] = useState<Record<string, string>>({});
  const [taskGrades, setTaskGrades] = useState<Record<string, TaskGradeResult>>({});
  const [revealedTasks, setRevealedTasks] = useState<Record<string, boolean>>({});
  const [hintTasks, setHintTasks] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setTaskInputs({});
    setTaskGrades({});
    setRevealedTasks({});
    setHintTasks({});
  }, [activeExam.id]);

  // Commands reference tab state (Tab 3)
  const [cmdUnitFilter, setCmdUnitFilter] = useState<number>(
    paramUnit && [18, 19, 20, 24].includes(paramUnit) ? paramUnit : 0
  );
  const tab3Commands = useMemo(() => {
    if (!cmdUnitFilter) return NETWORKS_LESSON_COMMANDS;
    return NETWORKS_LESSON_COMMANDS.filter((c) => c.unitNumber === cmdUnitFilter);
  }, [cmdUnitFilter]);

  const earnedExamPoints = activeExam.tasks.reduce(
    (sum, t) => sum + (taskGrades[t.id]?.earnedPoints || 0),
    0
  );

  if (subjectId !== "networks-cybersecurity") {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <div className="calm-card p-8 text-center">
          <FlaskConical className="mx-auto mb-3 h-10 w-10 text-[var(--accent)] opacity-70" />
          <h1 className="text-lg font-bold text-[var(--text-primary)]">
            قسم العملي واللابات — {subjectNameAr}
          </h1>
          <p className="mx-auto mt-2 max-w-md text-sm text-[var(--text-secondary)]">
            لابات العملي والامتحانات العملية متاحة حالياً بالكامل لتخصص الشبكات والأمن السيبراني (Units 17–24).
          </p>
          <Link
            href={`/subjects/${subjectId}`}
            className="btn-primary mt-5 inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
          >
            الرجوع للمادة
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      {/* Top Hero Header */}
      <section className="calm-card p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
              <Link href="/" className="hover:text-[var(--accent)]">المواد</Link>
              <span>/</span>
              <Link href={`/subjects/${subjectId}`} className="hover:text-[var(--accent)]">
                {subjectNameAr}
              </Link>
              <span>/</span>
              <span className="font-semibold text-[var(--text-primary)]">قسم العملي واللابات</span>
            </div>
            <h1 className="mt-2 flex items-center gap-2.5 text-2xl font-extrabold text-[var(--text-primary)]">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--bg-accent-soft)] text-[var(--accent)]">
                <FlaskConical className="h-5 w-5" />
              </span>
              <span>المعمل العملي والامتحانات العملية — {subjectNameAr}</span>
            </h1>
            <p className="mt-1.5 max-w-3xl text-sm text-[var(--text-secondary)]">
              <BidiText text="شرح عملي تفاعلي لكل لابات المنهج بالرسم التوبولوجي وجدول الـ IPs + شرح كل سطر ومخرجات التحقق + شرح كل كوماندات الوحدة بالكامل جوه كل لاب + امتحانات عملي تفاعلية بتصحيح ذكي." />
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                openTutor(
                  subjectId,
                  examScope === "term1"
                    ? "اعمل لي امتحان عملي تاني جديد على الترم الأول غير اللي في المنصة"
                    : `اعمل لي امتحان عملي تاني جديد على ${
                        examScope === "all"
                          ? "المنهج كله"
                          : examScope === "term2"
                            ? "الترم الثاني"
                            : `الوحدة ${examScope.replace("unit-", "")}`
                      } غير اللي في المنصة`
                )
              }
              className="btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold shadow-sm"
            >
              <Bot className="h-4 w-4" />
              <span>خلّي البوت يعمل لي امتحان عملي جديد</span>
            </button>
          </div>
        </div>

        {/* Main 3 Studio Tabs */}
        <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[var(--border-soft)] pt-4">
          <button
            type="button"
            onClick={() => setActiveTab("labs")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition sm:text-sm ${
              activeTab === "labs"
                ? "bg-[var(--accent)] text-[var(--on-accent)] shadow-xs"
                : "bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            <Wrench className="h-4 w-4" />
            <span>الشرح العملي واللابات ({NETWORKS_PRACTICAL_LABS.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("exams")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition sm:text-sm ${
              activeTab === "exams"
                ? "bg-[var(--accent)] text-[var(--on-accent)] shadow-xs"
                : "bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            <ClipboardCheck className="h-4 w-4" />
            <span>الامتحانات العملية التفاعلية ({EXAM_SCOPES.length} + نماذج متجددة)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("commands")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition sm:text-sm ${
              activeTab === "commands"
                ? "bg-[var(--accent)] text-[var(--on-accent)] shadow-xs"
                : "bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            <Terminal className="h-4 w-4" />
            <span>دليل كل الكوماندات ({NETWORKS_LESSON_COMMANDS.length} أمر)</span>
          </button>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* TAB 1: PRACTICAL LABS + UNIT-WIDE COMMANDS EXPLANATION                */}
      {/* ===================================================================== */}
      {activeTab === "labs" && (
        <div className="mt-6 space-y-5">
          {/* Unit / Term Filter Bar */}
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: "all" as const, label: `كل اللابات (${NETWORKS_PRACTICAL_LABS.length})` },
                { id: "term1" as const, label: "الترم الأول (Units 18–20)" },
                { id: "term2" as const, label: "الترم الثاني (Unit 24)" },
                { id: 18 as const, label: "Unit 18 (5 لابات)" },
                { id: 19 as const, label: "Unit 19 (لابان)" },
                { id: 20 as const, label: "Unit 20 (3 لابات)" },
                { id: 24 as const, label: "Unit 24 (لابان)" },
              ] as const
            ).map((f) => (
              <button
                key={String(f.id)}
                type="button"
                onClick={() => setLabFilter(f.id)}
                className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                  labFilter === f.id
                    ? "border-[var(--accent)] bg-[var(--bg-accent-soft)] text-[var(--accent)]"
                    : "border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--accent)]"
                }`}
              >
                <BidiText text={f.label} />
              </button>
            ))}
          </div>

          <div className="grid gap-5 lg:grid-cols-12">
            {/* Lab Picker Sidebar */}
            <aside className="space-y-2.5 lg:col-span-4">
              {filteredLabs.map((lab, idx) => {
                const selected = lab.id === activeLab.id;
                const doneCount = lab.steps.filter(
                  (_, sIdx) => completedSteps[`${lab.id}::${sIdx}`]
                ).length;
                const allDone = lab.steps.length > 0 && doneCount === lab.steps.length;

                return (
                  <button
                    key={lab.id}
                    type="button"
                    onClick={() => setSelectedLabId(lab.id)}
                    className={`w-full rounded-xl border p-4 text-start transition ${
                      selected
                        ? "border-[var(--accent)] bg-[var(--bg-accent-soft)]/70 shadow-xs"
                        : "border-[var(--border-soft)] bg-[var(--bg-surface)] hover:border-[var(--accent)]/60"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span
                        dir="ltr"
                        className="bidi-ltr rounded-md bg-[var(--bg-surface)] px-2 py-0.5 font-bold text-[var(--accent)]"
                      >
                        Lab {idx + 1} • Unit {lab.unitNumber}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {doneCount > 0 && (
                          <span
                            className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                              allDone
                                ? "bg-[var(--success-soft)] text-[var(--success)]"
                                : "bg-[var(--bg-surface)] text-[var(--accent)]"
                            }`}
                          >
                            {allDone ? "مكتمل ✓" : `${doneCount}/${lab.steps.length}`}
                          </span>
                        )}
                        <span className="text-[var(--text-muted)]">{lab.difficulty}</span>
                      </div>
                    </div>
                    <h3 className="mt-2 text-sm font-bold leading-snug text-[var(--text-primary)]">
                      <BidiText text={lab.titleAr} />
                    </h3>
                    <p dir="ltr" className="mt-0.5 text-left text-[11px] text-[var(--text-muted)]">
                      {lab.titleEn}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-2 text-[10px] text-[var(--text-muted)]">
                      <span>{lab.steps.length} خطوات</span>
                      {lab.durationMinutes && <span>• {lab.durationMinutes} د</span>}
                      <span>• {lab.pageRefs.replace(/^Unit \d+\s*•\s*/, "")}</span>
                    </div>
                  </button>
                );
              })}
            </aside>

            {/* Active Lab Detail Workspace */}
            <div className="space-y-5 lg:col-span-8">
              {/* Lab Overview Card */}
              <article className="calm-card p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border-soft)] pb-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="rounded-lg bg-[var(--bg-accent-soft)] px-2.5 py-0.5 font-bold text-[var(--accent)]">
                        <BidiText
                          text={`Unit ${activeLab.unitNumber} • ${
                            activeLab.term === 1 ? "الترم الأول" : "الترم الثاني"
                          }`}
                        />
                      </span>
                      <span className="calm-pill rounded-lg px-2 py-0.5 text-[11px]">
                        <BidiText text={activeLab.pageRefs} />
                      </span>
                      <span className="calm-pill rounded-lg px-2 py-0.5 text-[11px]">
                        المستوى: {activeLab.difficulty}
                      </span>
                      {activeLab.durationMinutes && (
                        <span className="calm-pill inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-[11px]">
                          <Clock className="h-3 w-3 text-[var(--accent)]" />
                          <span>{activeLab.durationMinutes} دقيقة</span>
                        </span>
                      )}
                    </div>
                    <h2 className="mt-2 text-xl font-extrabold text-[var(--text-primary)]">
                      <BidiText text={activeLab.titleAr} />
                    </h2>
                    <p dir="ltr" className="text-left text-xs text-[var(--text-muted)]">
                      {activeLab.titleEn}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        openTutor(
                          subjectId,
                          `اشرحلي اللاب العملي "${activeLab.titleAr}" خطوة بخطوة وليه بنستخدم كل أمر فيه؟`
                        )
                      }
                      className="btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold"
                    >
                      <Bot className="h-4 w-4 text-[var(--accent)]" />
                      <span>اشرحلي اللاب مع البوت</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setExamScope(`unit-${activeLab.unitNumber}` as PracticalExamScope);
                        setActiveTab("exams");
                      }}
                      className="btn-primary inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold"
                    >
                      <ClipboardCheck className="h-4 w-4" />
                      <span>
                        <BidiText text={`امتحن عملي Unit ${activeLab.unitNumber}`} />
                      </span>
                    </button>
                  </div>
                </div>

                {/* Quick Jump Strip Inside the Active Lab */}
                <div className="mt-4 flex flex-wrap items-center gap-1.5">
                  <a
                    href="#lab-topology"
                    className="calm-pill inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  >
                    <Network className="h-3.5 w-3.5 text-[var(--accent)]" />
                    <span>
                      <BidiText text="التوبولوجي وجدول الـ IPs" />
                    </span>
                  </a>
                  <a
                    href="#lab-steps"
                    className="calm-pill inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  >
                    <ListChecks className="h-3.5 w-3.5 text-[var(--accent)]" />
                    <span>
                      خطوات التنفيذ ({activeLabDoneSteps}/{activeLab.steps.length})
                    </span>
                  </a>
                  {activeLab.troubleshootingAr.length > 0 && (
                    <a
                      href="#lab-troubleshooting"
                      className="calm-pill inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold hover:border-[var(--warn)] hover:text-[var(--warn)]"
                    >
                      <AlertTriangle className="h-3.5 w-3.5 text-[var(--warn)]" />
                      <span>الأعطال ({activeLab.troubleshootingAr.length})</span>
                    </a>
                  )}
                  {activeLabUnitCommands.length > 0 && (
                    <a
                      href="#unit-commands-guide"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--accent)]/40 bg-[var(--bg-accent-soft)] px-3 py-1.5 text-xs font-bold text-[var(--accent)] transition hover:bg-[var(--accent)] hover:text-[var(--on-accent)]"
                    >
                      <Terminal className="h-3.5 w-3.5" />
                      <span>
                        <BidiText
                          text={`شرح كل كوماندات Unit ${activeLab.unitNumber} (${activeLabUnitCommands.length} أمر)`}
                        />
                      </span>
                    </a>
                  )}
                </div>

                <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)]">
                  <BidiText text={activeLab.summaryAr} />
                </p>

                {/* Tools Used + Linked Lessons */}
                <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
                  {activeLab.toolsUsed &&
                    activeLab.toolsUsed.map((tool, i) => (
                      <span
                        key={i}
                        dir="ltr"
                        className="bidi-ltr rounded-lg border border-[var(--border-soft)] bg-[var(--bg-subtle)] px-2.5 py-1 font-mono text-[11px] font-semibold text-[var(--text-secondary)]"
                      >
                        {tool}
                      </span>
                    ))}
                  {activeLab.lessonIds.map((lid) => {
                    const lMeta = PRACTICAL_LESSON_META[lid];
                    return (
                      <Link
                        key={lid}
                        href={`/subjects/${subjectId}/units/unit-${activeLab.unitNumber}/lessons/${lid}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-[var(--accent)]/30 bg-[var(--bg-accent-soft)]/50 px-2.5 py-1 text-[11px] font-semibold text-[var(--accent)] hover:bg-[var(--bg-accent-soft)]"
                      >
                        <BookOpen className="h-3 w-3" />
                        <span>
                          {lMeta ? `الدرس ${lMeta.lessonNumber}` : lid} ←
                        </span>
                      </Link>
                    );
                  })}
                </div>

                {/* Prerequisites Callout */}
                {activeLab.prerequisitesAr && activeLab.prerequisitesAr.length > 0 && (
                  <div className="mt-4 rounded-xl border border-[var(--border-soft)] bg-[var(--bg-page)] p-3.5 text-xs">
                    <p className="font-bold text-[var(--text-primary)]">
                      قبل ما تبدأ تنفيذ اللاب:
                    </p>
                    <ul className="mt-1.5 space-y-1 text-[var(--text-secondary)]">
                      {activeLab.prerequisitesAr.map((pre, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
                          <span>
                            <BidiText text={pre} />
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Skills Covered */}
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {activeLab.skillsAr.map((sk, i) => (
                    <span
                      key={i}
                      className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-page)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)]"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[var(--success)]" />
                      <span>
                        <BidiText text={sk} />
                      </span>
                    </span>
                  ))}
                </div>

                {/* Live Interactive Step Progress Bar */}
                <div className="mt-4 flex items-center gap-3 border-t border-[var(--border-soft)] pt-3.5">
                  <span className="text-xs font-semibold text-[var(--text-secondary)]">
                    تقدمك في اللاب:
                  </span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                    <div
                      className="h-full rounded-full bg-[var(--success)] transition-all duration-300"
                      style={{ width: `${activeLabProgressPct}%` }}
                    />
                  </div>
                  <bdi dir="ltr" className="bidi-ltr text-xs font-bold text-[var(--accent)]">
                    {activeLabDoneSteps}/{activeLab.steps.length} ({activeLabProgressPct}%)
                  </bdi>
                  {activeLabDoneSteps > 0 && (
                    <button
                      type="button"
                      onClick={() => resetLabSteps(activeLab.id, activeLab.steps.length)}
                      className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
                      title="إعادة ضبط تقدم اللاب"
                    >
                      <RotateCcw className="h-3 w-3" />
                      <span>إعادة</span>
                    </button>
                  )}
                </div>
              </article>

              {/* Visual SVG Topology Diagram + Addressing Table */}
              <div id="lab-topology">
                <TopologyDiagram
                  topology={activeLab.topology}
                  addressingTable={activeLab.addressingTable}
                  defaultShowTable
                />
              </div>

              {/* Step-by-Step Interactive Practical Execution */}
              <section id="lab-steps" className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-base font-bold text-[var(--text-primary)]">
                    خطوات التنفيذ العملي والشرح سطر بسطر:
                  </h3>
                  <span className="text-xs text-[var(--text-muted)]">
                    علّم كل خطوة تخلصها في Packet Tracer أو GNS3 ✓
                  </span>
                </div>

                {activeLab.steps.map((st, idx) => {
                  const isDone = Boolean(completedSteps[`${activeLab.id}::${idx}`]);
                  return (
                    <div
                      key={idx}
                      className={`calm-card space-y-3 p-5 transition ${
                        isDone ? "border-[var(--success)]/45 bg-[var(--success-soft)]/10" : ""
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h4 className="text-sm font-bold text-[var(--text-primary)] sm:text-base">
                          <BidiText text={st.titleAr} />
                        </h4>
                        <div className="flex items-center gap-2">
                          <span
                            dir="ltr"
                            className="bidi-ltr rounded-lg bg-[var(--bg-accent-soft)] px-2.5 py-0.5 font-mono text-xs font-bold text-[var(--accent)]"
                          >
                            {st.device}
                          </span>
                          <button
                            type="button"
                            onClick={() => toggleLabStep(activeLab.id, idx)}
                            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                              isDone
                                ? "border-[var(--success)] bg-[var(--success-soft)] text-[var(--success)]"
                                : "border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--accent)]"
                            }`}
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>{isDone ? "تم التنفيذ ✓" : "علّم كمُنفَّذ"}</span>
                          </button>
                        </div>
                      </div>

                      <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                        <BidiText text={st.explanationAr} />
                      </p>

                      <CopyCodeBlock
                        code={st.commands}
                        title={`${st.device} — ${st.language.toUpperCase()}`}
                      />

                      {/* Line-by-Line Command Breakdown inside the Step */}
                      {st.lineNotes && st.lineNotes.length > 0 && (
                        <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-subtle)]/40 p-3.5">
                          <span className="mb-2 block text-[11px] font-bold text-[var(--accent)]">
                            شرح أوامر الخطوة دي سطر بسطر:
                          </span>
                          <div className="space-y-1.5">
                            {st.lineNotes.map((ln, lIdx) => (
                              <div
                                key={lIdx}
                                className="flex flex-wrap items-baseline gap-1.5 text-xs leading-relaxed"
                              >
                                <code
                                  dir="ltr"
                                  className="bidi-ltr rounded bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono text-[11px] font-bold text-[var(--accent)] border border-[var(--border-soft)]"
                                >
                                  {ln.cmd}
                                </code>
                                <span className="text-[var(--text-muted)]">←</span>
                                <span className="text-[var(--text-secondary)]">
                                  <BidiText text={ln.explainAr} />
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {st.verifyCommands && (
                        <CopyCodeBlock
                          code={st.verifyCommands}
                          title="Verification & Show Commands"
                          tone="verify"
                        />
                      )}

                      {st.expectedOutput && (
                        <CopyCodeBlock
                          code={st.expectedOutput}
                          title="Expected Output (تأكد إن ناتج جهازك يظهر كده)"
                          tone="output"
                        />
                      )}

                      {st.warningAr && (
                        <div className="flex items-start gap-2 rounded-xl border border-[var(--warn)]/30 bg-[var(--warn-soft)]/70 p-3 text-xs font-medium text-[var(--warn)]">
                          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                          <span>
                            <BidiText text={st.warningAr} />
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </section>

              {/* Troubleshooting Box */}
              {activeLab.troubleshootingAr.length > 0 && (
                <section id="lab-troubleshooting" className="calm-card p-5">
                  <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-[var(--text-primary)]">
                    <AlertTriangle className="h-4 w-4 text-[var(--warn)]" />
                    <span>أشهر أعطال اللاب في الامتحان وإزاي تحلّها بسرعة:</span>
                  </h3>
                  <div className="space-y-3">
                    {activeLab.troubleshootingAr.map((tr, idx) => {
                      const fixHasArabic = hasArabicText(tr.fixCommand);
                      return (
                        <div
                          key={idx}
                          className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-page)] p-3.5 text-xs leading-relaxed"
                        >
                          <p className="font-bold text-[var(--danger)]">
                            المشكلة: <BidiText text={tr.problemAr} />
                          </p>
                          <p className="mt-1 text-[var(--text-secondary)]">
                            <strong>السبب:</strong> <BidiText text={tr.causeAr} />
                          </p>
                          <p className="mt-1 font-semibold text-[var(--success)]">
                            الحل:{" "}
                            {fixHasArabic ? (
                              <BidiText text={tr.fixCommand} />
                            ) : (
                              <code
                                dir="ltr"
                                className="bidi-ltr inline rounded bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono text-[11px]"
                              >
                                {tr.fixCommand}
                              </code>
                            )}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* COMPLETE UNIT COMMANDS EXPLANATION RIGHT INSIDE THE PRACTICAL LABS! */}
              {activeLabUnitCommands.length > 0 && (
                <CommandGuidePanel
                  id="unit-commands-guide"
                  subjectId={subjectId}
                  commands={activeLabUnitCommands}
                  titleAr={`شرح كل كوماندات Unit ${activeLab.unitNumber} بالكامل (${activeLabUnitCommands.length} أمر من الكتاب)`}
                  subtitleAr={`كل أوامر الوحدة ${activeLab.unitNumber} متجمّعة ومشروحة درس بدرس بتفكيك كل كلمة ومثال الكتاب والناتج المتوقع — مع إمكانية التصفية لأوامر اللاب الحالي أو اختبار حفظك للوحدة كلها!`}
                  groupByLesson
                  highlightLessonIds={activeLab.lessonIds}
                  showLessonLinks
                />
              )}
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 2: INTERACTIVE PRACTICAL EXAMS (UNIT / TERM / GENERATED VARIANTS) */}
      {/* ===================================================================== */}
      {activeTab === "exams" && (
        <div className="mt-6 space-y-5">
          {/* Exam Scope Picker Cards */}
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {EXAM_SCOPES.map((item) => {
              const selected = examScope === item.scope;
              return (
                <button
                  key={item.scope}
                  type="button"
                  onClick={() => {
                    setExamScope(item.scope);
                    setVariantIdx(0);
                  }}
                  className={`rounded-xl border p-3.5 text-start transition ${
                    selected
                      ? "border-[var(--accent)] bg-[var(--bg-accent-soft)] shadow-xs"
                      : "border-[var(--border-soft)] bg-[var(--bg-surface)] hover:border-[var(--accent)]/60"
                  }`}
                >
                  <span className="inline-block rounded-md bg-[var(--bg-surface)] px-2 py-0.5 text-[10px] font-bold text-[var(--accent)]">
                    <BidiText text={item.termLabel} />
                  </span>
                  <p className="mt-1.5 text-xs font-bold text-[var(--text-primary)] sm:text-sm">
                    <BidiText text={item.labelAr} />
                  </p>
                  <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                    <BidiText text={item.subAr} />
                  </p>
                </button>
              );
            })}
          </div>

          {/* Active Exam Header Banner */}
          <section className="calm-card p-5 sm:p-6">
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded-lg bg-[var(--accent)] px-2.5 py-0.5 font-bold text-[var(--on-accent)]">
                    {activeExam.totalPoints} درجة
                  </span>
                  <span className="calm-pill rounded-lg px-2.5 py-0.5 font-semibold">
                    {activeExam.durationMinutes} دقيقة
                  </span>
                  {activeExam.isGenerated && (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-[var(--success-soft)] px-2.5 py-0.5 font-bold text-[var(--success)]">
                      <Sparkles className="h-3.5 w-3.5" />
                      <BidiText text="نسخة متولدة جديدة بـ IPs مختلفة!" />
                    </span>
                  )}
                </div>
                <h2 className="mt-2 text-xl font-extrabold text-[var(--text-primary)]">
                  <BidiText text={activeExam.titleAr} />
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                  <BidiText text={activeExam.scenarioAr} />
                </p>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-2">
                <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-page)] px-4 py-2 text-center">
                  <span className="block text-[10px] font-medium text-[var(--text-muted)]">
                    درجتك الحالية
                  </span>
                  <bdi dir="ltr" className="bidi-ltr text-lg font-extrabold text-[var(--accent)]">
                    {earnedExamPoints} / {activeExam.totalPoints}
                  </bdi>
                </div>

                <button
                  type="button"
                  onClick={() => setVariantIdx((v) => v + 1)}
                  className="btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold"
                  title="ولّد امتحان عملي جديد بنفس نطاق المنهج لكن بـ IPs وسيناريو مختلف تماماً"
                >
                  <RefreshCw className="h-4 w-4" />
                  <span>
                    <BidiText text="ولّد نموذج تاني بـ IPs جديدة" />
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    openTutor(
                      subjectId,
                      `اعمل لي امتحان عملي تاني جديد على ${
                        examScope === "term1"
                          ? "الترم الأول"
                          : examScope === "term2"
                            ? "الترم الثاني"
                            : examScope === "all"
                              ? "المنهج كله"
                              : `الوحدة ${examScope.replace("unit-", "")}`
                      } غير اللي في المنصة`
                    )
                  }
                  className="btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2.5 text-xs font-semibold"
                >
                  <Bot className="h-4 w-4 text-[var(--accent)]" />
                  <span>اطلب امتحان من البوت</span>
                </button>
              </div>
            </div>
          </section>

          {/* Exam SVG Topology + Full Addressing Table */}
          <TopologyDiagram
            topology={activeExam.topology}
            addressingTable={activeExam.addressingTable}
            defaultShowTable
          />

          {/* Graded Practical Exam Tasks */}
          <section className="space-y-4">
            {activeExam.tasks.map((task) => {
              const userText = taskInputs[task.id] || "";
              const grade = taskGrades[task.id];
              const isRevealed = Boolean(revealedTasks[task.id]);
              const isHintShown = Boolean(hintTasks[task.id]);

              return (
                <div key={task.id} className="calm-card overflow-hidden">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-soft)] bg-[var(--bg-subtle)]/50 px-5 py-3.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--accent)] text-xs font-extrabold text-[var(--on-accent)]">
                        {task.number}
                      </span>
                      <h3 className="text-sm font-bold text-[var(--text-primary)] sm:text-base">
                        <BidiText text={task.titleAr} />
                      </h3>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 text-xs">
                      <span
                        dir="ltr"
                        className="bidi-ltr rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] px-2.5 py-0.5 font-mono font-bold text-[var(--accent)]"
                      >
                        {task.device}
                      </span>
                      <span className="rounded-lg bg-[var(--bg-accent-soft)] px-2.5 py-0.5 font-bold text-[var(--accent)]">
                        {grade ? (
                          <bdi dir="ltr" className="bidi-ltr">
                            {grade.earnedPoints} / {task.points}
                          </bdi>
                        ) : (
                          `${task.points} درجة`
                        )}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-4 p-5">
                    <div className="text-sm leading-relaxed text-[var(--text-primary)]">
                      <BidiBlock text={task.promptAr} baseDir="rtl" />
                    </div>

                    {/* CLI Submission Box */}
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
                        <BidiText text="اكتب أوامر الحل هنا (بيقبل اختصارات سيسكو القياسية زي conf t و int و wr):" />
                      </label>
                      <textarea
                        dir="ltr"
                        rows={6}
                        value={userText}
                        onChange={(e) =>
                          setTaskInputs((prev) => ({
                            ...prev,
                            [task.id]: e.target.value,
                          }))
                        }
                        placeholder={`! Type ${task.device} commands here (one per line)...\n`}
                        className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-page)] p-3.5 text-left font-mono text-xs leading-relaxed text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
                      />
                    </div>

                    {/* Task Action Buttons */}
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          const res = gradePracticalTaskSubmission(
                            userText,
                            task.requiredChecks,
                            task.points
                          );
                          setTaskGrades((prev) => ({ ...prev, [task.id]: res }));
                        }}
                        className="btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        <span>صحّح التاسك</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setHintTasks((prev) => ({
                            ...prev,
                            [task.id]: !prev[task.id],
                          }))
                        }
                        className="btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium"
                      >
                        <HelpCircle className="h-3.5 w-3.5 text-[var(--warn)]" />
                        <span>{isHintShown ? "إخفاء التلميح" : "تلميح"}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setRevealedTasks((prev) => ({
                            ...prev,
                            [task.id]: !prev[task.id],
                          }))
                        }
                        className="btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium"
                      >
                        <Eye className="h-3.5 w-3.5 text-[var(--accent)]" />
                        <span>{isRevealed ? "إخفاء الحل والشرح" : "إظهار الحل النموذجي والشرح"}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          openTutor(
                            subjectId,
                            `اشرحلي إزاي أحل التاسك ده خطوة بخطوة: ${task.titleAr} — ${task.promptAr}`
                          )
                        }
                        className="btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium"
                      >
                        <Bot className="h-3.5 w-3.5 text-[var(--accent)]" />
                        <span>مش فاهم؟ اسأل البوت</span>
                      </button>
                    </div>

                    {isHintShown && (
                      <div className="rounded-xl border border-[var(--warn)]/30 bg-[var(--warn-soft)]/70 p-3 text-xs font-medium text-[var(--warn)]">
                        تلميح: <BidiText text={task.hintAr} />
                      </div>
                    )}

                    {grade && (
                      <div
                        className={`rounded-xl border p-4 text-xs ${
                          grade.passed
                            ? "border-[var(--success)]/40 bg-[var(--success-soft)]/50"
                            : "border-[var(--danger)]/35 bg-[var(--danger-soft)]/40"
                        }`}
                      >
                        <p className="mb-2 text-sm font-bold text-[var(--text-primary)]">
                          {grade.passed ? "ممتاز — " : "محتاج تكمّل بعض الأوامر — "}
                          درجتك في التاسك ده:{" "}
                          <bdi dir="ltr" className="bidi-ltr text-[var(--accent)]">
                            {grade.earnedPoints} / {grade.totalPoints}
                          </bdi>
                        </p>
                        <ul className="space-y-1.5">
                          {grade.checks.map((ch, i) => (
                            <li key={i} className="flex items-center gap-2 font-medium">
                              {ch.ok ? (
                                <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--success)]" />
                              ) : (
                                <XCircle className="h-4 w-4 shrink-0 text-[var(--danger)]" />
                              )}
                              <span
                                className={
                                  ch.ok
                                    ? "text-[var(--success)]"
                                    : "text-[var(--text-primary)]"
                                }
                              >
                                <BidiText text={ch.labelAr} />
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {isRevealed && (
                      <div className="space-y-2.5 rounded-xl border border-[var(--accent)]/30 bg-[var(--bg-accent-soft)]/30 p-4">
                        <CopyCodeBlock
                          code={task.solutionCode}
                          title={`Model Solution — ${task.device}`}
                        />
                        <p className="text-xs leading-relaxed text-[var(--text-primary)]">
                          <strong>الشرح:</strong> <BidiText text={task.explanationAr} />
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </section>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 3: FULL CURRICULUM RICH COMMANDS REFERENCE & DRILL                */}
      {/* ===================================================================== */}
      {activeTab === "commands" && (
        <div className="mt-6 space-y-4">
          {/* Unit Switcher Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { u: 0, label: `كل الوحدات (${NETWORKS_LESSON_COMMANDS.length} أمر)` },
              { u: 18, label: `Unit 18 (${getCommandsForUnit(subjectId, 18).length} أمر)` },
              { u: 19, label: `Unit 19 (${getCommandsForUnit(subjectId, 19).length} أمر)` },
              { u: 20, label: `Unit 20 (${getCommandsForUnit(subjectId, 20).length} أمر)` },
              { u: 24, label: `Unit 24 (${getCommandsForUnit(subjectId, 24).length} أمر)` },
            ].map((item) => (
              <button
                key={item.u}
                type="button"
                onClick={() => setCmdUnitFilter(item.u)}
                className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                  cmdUnitFilter === item.u
                    ? "border-[var(--accent)] bg-[var(--bg-accent-soft)] text-[var(--accent)]"
                    : "border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--accent)]"
                }`}
              >
                <BidiText text={item.label} />
              </button>
            ))}
          </div>

          <CommandGuidePanel
            subjectId={subjectId}
            commands={tab3Commands}
            titleAr={
              cmdUnitFilter
                ? `شرح كل كوماندات Unit ${cmdUnitFilter} بالكامل (${tab3Commands.length} أمر)`
                : `دليل وشرح كل كوماندات منهج الشبكات (${tab3Commands.length} أمر من الكتاب)`
            }
            subtitleAr="مقسّمة بالوحدة والدرس — كل أمر فيه الشرح الواضح، تفكيك أجزائه، الـ Prompt، مثال الكتاب، الناتج المتوقع، واختبار حفظ تفاعلي!"
            groupByLesson
            showLessonLinks
          />
        </div>
      )}
    </div>
  );
}
