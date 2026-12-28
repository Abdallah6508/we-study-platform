"use client";

import React from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import { BidiText } from "@/components/BidiText";
import type { LessonSection, QuestionItem, QuestionType } from "@/types/curriculum";

const STOP_WORDS = new Set([
  "the", "and", "for", "that", "this", "with", "from", "are", "was", "were",
  "have", "has", "had", "not", "but", "what", "which", "who", "how", "why",
  "when", "where", "does", "did", "can", "could", "would", "should", "will",
  "about", "into", "your", "their", "them", "they", "its", "one", "two",
  "three", "four", "five", "following", "statement", "statements", "true",
  "false", "correct", "best", "describes", "each", "item", "match", "name",
  "من", "في", "على", "إلى", "عن", "مع", "هذا", "هذه", "التي", "الذي",
  "التى", "الذى", "كان", "كانت", "تكون", "يكون", "بين", "عند", "كل",
  "غير", "ليس", "فقط", "التي", "الآتي", "التالي", "صحيح", "خطأ", "ما",
]);

function tokenize(text: string): Set<string> {
  const matches = text.toLowerCase().match(/[a-z0-9\u0621-\u064a]{3,}/g);
  const out = new Set<string>();
  if (!matches) return out;
  for (const w of matches) {
    if (!STOP_WORDS.has(w)) out.add(w);
  }
  return out;
}

function overlapScore(a: Set<string>, b: Set<string>): number {
  let count = 0;
  a.forEach((tok) => {
    if (b.has(tok)) count++;
  });
  return count;
}

/**
 * Deterministically assigns every question belonging to a lesson to its most
 * relevant section using textbook page ranges + keyword/heading overlap.
 * Guarantees 100% of lesson questions are placed with zero duplicates or drops.
 */
export function assignLessonQuestionsToSections(
  sections: LessonSection[],
  lessonQuestions: QuestionItem[],
  lessonEndPage?: number
): Record<string, QuestionItem[]> {
  const buckets: Record<string, QuestionItem[]> = {};
  for (const s of sections) {
    buckets[s.id] = [];
  }
  if (sections.length === 0 || lessonQuestions.length === 0) return buckets;
  if (sections.length === 1) {
    buckets[sections[0].id] = [...lessonQuestions];
    return buckets;
  }

  const sectionTokens = new Map<string, { heading: Set<string>; body: Set<string> }>();
  for (const s of sections) {
    const headingText = `${s.headingEn || ""} ${s.heading || ""}`;
    const bodyText = [
      s.notebookMarkdownEn || s.explanationEn || s.englishSummary || "",
      s.notebookMarkdownAr || s.explanationAr || "",
    ].join(" ");
    sectionTokens.set(s.id, {
      heading: tokenize(headingText),
      body: tokenize(bodyText),
    });
  }

  const scoreSection = (qToks: Set<string>, secId: string) => {
    const st = sectionTokens.get(secId);
    if (!st) return 0;
    return overlapScore(qToks, st.heading) * 3 + overlapScore(qToks, st.body);
  };

  for (const q of lessonQuestions) {
    const qText = [
      q.promptEn || "",
      q.correctAnswer || "",
      ...(q.options || []),
      ...(q.matchPairs || []).map((p) => `${p.left} ${p.right}`),
    ].join(" ");
    const qToks = tokenize(qText);

    const qp = q.pageRef;
    let pageCandidates: LessonSection[] = [];

    if (qp && (!lessonEndPage || qp <= lessonEndPage)) {
      for (let i = 0; i < sections.length; i++) {
        const sp = sections[i].pageRef || 0;
        const nextP =
          i + 1 < sections.length ? sections[i + 1].pageRef || 999999 : 999999;
        if (i === 0 && qp < sp) {
          pageCandidates.push(sections[i]);
        } else if (sp <= qp && qp < nextP) {
          pageCandidates.push(sections[i]);
        } else if (sp === qp && sp === nextP) {
          pageCandidates.push(sections[i]);
        }
      }
      if (pageCandidates.length > 0) {
        const cPage = pageCandidates[0].pageRef;
        const samePage = sections.filter((s) => s.pageRef === cPage);
        if (samePage.length > pageCandidates.length) {
          pageCandidates = samePage;
        }
      }
    }

    // Score across all sections to catch end-of-lesson summary/review questions
    let globalBest = sections[0];
    let globalBestScore = -1;
    for (const s of sections) {
      const sc = scoreSection(qToks, s.id);
      if (sc > globalBestScore) {
        globalBestScore = sc;
        globalBest = s;
      }
    }

    let chosen: LessonSection;
    if (pageCandidates.length === 0) {
      chosen = globalBest;
    } else if (pageCandidates.length === 1) {
      const cand = pageCandidates[0];
      const candScore = scoreSection(qToks, cand.id);
      // Only override explicit page range if candidate has 0 keyword match and another section matches strongly
      if (candScore === 0 && globalBestScore >= 4) {
        chosen = globalBest;
      } else {
        chosen = cand;
      }
    } else {
      chosen = pageCandidates[0];
      let bestScore = -1;
      for (const s of pageCandidates) {
        const sc = scoreSection(qToks, s.id);
        if (sc > bestScore) {
          bestScore = sc;
          chosen = s;
        }
      }
    }

    buckets[chosen.id].push(q);
  }

  // Order within each section cleanly by question type
  const typeOrder: Record<QuestionType, number> = {
    mcq: 0,
    tf: 1,
    complete: 2,
    match: 3,
    short: 4,
  };
  for (const s of sections) {
    buckets[s.id].sort((a, b) => (typeOrder[a.type] ?? 9) - (typeOrder[b.type] ?? 9));
  }

  return buckets;
}

