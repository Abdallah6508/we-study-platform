"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  BookOpen,
  Bot,
  CheckCircle2,
  Clock,
  HelpCircle,
  LayoutGrid,
  Play,
  RotateCcw,
  Save,
  ShieldAlert,
  SlidersHorizontal,
  Sparkles,
  Trophy,
  XCircle,
} from "lucide-react";
import type { QuestionItem, QuestionType, UnitData } from "@/types/curriculum";
import { useStudyProgress } from "@/lib/progress";
import { useAppShell } from "@/components/AppShell";
import { BidiText } from "@/components/BidiText";
import { detectParagraphDir, wrapBidiUnicode } from "@/lib/bidi";
import {
  gradeCompleteAnswer,
  gradeShortAnswer,
  type ShortAnswerGradeResult,
} from "@/lib/shortAnswerGrader";

function parseMcqLetters(raw: string): string[] {
  const matches = (raw || "").toUpperCase().match(/[A-G]/g) || [];
  return Array.from(new Set(matches)).sort();
}

function formatMcqCorrectDisplay(q: QuestionItem): string {
  if (!q.options || q.options.length === 0) return q.correctAnswer;
  const letters = parseMcqLetters(q.correctAnswer);
  if (letters.length === 0) return q.correctAnswer;
  return letters
    .map((l) => {
      const text = q.options?.[l.charCodeAt(0) - 65] || "";
      return `${l}) ${text}`;
    })
    .join("  •  ");
}

const TYPE_LABELS: Record<QuestionType | "all", string> = {
  all: "كل الأنواع",
  mcq: "اختيار من متعدد (MCQ)",
  tf: "صح وغلط (True/False)",
  complete: "أكمل (Complete)",
  match: "توصيل (Match)",
  short: "مقالي (Short Answer)",
};

function isArabicDominant(str: string): boolean {
  const ar = (str.match(/[\u0600-\u06FF]/g) || []).length;
  const en = (str.match(/[a-zA-Z]/g) || []).length;
  return ar > en;
}

function BilingualExplanationBox({
  explanationEn,
  explanationAr,
  compact = false,
}: {
  explanationEn?: string;
  explanationAr: string;
  compact?: boolean;
}) {
  const hasEn = Boolean(explanationEn && explanationEn.trim());

  if (compact) {
    return (
      <div className="mt-2 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-accent-soft)]/50 px-3 py-2.5 text-xs leading-6 text-[var(--text-secondary)]">
        <p className="mb-1.5 font-bold text-[var(--text-primary)]">
          {hasEn
            ? "ليه الإجابة كده؟ (الشرح من الكتاب — EN وعربي):"
            : "ليه الإجابة كده؟ (الشرح من الكتاب):"}
        </p>
        {hasEn ? (
          <div className="space-y-2">
            <div dir="ltr" className="flex items-start gap-2 text-left">
              <span className="mt-0.5 shrink-0 rounded bg-[var(--accent)]/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-[var(--accent)]">
                EN
              </span>
              <p className="flex-1 text-[var(--text-primary)]">
                <BidiText text={explanationEn!.trim()} dir="ltr" />
              </p>
            </div>
            <div
              dir="rtl"
              className="flex items-start gap-2 border-t border-[var(--border-soft)]/70 pt-2 text-right"
            >
              <span className="mt-0.5 shrink-0 rounded border border-[var(--border-soft)] bg-[var(--bg-surface)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--text-secondary)]">
                عربي
              </span>
              <p className="flex-1 text-[var(--text-secondary)]">
                <BidiText text={explanationAr} dir="rtl" />
              </p>
            </div>
          </div>
        ) : (
          <BidiText text={explanationAr} />
        )}
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-[var(--accent)]/25 bg-[var(--bg-accent-soft)]/60 p-3.5 text-sm leading-7 text-[var(--text-primary)]">
      <div className="flex items-start gap-2">
        <Sparkles className="mt-1.5 h-4 w-4 shrink-0 text-[var(--accent)]" />
        <div className="min-w-0 flex-1">
          <p className="mb-1.5 text-xs font-bold text-[var(--accent)]">
            {hasEn
              ? "ليه الإجابة كده؟ (الشرح من الكتاب — EN وعربي):"
              : "ليه الإجابة كده؟ (الشرح من الكتاب):"}
          </p>
          {hasEn ? (
            <div className="space-y-2.5">
              <div dir="ltr" className="flex items-start gap-2 text-left">
                <span className="mt-1 shrink-0 rounded bg-[var(--accent)]/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-[var(--accent)]">
                  EN
                </span>
                <p className="flex-1 text-[13.5px] leading-6 text-[var(--text-primary)]">
                  <BidiText text={explanationEn!.trim()} dir="ltr" />
                </p>
              </div>
              <div
                dir="rtl"
                className="flex items-start gap-2 border-t border-[var(--accent)]/15 pt-2.5 text-right"
              >
                <span className="mt-1 shrink-0 rounded border border-[var(--border-soft)] bg-[var(--bg-surface)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--text-secondary)]">
                  عربي
                </span>
                <p className="flex-1 text-[13.5px] leading-7 text-[var(--text-primary)]">
                  <BidiText text={explanationAr} dir="rtl" />
                </p>
              </div>
            </div>
          ) : (
            <p className="text-[13.5px] leading-7 text-[var(--text-primary)]">
              <BidiText text={explanationAr} />
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

interface SavedQuizSession {
  version: 1;
  savedAt: string;
  scope: string;
  selectedLesson: string;
  tpkFilter: string;
  typeFilter: QuestionType | "all";
  mode: "practice" | "exam";
  questionLimit: number;
  activeQuestionIds: string[];
  currentIndex: number;
  secondsLeft: number;
  answers: Record<string, string>;
  matchSelections: Record<string, Record<string, string>>;
  checked: Record<string, boolean>;
  results: Record<string, boolean>;
  shortGrades: Record<string, ShortAnswerGradeResult>;
}

const QUIZ_SESSION_PREFIX = "we_study_quiz_session_v1";
const QUIZ_LAST_ACTIVE_PREFIX = "we_study_quiz_last_v1";

function buildSessionKey(
  subjectId: string,
  scope: string,
  selectedLesson: string,
  tpkFilter: string,
  typeFilter: QuestionType | "all",
  mode: "practice" | "exam",
  questionLimit: number
): string {
  return `${QUIZ_SESSION_PREFIX}:${subjectId}:${scope}:${selectedLesson}:${tpkFilter}:${typeFilter}:${mode}:${questionLimit}`;
}

function readSavedQuizSession(key: string): SavedQuizSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SavedQuizSession | null;
    if (
      !parsed ||
      parsed.version !== 1 ||
      !Array.isArray(parsed.activeQuestionIds) ||
      parsed.activeQuestionIds.length === 0
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function writeSavedQuizSession(key: string, session: SavedQuizSession): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(session));
  } catch {
    // ignore storage quota errors
  }
}

function removeSavedQuizSession(key: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(key);
  } catch {
    // ignore
  }
}

function readLastActiveSessionKey(subjectId: string): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(`${QUIZ_LAST_ACTIVE_PREFIX}:${subjectId}`);
  } catch {
    return null;
  }
}

function writeLastActiveSessionKey(subjectId: string, key: string | null): void {
  if (typeof window === "undefined") return;
  try {
    const k = `${QUIZ_LAST_ACTIVE_PREFIX}:${subjectId}`;
    if (key) window.localStorage.setItem(k, key);
    else window.localStorage.removeItem(k);
  } catch {
    // ignore
  }
}