function getTypeLabel(type: QuestionType, isArabic: boolean): string {
  if (isArabic) {
    switch (type) {
      case "mcq":
        return "اختر";
      case "tf":
        return "صح أم خطأ";
      case "complete":
        return "أكمل";
      case "match":
        return "وصّل";
      case "short":
        return "سؤال مقالي";
    }
  }
  switch (type) {
    case "mcq":
      return "MCQ";
    case "tf":
      return "True / False";
    case "complete":
      return "Complete";
    case "match":
      return "Match";
    case "short":
      return "Short Answer";
  }
}

function resolveMcqAnswer(q: QuestionItem): string {
  const raw = (q.correctAnswer || "").trim();
  const opts = q.options || [];
  if (opts.length > 0) {
    const letters = raw.toUpperCase().match(/[A-G]/g);
    if (
      letters &&
      letters.length > 0 &&
      /^[A-Ga-g](?:\s*[,&]\s*[A-Ga-g])*$/.test(raw)
    ) {
      const texts = letters
        .map((ch) => opts[ch.charCodeAt(0) - 65])
        .filter(Boolean);
      if (texts.length > 0) return texts.join("  •  ");
    }
  }
  return raw;
}

export function SectionQuestionBank({
  questions,
  isArabic = false,
}: {
  questions: QuestionItem[];
  isArabic?: boolean;
}) {
  if (!questions || questions.length === 0) return null;

  const textSizeClass = isArabic
    ? "text-[17.5px] sm:text-[18.5px] leading-[1.95]"
    : "text-[16.5px] sm:text-[17.5px] leading-[1.8]";

  const arrow = isArabic ? "←" : "→";

  return (
    <div
      dir={isArabic ? "rtl" : "ltr"}
      className={`mt-5 rounded-xl border border-[var(--border-soft)] border-s-4 border-s-[var(--accent)] bg-[var(--bg-accent-soft)]/55 p-4 sm:p-5 ${
        isArabic ? "text-right" : "text-left"
      }`}
    >
      {/* Box Header */}
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-soft)] pb-2.5">
        <h4 className="flex items-center gap-2 text-base font-bold text-[var(--text-primary)] sm:text-lg">
          <span aria-hidden="true">🎯</span>
          <span>
            {isArabic
              ? "أسئلة بنك الأسئلة وإجاباتها"
              : "Question Bank — Questions & Answers"}
          </span>
        </h4>
        <span className="rounded-lg bg-[var(--bg-surface)] px-2.5 py-0.5 text-xs font-semibold text-[var(--accent)] border border-[var(--border-soft)]">
          {isArabic
            ? `${questions.length} ${questions.length <= 10 ? "أسئلة" : "سؤال"}`
            : `${questions.length} Q&A`}
        </span>
      </div>

      {/* Vertical Stack of Individual Q&A Items */}
      <ol className={`divide-y divide-[var(--border-soft)] ${textSizeClass}`}>
        {questions.map((q, idx) => {
          const isTf = q.type === "tf";
          const tfIsTrue =
            isTf && (q.correctAnswer || "").trim().toLowerCase() === "true";
          const isMatch = q.type === "match" && (q.matchPairs?.length || 0) > 0;

          const answerText =
            q.type === "mcq"
              ? resolveMcqAnswer(q)
              : isTf
              ? isArabic
                ? tfIsTrue
                  ? "صح"
                  : "خطأ"
                : tfIsTrue
                ? "True"
                : "False"
              : q.correctAnswer;

          return (
            <li key={q.id} className="py-3.5 first:pt-1 last:pb-1">
              {/* Question Line */}
              <div className="flex items-start gap-2.5">
                <span className="mt-1 inline-flex h-6 min-w-[24px] shrink-0 items-center justify-center rounded-md bg-[var(--bg-surface)] px-1.5 font-mono text-xs font-bold text-[var(--accent)] border border-[var(--border-soft)]">
                  {idx + 1}
                </span>
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="font-semibold text-[var(--text-primary)]">
                    <span className="me-2 inline-block align-middle rounded-md border border-[var(--border-soft)] bg-[var(--bg-surface)] px-2 py-0.5 text-[11px] font-bold text-[var(--text-secondary)]">
                      {getTypeLabel(q.type, isArabic)}
                    </span>
                    <span>
                      <BidiText
                        text={q.promptEn}
                        dir={isArabic ? "rtl" : "ltr"}
                      />
                    </span>
                  </div>

                  {/* Answer Line(s) directly below the Question */}
                  {isMatch ? (
                    <ul className="space-y-1.5 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)]/80 px-3.5 py-2.5 text-[0.94em]">
                      {q.matchPairs!.map((pair, pIdx) => (
                        <li
                          key={pIdx}
                          className="flex flex-wrap items-baseline gap-1.5"
                        >
                          <span className="font-bold text-[var(--text-primary)]">
                            <BidiText
                              text={pair.left}
                              dir={isArabic ? "rtl" : "ltr"}
                            />
                          </span>
                          <span className="font-bold text-[var(--accent)]">
                            {arrow}
                          </span>
                          <span className="font-medium text-[var(--success)]">
                            <BidiText
                              text={pair.right}
                              dir={isArabic ? "rtl" : "ltr"}
                            />
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : isTf ? (
                    <div className="flex items-center gap-1.5 text-[0.95em]">
                      {tfIsTrue ? (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--success)]" />
                      ) : (
                        <XCircle className="h-4 w-4 shrink-0 text-[var(--danger)]" />
                      )}
                      <span className="font-semibold text-[var(--text-secondary)]">
                        {isArabic ? "الإجابة:" : "Answer:"}
                      </span>
                      <span
                        className={`inline-block rounded-md px-2.5 py-0.5 text-[0.92em] font-bold ${
                          tfIsTrue
                            ? "bg-[var(--success-soft)] text-[var(--success)]"
                            : "bg-[var(--danger-soft)] text-[var(--danger)]"
                        }`}
                      >
                        {answerText}
                      </span>
                    </div>
                  ) : (
                    <div className="flex items-start gap-1.5 text-[0.95em]">
                      <CheckCircle2 className="mt-1.5 h-4 w-4 shrink-0 text-[var(--success)]" />
                      <div className="min-w-0 flex-1">
                        <span className="me-1.5 font-semibold text-[var(--text-secondary)]">
                          {isArabic ? "الإجابة:" : "Answer:"}
                        </span>
                        <span className="font-bold text-[var(--success)]">
                          <BidiText
                            text={answerText}
                            dir={isArabic ? "rtl" : "ltr"}
                          />
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