function deterministicShuffle<T>(arr: T[], seedStr: string): T[] {
  const copy = [...arr];
  let seed = 0;
  for (let i = 0; i < seedStr.length; i++) {
    seed = (seed * 31 + seedStr.charCodeAt(i)) % 2147483647;
  }
  for (let i = copy.length - 1; i > 0; i--) {
    seed = (seed * 48271) % 2147483647;
    const j = seed % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function QuizEngine({
  subjectId,
  subjectNameAr,
  units,
}: {
  subjectId: string;
  subjectNameAr: string;
  units: UnitData[];
}) {
  const searchParams = useSearchParams();
  const urlScope = searchParams.get("scope");
  const urlUnit = searchParams.get("unit");
  const urlLesson = searchParams.get("lesson");
  const urlMode = searchParams.get("mode");
  const urlLimit = searchParams.get("limit");
  const urlTpk = searchParams.get("tpk");
  const urlAutoStart = searchParams.get("autostart") === "1";

  const {
    progress,
    hydrated,
    recordAnswer,
    removeMistake,
    clearMistakes,
    incrementQuizAttempts,
  } = useStudyProgress();
  const { openTutor } = useAppShell();

  // Setup state
  const [scope, setScope] = useState<string>(
    urlScope === "mistakes"
      ? "mistakes"
      : urlUnit
      ? `unit:${urlUnit}`
      : "all"
  );
  const [selectedLesson, setSelectedLesson] = useState<string>(urlLesson || "all");
  const [tpkFilter, setTpkFilter] = useState<string>(urlTpk || "all");
  const [typeFilter, setTypeFilter] = useState<QuestionType | "all">("all");
  const [mode, setMode] = useState<"practice" | "exam">(
    urlMode === "exam" ? "exam" : "practice"
  );
  const [examMinutes, setExamMinutes] = useState<number>(20);
  const [questionLimit, setQuestionLimit] = useState<number>(
    urlLimit !== null && !Number.isNaN(Number(urlLimit)) ? Number(urlLimit) : 25
  );
  const autoStartedRef = useRef(false);

  // Active quiz state
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);
  const [activeQuestions, setActiveQuestions] = useState<QuestionItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(0);

  // Per-question user answers & check states
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [matchSelections, setMatchSelections] = useState<
    Record<string, Record<string, string>>
  >({});
  const [activeLeftMatch, setActiveLeftMatch] = useState<string | null>(null);
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [results, setResults] = useState<Record<string, boolean>>({});
  const [shortGrades, setShortGrades] = useState<
    Record<string, ShortAnswerGradeResult>
  >({});
  const [showHint, setShowHint] = useState<Record<string, boolean>>({});
  const [showQuestionMap, setShowQuestionMap] = useState(false);
  const [resumedBanner, setResumedBanner] = useState(false);
  const [savedForSetup, setSavedForSetup] = useState<SavedQuizSession | null>(null);

  const allQuestions = useMemo(
    () => units.flatMap((u) => u.questions || []),
    [units]
  );

  const allQuestionsById = useMemo(() => {
    const map = new Map<string, QuestionItem>();
    for (const q of allQuestions) map.set(q.id, q);
    return map;
  }, [allQuestions]);

  const currentSessionKey = useMemo(
    () =>
      buildSessionKey(
        subjectId,
        scope,
        selectedLesson,
        tpkFilter,
        typeFilter,
        mode,
        questionLimit
      ),
    [subjectId, scope, selectedLesson, tpkFilter, typeFilter, mode, questionLimit]
  );

  function restoreSavedSession(saved: SavedQuizSession): boolean {
    const restoredQs = saved.activeQuestionIds
      .map((id) => allQuestionsById.get(id))
      .filter((q): q is QuestionItem => Boolean(q));
    if (restoredQs.length === 0) return false;

    const clampedIdx = Math.min(
      Math.max(0, saved.currentIndex || 0),
      restoredQs.length - 1
    );
    setScope(saved.scope);
    setSelectedLesson(saved.selectedLesson);
    setTpkFilter(saved.tpkFilter);
    setTypeFilter(saved.typeFilter);
    setMode(saved.mode);
    setQuestionLimit(saved.questionLimit);
    setActiveQuestions(restoredQs);
    setCurrentIndex(clampedIdx);
    setAnswers(saved.answers || {});
    setMatchSelections(saved.matchSelections || {});
    setActiveLeftMatch(null);
    setChecked(saved.checked || {});
    setResults(saved.results || {});
    setShortGrades(saved.shortGrades || {});
    setShowHint({});
    setFinished(false);
    setSecondsLeft(
      saved.secondsLeft > 0 ? saved.secondsLeft : examMinutes * 60
    );
    setStarted(true);
    setResumedBanner(
      clampedIdx > 0 ||
        Object.keys(saved.answers || {}).length > 0 ||
        Object.keys(saved.checked || {}).length > 0
    );
    return true;
  }

  const mistakeIds = useMemo(() => {
    if (!hydrated) return new Set<string>();
    return new Set(
      Object.values(progress.mistakes)
        .filter((m) => m.subjectId === subjectId)
        .map((m) => m.questionId)
    );
  }, [progress.mistakes, subjectId, hydrated]);

  const selectedUnitObj = useMemo(() => {
    if (!scope.startsWith("unit:")) return null;
    const unum = Number(scope.split(":")[1]);
    return units.find((u) => u.unitNumber === unum) || null;
  }, [scope, units]);

  const scopePool = useMemo(() => {
    let pool = allQuestions;
    if (scope === "mistakes") {
      pool = pool.filter((q) => mistakeIds.has(q.id));
    } else if (scope === "term1") {
      const t1 = new Set(units.filter((u) => u.term === 1).map((u) => u.unitNumber));
      pool = pool.filter((q) => t1.has(q.unit));
    } else if (scope === "term2") {
      const t2 = new Set(units.filter((u) => u.term === 2).map((u) => u.unitNumber));
      pool = pool.filter((q) => t2.has(q.unit));
    } else if (scope.startsWith("unit:")) {
      const unum = Number(scope.split(":")[1]);
      pool = pool.filter((q) => q.unit === unum);
      if (selectedLesson !== "all") {
        pool = pool.filter((q) => q.lessonId === selectedLesson);
      }
    }
    return pool;
  }, [allQuestions, scope, selectedLesson, mistakeIds, units]);

  const availableTpks = useMemo(() => {
    const set = new Set<string>();
    for (const q of scopePool) {
      if (q.tpkCode) set.add(q.tpkCode);
    }
    return Array.from(set).sort();
  }, [scopePool]);

  const filteredPool = useMemo(() => {
    let pool = scopePool;
    if (tpkFilter !== "all") {
      pool = pool.filter((q) => q.tpkCode === tpkFilter);
    }
    if (typeFilter !== "all") {
      pool = pool.filter((q) => q.type === typeFilter);
    }
    return pool;
  }, [scopePool, tpkFilter, typeFilter]);

  // Auto-restore saved session on refresh, or auto-start from a unit's "حل البنك الآن" button
  useEffect(() => {
    if (autoStartedRef.current || started) return;

    // 1. If URL explicitly targets a quiz (?unit=...&autostart=1), restore its saved session if present
    const directSaved = readSavedQuizSession(currentSessionKey);
    if (urlAutoStart) {
      if (directSaved && restoreSavedSession(directSaved)) {
        autoStartedRef.current = true;
        return;
      }
      if (filteredPool.length > 0) {
        autoStartedRef.current = true;
        startQuiz(true);
      }
      return;
    }

    // 2. If user refreshed an in-progress quiz without URL params, resume their last active session automatically
    const hasExplicitUrlFilter = Boolean(urlScope || urlUnit || urlLesson || urlTpk);
    if (!hasExplicitUrlFilter) {
      const lastKey = readLastActiveSessionKey(subjectId);
      if (lastKey) {
        const lastSaved = readSavedQuizSession(lastKey);
        if (lastSaved && restoreSavedSession(lastSaved)) {
          autoStartedRef.current = true;
          return;
        }
      }
    }

    autoStartedRef.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [urlAutoStart, filteredPool.length, currentSessionKey]);

  // Keep setup screen informed if there is a saved session for the currently selected filters
  useEffect(() => {
    if (started) return;
    setSavedForSetup(readSavedQuizSession(currentSessionKey));
  }, [started, currentSessionKey]);

  // Auto-save active quiz progress immediately on every answer, check, or question jump
  useEffect(() => {
    if (!started || finished || activeQuestions.length === 0) return;
    const payload: SavedQuizSession = {
      version: 1,
      savedAt: new Date().toISOString(),
      scope,
      selectedLesson,
      tpkFilter,
      typeFilter,
      mode,
      questionLimit,
      activeQuestionIds: activeQuestions.map((q) => q.id),
      currentIndex,
      secondsLeft,
      answers,
      matchSelections,
      checked,
      results,
      shortGrades,
    };
    writeSavedQuizSession(currentSessionKey, payload);
    writeLastActiveSessionKey(subjectId, currentSessionKey);
  }, [
    started,
    finished,
    activeQuestions,
    currentIndex,
    secondsLeft,
    answers,
    matchSelections,
    checked,
    results,
    shortGrades,
    scope,
    selectedLesson,
    tpkFilter,
    typeFilter,
    mode,
    questionLimit,
    currentSessionKey,
    subjectId,
  ]);

  // Timer for Exam Mode
  useEffect(() => {
    if (!started || finished || mode !== "exam") return;
    if (secondsLeft <= 0) {
      finishExam();
      return;
    }
    const t = setInterval(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [started, finished, mode, secondsLeft]);

  function startQuiz(fresh = true) {
    if (filteredPool.length === 0) return;
    if (fresh) {
      removeSavedQuizSession(currentSessionKey);
    }
    const list =
      questionLimit > 0 && questionLimit < filteredPool.length
        ? filteredPool.slice(0, questionLimit)
        : filteredPool;
    setActiveQuestions(list);
    setCurrentIndex(0);
    setAnswers({});
    setMatchSelections({});
    setActiveLeftMatch(null);
    setChecked({});
    setResults({});
    setShortGrades({});
    setShowHint({});
    setShowQuestionMap(false);
    setResumedBanner(false);
    setFinished(false);
    setSecondsLeft(examMinutes * 60);
    setStarted(true);
    incrementQuizAttempts();
  }

  function restartActiveQuizFromStart() {
    const answeredCount =
      Object.keys(checked).length +
      Object.values(answers).filter((v) => Boolean(v && v.trim())).length;
    if (
      answeredCount > 0 &&
      typeof window !== "undefined" &&
      !window.confirm(
        "هل متأكد إنك عايز تبدأ الاختبار ده من السؤال 1 وتمسح إجاباتك الحالية فيه؟"
      )
    ) {
      return;
    }
    removeSavedQuizSession(currentSessionKey);
    setCurrentIndex(0);
    setAnswers({});
    setMatchSelections({});
    setActiveLeftMatch(null);
    setChecked({});
    setResults({});
    setShortGrades({});
    setShowHint({});
    setResumedBanner(false);
    setSecondsLeft(examMinutes * 60);
  }

  function evaluateQuestion(q: QuestionItem): boolean {
    if (q.type === "mcq") {
      const expected = parseMcqLetters(q.correctAnswer);
      const selected = parseMcqLetters(answers[q.id] || "");
      return (
        expected.length > 0 &&
        expected.length === selected.length &&
        expected.every((l, i) => selected[i] === l)
      );
    }
    if (q.type === "tf") {
      return (answers[q.id] || "").toLowerCase() === q.correctAnswer.toLowerCase();
    }
    if (q.type === "complete") {
      return gradeCompleteAnswer(
        answers[q.id] || "",
        q.correctAnswer,
        q.acceptedAnswers || []
      );
    }
    if (q.type === "match" && q.matchPairs) {
      const sel = matchSelections[q.id] || {};
      return q.matchPairs.every((p) => sel[p.left] === p.right);
    }
    if (q.type === "short") {
      return gradeShortAnswer(
        answers[q.id] || "",
        q.correctAnswer,
        q.promptEn,
        q.acceptedAnswers || [],
        q.explanationEn || ""
      ).isCorrect;
    }
    return false;
  }

  function checkCurrentPractice(q: QuestionItem) {
    if (q.type === "short") {
      const grade = gradeShortAnswer(
        answers[q.id] || "",
        q.correctAnswer,
        q.promptEn,
        q.acceptedAnswers || [],
        q.explanationEn || ""
      );
      setShortGrades((prev) => ({ ...prev, [q.id]: grade }));
      setChecked((prev) => ({ ...prev, [q.id]: true }));
      setResults((prev) => ({ ...prev, [q.id]: grade.isCorrect }));
      recordAnswer(subjectId, q.unit, q.lessonId, q.id, grade.isCorrect);
      return;
    }
    const isCorrect = evaluateQuestion(q);
    setChecked((prev) => ({ ...prev, [q.id]: true }));
    setResults((prev) => ({ ...prev, [q.id]: isCorrect }));
    recordAnswer(subjectId, q.unit, q.lessonId, q.id, isCorrect);
  }

  function finishExam() {
    const nextChecked: Record<string, boolean> = { ...checked };
    const nextResults: Record<string, boolean> = { ...results };
    const nextShortGrades: Record<string, ShortAnswerGradeResult> = {
      ...shortGrades,
    };
    for (const q of activeQuestions) {
      if (!nextChecked[q.id]) {
        nextChecked[q.id] = true;
        if (q.type === "short") {
          const grade = gradeShortAnswer(
            answers[q.id] || "",
            q.correctAnswer,
            q.promptEn,
            q.acceptedAnswers || [],
            q.explanationEn || ""
          );
          nextShortGrades[q.id] = grade;
          nextResults[q.id] = grade.isCorrect;
          recordAnswer(subjectId, q.unit, q.lessonId, q.id, grade.isCorrect);
        } else {
          const ok = evaluateQuestion(q);
          nextResults[q.id] = ok;
          recordAnswer(subjectId, q.unit, q.lessonId, q.id, ok);
        }
      }
    }
    setChecked(nextChecked);
    setResults(nextResults);
    setShortGrades(nextShortGrades);
    removeSavedQuizSession(currentSessionKey);
    writeLastActiveSessionKey(subjectId, null);
    setFinished(true);
  }

  const currentQ = activeQuestions[currentIndex];

  const shuffledRightMatch = useMemo(() => {
    if (!currentQ || currentQ.type !== "match" || !currentQ.matchPairs) return [];
    return deterministicShuffle(
      currentQ.matchPairs.map((p) => p.right),
      currentQ.id
    );
  }, [currentQ]);

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  // ==================== SETUP SCREEN ====================
  if (!started) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <Link
              href={`/subjects/${subjectId}`}
              className="text-xs text-[var(--text-muted)] hover:text-[var(--accent)]"
            >
              ← الرجوع لـ {subjectNameAr}
            </Link>
            <h1 className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
              مركز الاختبارات وبنوك الأسئلة
            </h1>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              <BidiText text="كل أسئلة بنوك مدارس WE بجميع أنواعها (MCQ، صح وغلط، أكمل، توصيل، مقالي) مع شرح الإجابة من الكتاب." />
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {mistakeIds.size > 0 && (
              <button
                type="button"
                onClick={() => {
                  clearMistakes(subjectId);
                  if (scope === "mistakes") setScope("all");
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--danger)]/35 bg-[var(--danger-soft)] px-3 py-2 text-xs font-semibold text-[var(--danger)] transition hover:opacity-85"
                title="تصفير كل الأسئلة المحفوظة في بنك الأخطاء لهذه المادة"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>تصفير بنك الأخطاء ({mistakeIds.size})</span>
              </button>
            )}
            <div className="calm-pill rounded-xl px-3.5 py-2 text-xs font-medium">
              إجمالي الأسئلة المتاحة: {allQuestions.length} سؤال
            </div>
          </div>
        </div>

        <div className="calm-card space-y-6 p-6">
          {/* Scope selection */}
          <div>
            <label className="mb-2 block text-xs font-bold text-[var(--text-primary)]">
              1. اختار نطاق الأسئلة
            </label>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {[
                { id: "all", label: "المادة كاملة" },
                { id: "term1", label: "الترم الأول" },
                { id: "term2", label: "الترم الثاني" },
                {
                  id: "mistakes",
                  label: `بنك الأخطاء (${mistakeIds.size})`,
                },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setScope(opt.id);
                    setSelectedLesson("all");
                  }}
                  className={`rounded-xl border px-3 py-2.5 text-xs font-semibold transition ${
                    scope === opt.id
                      ? "border-[var(--accent)] bg-[var(--bg-accent-soft)] text-[var(--accent)]"
                      : "border-[var(--border-soft)] bg-[var(--bg-page)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <select
                value={scope.startsWith("unit:") ? scope : ""}
                onChange={(e) => {
                  if (e.target.value) {
                    setScope(e.target.value);
                    setSelectedLesson("all");
                    setTpkFilter("all");
                  }
                }}
                className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-page)] px-3.5 py-2.5 text-xs text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
              >
                <option value="">أو اختار وحدة محددة...</option>
                {units.map((u) => (
                  <option key={u.id} value={`unit:${u.unitNumber}`}>
                    {wrapBidiUnicode(`Unit ${u.unitNumber}: ${u.titleAr} (${u.questions.length} سؤال)`)}
                  </option>
                ))}
              </select>

              {selectedUnitObj && (
                <select
                  value={selectedLesson}
                  onChange={(e) => setSelectedLesson(e.target.value)}
                  className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-page)] px-3.5 py-2.5 text-xs text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
                >
                  <option value="all">
                    {wrapBidiUnicode(`كل دروس Unit ${selectedUnitObj.unitNumber}`)}
                  </option>
                  {selectedUnitObj.lessons.map((l) => (
                    <option key={l.id} value={l.id}>
                      {wrapBidiUnicode(`الدرس ${l.lessonNumber}: ${l.titleAr}`)}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>

          {/* Optional TPK filter (shown when selected unit has TPK knowledge codes) */}
          {availableTpks.length > 1 && (
            <div>
              <label className="mb-2 block text-xs font-bold text-[var(--text-primary)]">
                <BidiText text="فلتر حسب كود المعرفة (TPK)" />
              </label>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setTpkFilter("all")}
                  className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
                    tpkFilter === "all"
                      ? "border-[var(--accent)] bg-[var(--bg-accent-soft)] text-[var(--accent)]"
                      : "border-[var(--border-soft)] bg-[var(--bg-page)] text-[var(--text-secondary)]"
                  }`}
                >
                  <BidiText text={`كل الـ TPKs (${scopePool.length})`} />
                </button>
                {availableTpks.map((tpk) => {
                  const cnt = scopePool.filter((q) => q.tpkCode === tpk).length;
                  return (
                    <button
                      key={tpk}
                      type="button"
                      onClick={() => setTpkFilter(tpk)}
                      dir="ltr"
                      className={`bidi-ltr rounded-xl border px-3 py-1.5 font-mono text-xs font-medium transition ${
                        tpkFilter === tpk
                          ? "border-[var(--accent)] bg-[var(--bg-accent-soft)] text-[var(--accent)]"
                          : "border-[var(--border-soft)] bg-[var(--bg-page)] text-[var(--text-secondary)]"
                      }`}
                    >
                      {tpk} ({cnt})
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Question type filter */}
          <div>
            <label className="mb-2 block text-xs font-bold text-[var(--text-primary)]">
              2. نوع الأسئلة
            </label>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(TYPE_LABELS) as (QuestionType | "all")[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTypeFilter(t)}
                  className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
                    typeFilter === t
                      ? "border-[var(--accent)] bg-[var(--bg-accent-soft)] text-[var(--accent)]"
                      : "border-[var(--border-soft)] bg-[var(--bg-page)] text-[var(--text-secondary)]"
                  }`}
                >
                  <BidiText text={TYPE_LABELS[t]} />
                </button>
              ))}
            </div>
          </div>

          {/* Mode & Count */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-xs font-bold text-[var(--text-primary)]">
                3. نظام الحل
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setMode("practice")}
                  className={`rounded-xl border p-3 text-start transition ${
                    mode === "practice"
                      ? "border-[var(--accent)] bg-[var(--bg-accent-soft)]"
                      : "border-[var(--border-soft)] bg-[var(--bg-page)]"
                  }`}
                >
                  <p className="text-xs font-bold text-[var(--text-primary)]">
                    وضع التدريب
                  </p>
                  <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                    تصحيح فوري + شرح من الكتاب
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => setMode("exam")}
                  className={`rounded-xl border p-3 text-start transition ${
                    mode === "exam"
                      ? "border-[var(--accent)] bg-[var(--bg-accent-soft)]"
                      : "border-[var(--border-soft)] bg-[var(--bg-page)]"
                  }`}
                >
                  <p className="text-xs font-bold text-[var(--text-primary)]">
                    امتحان بوقت
                  </p>
                  <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                    مؤقت + نتيجة نهائية وتقرير
                  </p>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-2 block text-xs font-bold text-[var(--text-primary)]">
                  عدد الأسئلة
                </label>
                <select
                  value={questionLimit}
                  onChange={(e) => setQuestionLimit(Number(e.target.value))}
                  className="w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-page)] px-3 py-2.5 text-xs text-[var(--text-primary)]"
                >
                  <option value={10}>10 أسئلة</option>
                  <option value={25}>25 سؤال</option>
                  <option value={50}>50 سؤال</option>
                  <option value={0}>كل الأسئلة ({filteredPool.length})</option>
                </select>
              </div>

              {mode === "exam" && (
                <div>
                  <label className="mb-2 block text-xs font-bold text-[var(--text-primary)]">
                    مدة الامتحان
                  </label>
                  <select
                    value={examMinutes}
                    onChange={(e) => setExamMinutes(Number(e.target.value))}
                    className="w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-page)] px-3 py-2.5 text-xs text-[var(--text-primary)]"
                  >
                    <option value={10}>10 دقائق</option>
                    <option value={20}>20 دقيقة</option>
                    <option value={30}>30 دقيقة</option>
                    <option value={45}>45 دقيقة</option>
                  </select>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-soft)] pt-5">
            <p className="text-sm text-[var(--text-secondary)]">
              عدد الأسئلة المطابقة لاختيارك:{" "}
              <strong className="text-[var(--accent)]">{filteredPool.length}</strong> سؤال
            </p>
            <div className="flex flex-wrap items-center gap-2.5">
              {savedForSetup && (
                <button
                  type="button"
                  onClick={() => restoreSavedSession(savedForSetup)}
                  className="btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold"
                >
                  <Play className="h-4 w-4" />
                  <span>
                    استكمال المحفوظ (سؤال {(savedForSetup.currentIndex || 0) + 1} من{" "}
                    {savedForSetup.activeQuestionIds.length})
                  </span>
                </button>
              )}
              <button
                type="button"
                onClick={() => startQuiz(true)}
                disabled={filteredPool.length === 0}
                className={`${
                  savedForSetup ? "btn-secondary" : "btn-primary"
                } inline-flex items-center gap-2 rounded-xl px-6 py-2.5 text-sm font-semibold disabled:opacity-45`}
              >
                {savedForSetup ? (
                  <RotateCcw className="h-4 w-4" />
                ) : (
                  <Play className="h-4 w-4" />
                )}
                <span>{savedForSetup ? "ابدأ من جديد (سؤال 1)" : "ابدأ الاختبار الآن"}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ==================== RESULTS SUMMARY SCREEN ====================
  if (finished) {
    const total = activeQuestions.length;
    const correctCount = activeQuestions.filter((q) => results[q.id]).length;
    const pct = total > 0 ? Math.round((correctCount / total) * 100) : 0;

    return (
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <div className="calm-card p-6 text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--bg-accent-soft)] text-[var(--accent)]">
            <Trophy className="h-7 w-7" />
          </div>
          <h2 className="text-2xl font-bold text-[var(--text-primary)]">
            نتيجتك:{" "}
            <bdi dir="ltr" className="bidi-ltr">
              {correctCount} / {total}
            </bdi>{" "}
            (
            <bdi dir="ltr" className="bidi-ltr">
              {pct}%
            </bdi>
            )
          </h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            {pct >= 85
              ? "ممتاز جداً! مستواك ثابت في الجزئية دي."
              : pct >= 60
              ? "كويس جداً! راجع الأسئلة اللي غلطت فيها من بنك الأخطاء وهتبقى 100%."
              : "محتاج تراجع الدرس من الشرح والكتاب وجرّب الاختبار تاني — كل أخطاءك اتحفظت في بنك الأخطاء."}
          </p>

          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => setStarted(false)}
              className="btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold"
            >
              <RotateCcw className="h-4 w-4" />
              <span>اختبار جديد</span>
            </button>
            <Link
              href={`/subjects/${subjectId}`}
              className="btn-secondary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-medium"
            >
              <span>الرجوع للوحدات</span>
            </Link>
          </div>
        </div>

        {/* Review All Questions */}
        <div className="mt-6 space-y-3">
          <h3 className="text-base font-bold text-[var(--text-primary)]">
            مراجعة الإجابات بالتفصيل:
          </h3>
          {activeQuestions.map((q, idx) => {
            const ok = results[q.id];
            const rRtl = isArabicDominant(q.promptEn);
            return (
              <div key={q.id} className="calm-card p-5">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[var(--text-muted)]">
                    <BidiText
                      text={`سؤال ${idx + 1} • Unit ${q.unit} • ${TYPE_LABELS[q.type]}`}
                    />
                  </span>
                  {ok ? (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-[var(--success-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--success)]">
                      <CheckCircle2 className="h-3.5 w-3.5" /> صح
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-[var(--danger-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--danger)]">
                      <XCircle className="h-3.5 w-3.5" /> محتاج مراجعة
                    </span>
                  )}
                </div>
                <p
                  dir={rRtl ? "rtl" : "ltr"}
                  className={`${rRtl ? "text-right" : "text-left"} text-sm font-semibold text-[var(--text-primary)]`}
                >
                  <BidiText text={q.promptEn} dir={rRtl ? "rtl" : "ltr"} />
                </p>
                {q.type === "short" && (
                  <div className="mt-2 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-page)] px-3 py-2 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-[var(--text-secondary)]">
                        إجابتك:
                      </span>
                      {shortGrades[q.id] && (
                        <span
                          className={`rounded-md px-2 py-0.5 font-mono text-[11px] font-bold ${
                            ok
                              ? "bg-[var(--success-soft)] text-[var(--success)]"
                              : "bg-[var(--danger-soft)] text-[var(--danger)]"
                          }`}
                        >
                          نسبة التطابق:{" "}
                          <bdi dir="ltr" className="bidi-ltr">
                            {shortGrades[q.id].score}%
                          </bdi>
                        </span>
                      )}
                    </div>
                    <p
                      dir={rRtl ? "rtl" : "ltr"}
                      className={`mt-1 ${rRtl ? "text-right" : "text-left"} text-[var(--text-primary)]`}
                    >
                      {(answers[q.id] || "").trim() ? (
                        <BidiText
                          text={(answers[q.id] || "").trim()}
                          dir={rRtl ? "rtl" : "ltr"}
                        />
                      ) : (
                        "لم تُكتب إجابة"
                      )}
                    </p>
                    {shortGrades[q.id] && (
                      <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                        <BidiText text={shortGrades[q.id].feedbackAr} />
                      </p>
                    )}
                  </div>
                )}
                {(() => {
                  const ansDisplay =
                    q.type === "mcq" && q.options
                      ? formatMcqCorrectDisplay(q)
                      : q.correctAnswer;
                  const ansDir =
                    q.type === "short" && !rRtl
                      ? "ltr"
                      : detectParagraphDir(ansDisplay, rRtl ? "rtl" : "ltr");
                  return (
                    <p className="mt-2 text-xs text-[var(--success)]">
                      <strong>
                        {q.type === "short" && !rRtl
                          ? "الإجابة الصحيحة المختصرة (English Only):"
                          : "الإجابة الصحيحة:"}
                      </strong>{" "}
                      <bdi
                        dir={ansDir}
                        className={`${ansDir === "rtl" ? "bidi-rtl" : "bidi-ltr"} font-semibold`}
                      >
                        <BidiText text={ansDisplay} dir={ansDir} />
                      </bdi>
                    </p>
                  );
                })()}
                <BilingualExplanationBox
                  explanationEn={q.explanationEn}
                  explanationAr={q.explanationAr}
                  compact
                />
                <div className="mt-2 flex flex-wrap items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      openTutor(
                        subjectId,
                        `اشرحلي ببساطة من الكتاب ليه إجابة السؤال ده (Unit ${q.unit}) كده:\nالسؤال: ${q.promptEn}\nالإجابة الصحيحة: ${
                          q.type === "mcq" ? formatMcqCorrectDisplay(q) : q.correctAnswer
                        }`
                      )
                    }
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)] hover:underline"
                  >
                    <Bot className="h-3.5 w-3.5" />
                    <span>مش فاهم ليه؟ اسأل البوت يشرحهالي</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // ==================== ACTIVE QUESTION SCREEN ====================
  const isChecked = Boolean(checked[currentQ.id]);
  const isCorrect = results[currentQ.id];
  const currentMatch = matchSelections[currentQ.id] || {};

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6">
      {/* Top Status Strip */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <button
            type="button"
            onClick={() => setShowQuestionMap((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--accent)]/35 bg-[var(--bg-accent-soft)] px-2.5 py-1 font-bold text-[var(--accent)] transition hover:border-[var(--accent)]"
            title="اضغط لعرض خريطة الأسئلة والانتقال المباشر لأي سؤال"
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            <span>
              سؤال {currentIndex + 1} من {activeQuestions.length}
            </span>
          </button>
          <span dir="ltr" className="bidi-ltr calm-pill rounded-lg px-2.5 py-1">
            Unit {currentQ.unit}
          </span>
          <span className="calm-pill rounded-lg px-2.5 py-1">
            <BidiText text={TYPE_LABELS[currentQ.type]} />
          </span>
          {currentQ.tpkCode && (
            <span dir="ltr" className="bidi-ltr calm-pill rounded-lg px-2 py-1 font-mono text-[11px]">
              {currentQ.tpkCode}
            </span>
          )}
          <span
            className="inline-flex items-center gap-1 rounded-lg bg-[var(--success-soft)] px-2 py-1 text-[11px] font-medium text-[var(--success)]"
            title="إجاباتك ورقم السؤال محفوظين تلقائياً حتى لو عملت Refresh"
          >
            <Save className="h-3 w-3" />
            <span>محفوظ تلقائياً</span>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {mode === "exam" && (
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-soft)] bg-[var(--bg-surface)] px-3 py-1.5 font-mono text-xs font-semibold text-[var(--accent)]">
              <Clock className="h-3.5 w-3.5" />
              {formatTimer(secondsLeft)}
            </span>
          )}
          <button
            type="button"
            onClick={restartActiveQuizFromStart}
            className="btn-secondary inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-medium"
            title="البدء من السؤال 1 من جديد"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">إعادة من 1</span>
          </button>
          <button
            type="button"
            onClick={() => {
              writeLastActiveSessionKey(subjectId, null);
              setStarted(false);
            }}
            className="btn-secondary inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-medium"
            title="رجوع لفلترة الأسئلة أو تغيير وضع الامتحان (تقدمك محفوظ)"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">فلترة / إعدادات</span>
          </button>
          <button
            type="button"
            onClick={finishExam}
            className="btn-secondary rounded-xl px-3 py-1.5 text-xs font-medium"
          >
            إنهاء وعرض النتيجة
          </button>
        </div>
      </div>

      {resumedBanner && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--success)]/30 bg-[var(--success-soft)] px-3.5 py-2 text-xs text-[var(--success)]">
          <span>
            ✓ تم استرجاع مكانك وإجاباتك تلقائياً عند السؤال {currentIndex + 1} من{" "}
            {activeQuestions.length} (تم تصحيح {Object.keys(checked).length} سؤال).
          </span>
          <button
            type="button"
            onClick={() => setResumedBanner(false)}
            className="font-bold underline"
          >
            إخفاء
          </button>
        </div>
      )}

      {/* Collapsible Question Jump Map */}
      {showQuestionMap && (
        <div className="calm-card mb-4 p-4">
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-bold text-[var(--text-primary)]">
              خريطة الأسئلة — اضغط على أي رقم للانتقال المباشر:
            </span>
            <div className="flex flex-wrap items-center gap-3 text-[11px] text-[var(--text-muted)]">
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-sm bg-[var(--success)]" /> صح
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-sm bg-[var(--danger)]" /> غلط
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-sm bg-[var(--accent)]" /> مجاب
              </span>
              <button
                type="button"
                onClick={() => setShowQuestionMap(false)}
                className="font-semibold text-[var(--accent)] underline"
              >
                إغلاق
              </button>
            </div>
          </div>
          <div className="grid max-h-48 grid-cols-8 gap-1.5 overflow-y-auto sm:grid-cols-12 md:grid-cols-15">
            {activeQuestions.map((qItem, idx) => {
              const isCur = idx === currentIndex;
              const qChecked = Boolean(checked[qItem.id]);
              const qOk = results[qItem.id];
              const qHasAns =
                Boolean((answers[qItem.id] || "").trim()) ||
                Object.keys(matchSelections[qItem.id] || {}).length > 0;

              let cls =
                "border-[var(--border-soft)] bg-[var(--bg-page)] text-[var(--text-secondary)] hover:border-[var(--accent)]";
              if (qChecked && qOk) {
                cls =
                  "border-[var(--success)]/50 bg-[var(--success-soft)] text-[var(--success)] font-bold";
              } else if (qChecked && !qOk) {
                cls =
                  "border-[var(--danger)]/50 bg-[var(--danger-soft)] text-[var(--danger)] font-bold";
              } else if (qHasAns) {
                cls =
                  "border-[var(--accent)]/50 bg-[var(--bg-accent-soft)] text-[var(--accent)] font-semibold";
              }

              return (
                <button
                  key={qItem.id}
                  type="button"
                  onClick={() => {
                    setCurrentIndex(idx);
                    setActiveLeftMatch(null);
                  }}
                  className={`rounded-lg border py-1.5 font-mono text-xs transition ${cls} ${
                    isCur ? "ring-2 ring-[var(--accent)] ring-offset-1 ring-offset-[var(--bg-surface)]" : ""
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Progress Bar */}
      <div className="mb-5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
        <div
          className="h-full rounded-full bg-[var(--accent)] transition-all"
          style={{
            width: `${((currentIndex + 1) / activeQuestions.length) * 100}%`,
          }}
        />
      </div>

      {/* Question Card */}
      <div className="calm-card p-6">
        {(() => {
          const qRtl = isArabicDominant(currentQ.promptEn);
          return (
            <>
        <div className="mb-4 flex items-start justify-between gap-3">
          <p
            dir={qRtl ? "rtl" : "ltr"}
            className={`flex-1 ${
              qRtl ? "text-right" : "text-left"
            } text-base font-semibold leading-relaxed text-[var(--text-primary)]`}
          >
            <BidiText text={currentQ.promptEn} dir={qRtl ? "rtl" : "ltr"} />
          </p>
          {currentQ.promptArHint && (
            <button
              type="button"
              onClick={() =>
                setShowHint((prev) => ({ ...prev, [currentQ.id]: !prev[currentQ.id] }))
              }
              className="btn-secondary inline-flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs"
            >
              <HelpCircle className="h-3.5 w-3.5 text-[var(--accent)]" />
              <span>ترجمة/توضيح</span>
            </button>
          )}
        </div>

        {showHint[currentQ.id] && currentQ.promptArHint && (
          <div className="mb-4 rounded-xl bg-[var(--bg-subtle)] px-4 py-2.5 text-xs text-[var(--text-secondary)]">
            <BidiText text={currentQ.promptArHint} />
          </div>
        )}

        {/* TYPE: MCQ (Supports both Single-Choice and Multi-Choice e.g. Choose two) */}
        {currentQ.type === "mcq" && currentQ.options && (() => {
          const correctLetters = parseMcqLetters(currentQ.correctAnswer);
          const isMultiMcq = correctLetters.length > 1;
          const selectedLetters = parseMcqLetters(answers[currentQ.id] || "");

          const toggleLetter = (letter: string) => {
            if (!isMultiMcq) {
              setAnswers((prev) => ({ ...prev, [currentQ.id]: letter }));
              return;
            }
            const next = selectedLetters.includes(letter)
              ? selectedLetters.filter((l) => l !== letter)
              : [...selectedLetters, letter].sort();
            setAnswers((prev) => ({ ...prev, [currentQ.id]: next.join(", ") }));
          };

          return (
            <div className="space-y-2.5" dir={qRtl ? "rtl" : "ltr"}>
              {isMultiMcq && (
                <p
                  dir="rtl"
                  className="text-right text-xs font-semibold text-[var(--accent)]"
                >
                  السؤال ده محتاج اختيار {correctLetters.length} إجابات صحيحة (اضغط على كل اختيار صحيح):
                </p>
              )}
              {currentQ.options.map((opt, idx) => {
                const letter = String.fromCharCode(65 + idx);
                const selected = selectedLetters.includes(letter);
                const isRightOpt = correctLetters.includes(letter);

                let borderClass = "border-[var(--border-soft)] bg-[var(--bg-page)]";
                if (mode === "practice" && isChecked) {
                  if (isRightOpt) {
                    borderClass = "border-[var(--success)] bg-[var(--success-soft)]";
                  } else if (selected && !isRightOpt) {
                    borderClass = "border-[var(--danger)] bg-[var(--danger-soft)]";
                  }
                } else if (selected) {
                  borderClass = "border-[var(--accent)] bg-[var(--bg-accent-soft)]";
                }

                return (
                  <button
                    key={letter}
                    type="button"
                    disabled={mode === "practice" && isChecked}
                    onClick={() => toggleLetter(letter)}
                    className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 ${
                      qRtl ? "text-right" : "text-left"
                    } text-sm transition ${borderClass}`}
                  >
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border text-xs font-bold ${
                        selected
                          ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)]"
                          : "border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
                      }`}
                    >
                      {letter}
                    </span>
                    <span className="text-[var(--text-primary)]">
                      <BidiText text={opt} dir={qRtl ? "rtl" : "ltr"} />
                    </span>
                  </button>
                );
              })}
            </div>
          );
        })()}

        {/* TYPE: TRUE / FALSE */}
        {currentQ.type === "tf" && (
          <div className="grid grid-cols-2 gap-3" dir="ltr">
            {["True", "False"].map((val) => {
              const selected = answers[currentQ.id] === val;
              const isRight = currentQ.correctAnswer.toLowerCase() === val.toLowerCase();
              let cls = "border-[var(--border-soft)] bg-[var(--bg-page)]";
              if (mode === "practice" && isChecked) {
                if (isRight) cls = "border-[var(--success)] bg-[var(--success-soft)]";
                else if (selected) cls = "border-[var(--danger)] bg-[var(--danger-soft)]";
              } else if (selected) {
                cls = "border-[var(--accent)] bg-[var(--bg-accent-soft)]";
              }
              return (
                <button
                  key={val}
                  type="button"
                  disabled={mode === "practice" && isChecked}
                  onClick={() => setAnswers((prev) => ({ ...prev, [currentQ.id]: val }))}
                  className={`rounded-xl border py-3.5 text-center text-sm font-semibold text-[var(--text-primary)] transition ${cls}`}
                >
                  <BidiText
                    text={val === "True" ? "True (صح)" : "False (غلط)"}
                    dir="ltr"
                  />
                </button>
              );
            })}
          </div>
        )}

        {/* TYPE: COMPLETE */}
        {currentQ.type === "complete" && (
          <div>
            <input
              type="text"
              dir={qRtl ? "rtl" : "ltr"}
              disabled={mode === "practice" && isChecked}
              value={answers[currentQ.id] || ""}
              onChange={(e) =>
                setAnswers((prev) => ({ ...prev, [currentQ.id]: e.target.value }))
              }
              placeholder={
                qRtl
                  ? "اكتب الكلمة أو العبارة الناقصة..."
                  : "Type the missing word / phrase in English..."
              }
              className={`w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-page)] px-4 py-3 ${
                qRtl ? "text-right" : "text-left"
              } text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent)]`}
            />
          </div>
        )}

        {/* TYPE: MATCH */}
        {currentQ.type === "match" && currentQ.matchPairs && (
          <div className="space-y-3">
            <p className="text-xs text-[var(--text-muted)]">
              <BidiText
                text={
                  qRtl
                    ? "اضغط على عنصر من العمود الأول (أ) ثم اضغط على ما يناسبه من العمود الثاني (ب):"
                    : "اضغط على عنصر من العمود الأيسر (Column A) وبعدين اضغط على اللي يناسبه من العمود الأيمن (Column B):"
                }
              />
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2" dir={qRtl ? "rtl" : "ltr"}>
              <div className="space-y-2">
                {currentQ.matchPairs.map((pair, idx) => {
                  const chosenRight = currentMatch[pair.left];
                  const isActive = activeLeftMatch === pair.left;
                  const pairOk = isChecked && chosenRight === pair.right;
                  const pairBad = isChecked && chosenRight !== pair.right;
                  return (
                    <button
                      key={pair.left}
                      type="button"
                      disabled={mode === "practice" && isChecked}
                      onClick={() => setActiveLeftMatch(pair.left)}
                      className={`w-full rounded-xl border p-3 ${
                        qRtl ? "text-right" : "text-left"
                      } text-xs transition ${
                        pairOk
                          ? "border-[var(--success)] bg-[var(--success-soft)]"
                          : pairBad
                          ? "border-[var(--danger)] bg-[var(--danger-soft)]"
                          : isActive
                          ? "border-[var(--accent)] bg-[var(--bg-accent-soft)]"
                          : "border-[var(--border-soft)] bg-[var(--bg-page)]"
                      }`}
                    >
                      <span className="font-bold text-[var(--accent)]">{idx + 1}. </span>
                      <span className="font-medium text-[var(--text-primary)]">
                        <BidiText text={pair.left} dir={qRtl ? "rtl" : "ltr"} />
                      </span>
                      {chosenRight && (
                        <span className="mt-1 block text-[11px] text-[var(--text-muted)]">
                          {qRtl ? "← " : "→ "}
                          <BidiText
                            text={`${chosenRight.slice(0, 55)}${chosenRight.length > 55 ? "..." : ""}`}
                            dir={qRtl ? "rtl" : "ltr"}
                          />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="space-y-2">
                {shuffledRightMatch.map((rightText, idx) => {
                  const assignedLeft = Object.keys(currentMatch).find(
                    (l) => currentMatch[l] === rightText
                  );
                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={mode === "practice" && isChecked}
                      onClick={() => {
                        if (!activeLeftMatch) return;
                        setMatchSelections((prev) => ({
                          ...prev,
                          [currentQ.id]: {
                            ...(prev[currentQ.id] || {}),
                            [activeLeftMatch]: rightText,
                          },
                        }));
                        setActiveLeftMatch(null);
                      }}
                      className={`w-full rounded-xl border p-3 ${
                        qRtl ? "text-right" : "text-left"
                      } text-xs transition ${
                        assignedLeft
                          ? "border-[var(--accent)] bg-[var(--bg-subtle)]"
                          : "border-[var(--border-soft)] bg-[var(--bg-page)] hover:border-[var(--accent)]"
                      }`}
                    >
                      <span className="font-bold text-[var(--text-muted)]">
                        {String.fromCharCode(65 + idx)}.{" "}
                      </span>
                      <span className="text-[var(--text-primary)]">
                        <BidiText text={rightText} dir={qRtl ? "rtl" : "ltr"} />
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TYPE: SHORT ANSWER */}
        {currentQ.type === "short" && (
          <div className="space-y-2">
            {!qRtl && (
              <p className="text-xs font-medium text-[var(--text-muted)]">
                <BidiText text="اكتب إجابة مختصرة وصحيحة بالإنجليزي بس (English Only) — التصحيح تلقائي حسب الكتاب." />
              </p>
            )}
            <textarea
              dir={qRtl ? "rtl" : "ltr"}
              rows={3}
              disabled={mode === "practice" && isChecked}
              value={answers[currentQ.id] || ""}
              onChange={(e) =>
                setAnswers((prev) => ({ ...prev, [currentQ.id]: e.target.value }))
              }
              placeholder={
                qRtl
                  ? "اكتب إجابتك بوضوح هنا وسيتم تصحيحها ذكياً مقارنة بالكتاب..."
                  : "Write a concise, accurate answer in English only..."
              }
              className={`w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-page)] p-3.5 ${
                qRtl ? "text-right" : "text-left"
              } text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent)] disabled:opacity-75`}
            />
          </div>
        )}

        {/* Practice Check Button */}
        {mode === "practice" && !isChecked && (
          <div className="mt-5 flex justify-end">
            <button
              type="button"
              onClick={() => checkCurrentPractice(currentQ)}
              className="btn-primary rounded-xl px-5 py-2.5 text-sm font-semibold"
            >
              {currentQ.type === "short" ? "تصحيح الإجابة" : "تأكيد الإجابة"}
            </button>
          </div>
        )}

        {/* Practice Feedback Box */}
        {mode === "practice" && isChecked && (
          <div className="mt-5 space-y-3 rounded-xl border border-[var(--border-soft)] bg-[var(--bg-page)] p-4">
            {currentQ.type === "short" ? (
              (() => {
                const grade = shortGrades[currentQ.id];
                return (
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 text-sm font-bold ${
                          isCorrect ? "text-[var(--success)]" : "text-[var(--danger)]"
                        }`}
                      >
                        {isCorrect ? (
                          <>
                            <CheckCircle2 className="h-4 w-4" /> إجابة صحيحة!
                          </>
                        ) : grade?.tier === "partial" ? (
                          <>
                            <XCircle className="h-4 w-4" /> إجابة ناقصة (اتحفظت في بنك الأخطاء)
                          </>
                        ) : (
                          <>
                            <XCircle className="h-4 w-4" /> إجابة غير صحيحة (اتحفظت في بنك الأخطاء)
                          </>
                        )}
                      </span>

                      <div className="flex items-center gap-2">
                        {grade && (
                          <span
                            className={`rounded-lg px-2.5 py-0.5 font-mono text-xs font-bold ${
                              isCorrect
                                ? "bg-[var(--success-soft)] text-[var(--success)]"
                                : "bg-[var(--danger-soft)] text-[var(--danger)]"
                            }`}
                          >
                            التطابق: {grade.score}%
                          </span>
                        )}
                        {!isCorrect && (
                          <button
                            type="button"
                            onClick={() => {
                              setChecked((prev) => {
                                const next = { ...prev };
                                delete next[currentQ.id];
                                return next;
                              });
                            }}
                            className="inline-flex items-center gap-1 rounded-lg border border-[var(--accent)]/40 bg-[var(--bg-accent-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--accent)] transition hover:border-[var(--accent)]"
                            title="تعديل إجابتك لو عندك غلطة إملائية وإعادة التصحيح"
                          >
                            <RotateCcw className="h-3 w-3" />
                            <span>تعديل والمحاولة تاني</span>
                          </button>
                        )}
                        {scope === "mistakes" && isCorrect && (
                          <button
                            type="button"
                            onClick={() => removeMistake(subjectId, currentQ.id)}
                            className="text-xs text-[var(--success)] underline"
                          >
                            شيل من بنك الأخطاء
                          </button>
                        )}
                      </div>
                    </div>

                    {grade && (
                      <p className="text-xs text-[var(--text-secondary)]">
                        <BidiText text={grade.feedbackAr} />
                      </p>
                    )}

                    {grade &&
                      (grade.matchedKeywords.length > 0 ||
                        grade.missingKeywords.length > 0) && (
                        <div className="flex flex-wrap gap-1.5 pt-0.5 text-[11px]">
                          {grade.matchedKeywords.map((kw, i) => (
                            <span
                              key={`m_${i}`}
                              className="rounded-md bg-[var(--success-soft)] px-2 py-0.5 font-medium text-[var(--success)]"
                            >
                              ✓ <BidiText text={kw} />
                            </span>
                          ))}
                          {!isCorrect &&
                            grade.missingKeywords.map((kw, i) => (
                              <span
                                key={`x_${i}`}
                                className="rounded-md bg-[var(--warn-soft)] px-2 py-0.5 font-medium text-[var(--warn)]"
                              >
                                ناقص: <BidiText text={kw} />
                              </span>
                            ))}
                        </div>
                      )}

                    <div className="rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] p-3">
                      <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                        <p className="text-xs font-bold text-[var(--accent)]">
                          {qRtl
                            ? "الإجابة النموذجية من الكتاب / بنك الأسئلة:"
                            : "الإجابة الصحيحة المختصرة (English Only):"}
                        </p>
                        {!qRtl && (
                          <span className="rounded bg-[var(--success-soft)] px-2 py-0.5 font-mono text-[10px] font-bold text-[var(--success)]">
                            EN • Concise
                          </span>
                        )}
                      </div>
                      <p
                        dir={qRtl ? "rtl" : "ltr"}
                        className={`${
                          qRtl ? "text-right" : "text-left"
                        } text-sm font-medium leading-relaxed text-[var(--text-primary)]`}
                      >
                        <BidiText
                          text={currentQ.correctAnswer}
                          dir={qRtl ? "rtl" : "ltr"}
                        />
                      </p>
                    </div>
                  </div>
                );
              })()
            ) : (
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 text-sm font-bold ${
                    isCorrect ? "text-[var(--success)]" : "text-[var(--danger)]"
                  }`}
                >
                  {isCorrect ? (
                    <>
                      <CheckCircle2 className="h-4 w-4" /> إجابة صحيحة!
                    </>
                  ) : (
                    <>
                      <XCircle className="h-4 w-4" /> إجابة غير صحيحة (اتحفظت في بنك الأخطاء)
                    </>
                  )}
                </span>
                {!isCorrect && currentQ.type === "complete" && (
                  <button
                    type="button"
                    onClick={() => {
                      setChecked((prev) => {
                        const next = { ...prev };
                        delete next[currentQ.id];
                        return next;
                      });
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-[var(--accent)]/40 bg-[var(--bg-accent-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--accent)] transition hover:border-[var(--accent)]"
                    title="تعديل إجابتك وإعادة التصحيح"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>تعديل والمحاولة تاني</span>
                  </button>
                )}
                {scope === "mistakes" && isCorrect && (
                  <button
                    type="button"
                    onClick={() => removeMistake(subjectId, currentQ.id)}
                    className="text-xs text-[var(--success)] underline"
                  >
                    شيل من بنك الأخطاء
                  </button>
                )}
              </div>
            )}

            {currentQ.type !== "short" && (() => {
              const ansDisplay =
                currentQ.type === "mcq" && currentQ.options
                  ? formatMcqCorrectDisplay(currentQ)
                  : currentQ.correctAnswer;
              const ansDir = detectParagraphDir(ansDisplay, qRtl ? "rtl" : "ltr");
              return (
                <div className="text-xs text-[var(--text-primary)]">
                  <strong>الإجابة الصحيحة: </strong>
                  <bdi
                    dir={ansDir}
                    className={`${ansDir === "rtl" ? "bidi-rtl" : "bidi-ltr"} font-semibold text-[var(--success)]`}
                  >
                    <BidiText text={ansDisplay} dir={ansDir} />
                  </bdi>
                </div>
              );
            })()}

            <BilingualExplanationBox
              explanationEn={currentQ.explanationEn}
              explanationAr={currentQ.explanationAr}
            />

            {currentQ.sourceFlag && (
              <div className="flex items-start gap-2 rounded-lg bg-[var(--warn-soft)] px-3 py-2 text-xs text-[var(--warn)]">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  <BidiText text={currentQ.sourceFlag} />
                </span>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={() =>
                  openTutor(
                    subjectId,
                    `اشرحلي ببساطة من الكتاب ليه إجابة السؤال ده (Unit ${currentQ.unit}) كده:\nالسؤال: ${currentQ.promptEn}\nالإجابة الصحيحة: ${
                      currentQ.type === "mcq"
                        ? formatMcqCorrectDisplay(currentQ)
                        : currentQ.correctAnswer
                    }`
                  )
                }
                className="btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold text-[var(--accent)]"
              >
                <Bot className="h-3.5 w-3.5" />
                <span>مش فاهم ليه؟ اسأل البوت يشرحهالي أكتر</span>
              </button>

              <Link
                href={`/subjects/${subjectId}/units/${
                  units.find((u) => u.unitNumber === currentQ.unit)?.id ||
                  `unit-${currentQ.unit}`
                }/lessons/${currentQ.lessonId}${
                  currentQ.pageRef ? `?pdf=1&page=${currentQ.pageRef}` : ""
                }`}
                className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent)] hover:underline"
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>
                  <BidiText
                    text={`افتح الشرح وصفحة الكتاب (Unit ${currentQ.unit}${
                      currentQ.pageRef ? ` • ص ${currentQ.pageRef}` : ""
                    })`}
                  />
                </span>
              </Link>
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="mt-6 flex items-center justify-between border-t border-[var(--border-soft)] pt-4">
          <button
            type="button"
            disabled={currentIndex === 0}
            onClick={() => {
              setCurrentIndex((i) => Math.max(0, i - 1));
              setActiveLeftMatch(null);
            }}
            className="btn-secondary rounded-xl px-4 py-2 text-xs font-medium disabled:opacity-40"
          >
            السؤال السابق
          </button>

          {currentIndex < activeQuestions.length - 1 ? (
            <button
              type="button"
              onClick={() => {
                setCurrentIndex((i) => i + 1);
                setActiveLeftMatch(null);
              }}
              className="btn-primary rounded-xl px-5 py-2 text-xs font-semibold"
            >
              السؤال التالي
            </button>
          ) : (
            <button
              type="button"
              onClick={finishExam}
              className="btn-primary inline-flex items-center gap-1.5 rounded-xl px-5 py-2 text-xs font-semibold"
            >
              <AlertCircle className="h-3.5 w-3.5" />
              <span>إنهاء وعرض التقرير</span>
            </button>
          )}
        </div>
            </>
          );
        })()}
      </div>
    </div>
  );
}
