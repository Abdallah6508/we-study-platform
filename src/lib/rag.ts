import fs from "node:fs";
import path from "node:path";
import {
  getAllSubjectIds,
  getSubjectIdsForTrack,
  getSubjectUnits,
} from "@/lib/subjects";
import type { SearchCorpusPage, TrackId } from "@/types/curriculum";

export interface RetrievedSource {
  id: string;
  subjectId: string;
  unitNumber: number;
  unitId: string;
  unitTitleEn: string;
  unitTitleAr: string;
  lessonId?: string;
  lessonTitleAr?: string;
  page?: number;
  sourceType: "lesson_section" | "key_term" | "question" | "book_page";
  title: string;
  excerptAr?: string;
  excerptEn?: string;
  score: number;
}

interface IndexedDoc {
  id: string;
  subjectId: string;
  unitNumber: number;
  unitId: string;
  unitTitleEn: string;
  unitTitleAr: string;
  lessonId?: string;
  lessonTitleAr?: string;
  page?: number;
  sourceType: "lesson_section" | "key_term" | "question" | "book_page";
  title: string;
  excerptAr?: string;
  excerptEn?: string;
  tokens: string[];
  tf: Map<string, number>;
  length: number;
}

const ARABIC_STOPWORDS = new Set([
  "في", "من", "على", "الى", "إلى", "عن", "مع", "هل", "ما", "ماذا", "كيف",
  "لماذا", "ليه", "ايه", "إيه", "هو", "هي", "هم", "ده", "دي", "دول", "اللي",
  "الذي", "التي", "او", "أو", "و", "ان", "أن", "إن", "كان", "تكون", "يكون",
  "عشان", "علشان", "يعني", "بسيط", "بسيطة", "اشرح", "اشرحلي", "قولي", "ممكن",
  "عايز", "اعرف", "الفرق", "بين", "تعريف", "معنى", "what", "is", "the", "a",
  "an", "of", "to", "in", "for", "and", "or", "how", "why", "explain", "define",
  "are", "do", "does", "difference", "between", "about",
]);

function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670]/g, "") // strip Arabic diacritics
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/[^a-z0-9\u0621-\u064A\s\-/+_.]/g, " ");
}

function tokenize(input: string): string[] {
  const norm = normalizeText(input);
  const raw = norm.split(/\s+/).filter((t) => t.length >= 2);
  const tokens: string[] = [];
  for (const t of raw) {
    if (ARABIC_STOPWORDS.has(t)) continue;
    tokens.push(t);
    // Strip common Arabic prefix الـ for better recall
    if (t.startsWith("ال") && t.length > 4) {
      tokens.push(t.slice(2));
    }
    // Also split hyphen/slash compound terms like site-to-site or tcp/ip
    if (/[\/\-_]/.test(t)) {
      for (const part of t.split(/[\/\-_]+/)) {
        if (part.length >= 2 && !ARABIC_STOPWORDS.has(part)) tokens.push(part);
      }
    }
  }
  return tokens;
}

interface SubjectIndexCache {
  docs: IndexedDoc[];
  df: Map<string, number>;
  avgLen: number;
  builtAt: number;
}

const cache = new Map<string, SubjectIndexCache>();

function buildSubjectIndex(subjectId: string): SubjectIndexCache {
  const existing = cache.get(subjectId);
  if (existing && Date.now() - existing.builtAt < 60_000) {
    return existing;
  }

  const docs: IndexedDoc[] = [];
  const units = getSubjectUnits(subjectId);
  const unitMetaMap = new Map(units.map((u) => [u.unitNumber, u]));

  const addDoc = (
    meta: Omit<IndexedDoc, "tokens" | "tf" | "length">,
    searchableText: string
  ) => {
    const tokens = tokenize(searchableText);
    if (tokens.length === 0) return;
    const tf = new Map<string, number>();
    for (const t of tokens) tf.set(t, (tf.get(t) || 0) + 1);
    docs.push({ ...meta, tokens, tf, length: tokens.length });
  };

  // 1. Index structured lesson explanations, key terms, and question bank items
  for (const unit of units) {
    for (const lesson of unit.lessons) {
      for (const sec of lesson.sections || []) {
        const text = [
          unit.titleEn,
          unit.titleAr,
          lesson.titleEn,
          lesson.titleAr,
          sec.heading,
          sec.headingEn || "",
          sec.explanationAr,
          sec.explanationEn || "",
          sec.notebookMarkdownAr || "",
          sec.notebookMarkdownEn || "",
          sec.englishSummary || "",
          ...(sec.keyPoints || []),
          ...(sec.keyPointsEn || []),
          ...(sec.codeOrCommands || []).map(
            (c) => `${c.label} ${c.code} ${c.noteAr || ""} ${c.noteEn || ""}`
          ),
        ].join(" ");
        addDoc(
          {
            id: `sec_${sec.id}`,
            subjectId,
            unitNumber: unit.unitNumber,
            unitId: unit.id,
            unitTitleEn: unit.titleEn,
            unitTitleAr: unit.titleAr,
            lessonId: lesson.id,
            lessonTitleAr: lesson.titleAr,
            page: sec.pageRef,
            sourceType: "lesson_section",
            title: `${sec.heading}${sec.headingEn ? ` (${sec.headingEn})` : ""}`,
            excerptAr: sec.explanationAr,
            excerptEn: sec.explanationEn || sec.englishSummary,
          },
          text
        );
      }

      for (const kt of lesson.keyTerms || []) {
        addDoc(
          {
            id: `kt_${lesson.id}_${kt.term}`,
            subjectId,
            unitNumber: unit.unitNumber,
            unitId: unit.id,
            unitTitleEn: unit.titleEn,
            unitTitleAr: unit.titleAr,
            lessonId: lesson.id,
            lessonTitleAr: lesson.titleAr,
            page: kt.pageRef,
            sourceType: "key_term",
            title: `مصطلح: ${kt.term}`,
            excerptAr: kt.definitionAr,
            excerptEn: kt.definitionEn,
          },
          `${kt.term} ${kt.term} ${kt.definitionAr} ${kt.definitionEn || ""}`
        );
      }
    }

    for (const q of unit.questions || []) {
      const lessonObj = unit.lessons.find((l) => l.id === q.lessonId);
      const ansText =
        q.type === "mcq" && q.options
          ? `${q.correctAnswer}) ${q.options[q.correctAnswer.charCodeAt(0) - 65] || q.correctAnswer}`
          : q.correctAnswer;
      addDoc(
        {
          id: `q_${q.id}`,
          subjectId,
          unitNumber: unit.unitNumber,
          unitId: unit.id,
          unitTitleEn: unit.titleEn,
          unitTitleAr: unit.titleAr,
          lessonId: q.lessonId,
          lessonTitleAr: lessonObj?.titleAr,
          page: q.pageRef || lessonObj?.startPage,
          sourceType: "question",
          title: `سؤال من بنك الأسئلة: ${q.promptEn.slice(0, 90)}`,
          excerptAr: `الإجابة الصحيحة: ${ansText}\nالشرح: ${q.explanationAr}`,
          excerptEn: `${q.promptEn} -> ${ansText}`,
        },
        `${q.promptEn} ${q.promptArHint || ""} ${ansText} ${q.explanationAr} ${q.tpkCode || ""}`
      );
    }
  }

  // 2. Index raw 565-page book corpus for exhaustive word-for-word recall
  const corpusPath = path.join(
    process.cwd(),
    "src",
    "data",
    "subjects",
    subjectId,
    "search-corpus.json"
  );
  if (fs.existsSync(corpusPath)) {
    try {
      const pages = JSON.parse(
        fs.readFileSync(corpusPath, "utf-8")
      ) as SearchCorpusPage[];
      for (const p of pages) {
        const u = unitMetaMap.get(p.unit);
        const lessonObj = u?.lessons.find((l) => l.lessonNumber === p.lesson);
        addDoc(
          {
            id: `page_${p.unit}_${p.sourceType}_${p.page}`,
            subjectId,
            unitNumber: p.unit,
            unitId: u?.id || `unit-${p.unit}`,
            unitTitleEn: p.unitTitle,
            unitTitleAr: u?.titleAr || p.unitTitle,
            lessonId: lessonObj?.id,
            lessonTitleAr: lessonObj?.titleAr || p.lessonTitle || undefined,
            page: p.page,
            sourceType: "book_page",
            title: `صفحة ${p.page} — Unit ${p.unit}${p.lessonTitle ? ` (${p.lessonTitle})` : ""}`,
            excerptEn: p.text.slice(0, 1200),
          },
          `${p.unitTitle} ${p.lessonTitle || ""} ${p.text}`
        );
      }
    } catch {
      // skip malformed corpus
    }
  }

  const df = new Map<string, number>();
  let totalLen = 0;
  for (const doc of docs) {
    totalLen += doc.length;
    for (const term of doc.tf.keys()) {
      df.set(term, (df.get(term) || 0) + 1);
    }
  }

  const result: SubjectIndexCache = {
    docs,
    df,
    avgLen: docs.length > 0 ? totalLen / docs.length : 1,
    builtAt: Date.now(),
  };
  cache.set(subjectId, result);
  return result;
}

export function searchCurriculum(
  query: string,
  subjectId?: string,
  topK = 6,
  track?: TrackId | null
): RetrievedSource[] {
  const qTokens = Array.from(new Set(tokenize(query)));
  if (qTokens.length === 0) return [];

  const subjectIds = subjectId
    ? [subjectId]
    : track
    ? getSubjectIdsForTrack(track)
    : getAllSubjectIds();
  const scored: RetrievedSource[] = [];
  const k1 = 1.5;
  const b = 0.75;

  for (const sid of subjectIds) {
    const idx = buildSubjectIndex(sid);
    const N = idx.docs.length;
    if (N === 0) continue;

    for (const doc of idx.docs) {
      let score = 0;
      let matchedTerms = 0;
      for (const qt of qTokens) {
        const tf = doc.tf.get(qt) || 0;
        if (tf === 0) continue;
        matchedTerms++;
        const df = idx.df.get(qt) || 0;
        const idf = Math.log(1 + (N - df + 0.5) / (df + 0.5));
        score +=
          idf * ((tf * (k1 + 1)) / (tf + k1 * (1 - b + b * (doc.length / idx.avgLen))));
      }
      if (score <= 0) continue;

      // Mild boost for structured Arabic explanations & key terms so offline answers are super readable
      if (doc.sourceType === "key_term") score *= 1.25;
      else if (doc.sourceType === "lesson_section") score *= 1.18;
      else if (doc.sourceType === "question") score *= 1.05;

      // Strong boost when multiple distinct query tokens match (prevents single-word noise)
      if (matchedTerms > 1) {
        score *= 1 + 0.45 * (matchedTerms - 1) + 0.15 * matchedTerms * matchedTerms;
      }

      // Bonus for exact normalized query phrase appearing in title or Arabic excerpt
      const normQ = normalizeText(query).trim();
      if (normQ.length >= 4) {
        const hay = normalizeText(`${doc.title} ${doc.excerptAr || ""} ${doc.excerptEn || ""}`);
        if (hay.includes(normQ)) score *= 1.8;
      }

      scored.push({
        id: doc.id,
        subjectId: doc.subjectId,
        unitNumber: doc.unitNumber,
        unitId: doc.unitId,
        unitTitleEn: doc.unitTitleEn,
        unitTitleAr: doc.unitTitleAr,
        lessonId: doc.lessonId,
        lessonTitleAr: doc.lessonTitleAr,
        page: doc.page,
        sourceType: doc.sourceType,
        title: doc.title,
        excerptAr: doc.excerptAr,
        excerptEn: doc.excerptEn,
        score,
      });
    }
  }

  scored.sort((a, b) => b.score - a.score);

  // Deduplicate very similar entries (same unit + page + sourceType)
  const deduped: RetrievedSource[] = [];
  const seen = new Set<string>();
  for (const item of scored) {
    const key = `${item.unitNumber}_${item.sourceType}_${item.page}_${item.title.slice(0, 30)}`;
    if (seen.has(key)) continue;
    seen.add(key);
    deduped.push(item);
    if (deduped.length >= topK) break;
  }

  return deduped;
}

export function buildOfflineAnswer(
  query: string,
  sources: RetrievedSource[]
): string {
  if (sources.length === 0) {
    return `ملقتش شرح مطابق مباشرة لسؤالك ("${query}") جوه كتب المنهج الحالية.\n\nجرّب تكتب المصطلح زي ما هو في الكتاب (مثلاً: \`SSH\`، \`NAT\`، \`DAI\`، \`Hypervisor\`، \`قانون فاراداي\`) أو تسأل باسم الوحدة أو الدرس.`;
  }

  const lines: string[] = [];
  const qHits = sources.filter((s) => s.sourceType === "question");
  const termHits = sources.filter((s) => s.sourceType === "key_term");
  const secHits = sources.filter((s) => s.sourceType === "lesson_section");
  const isWhy = /ليه|علل|بم تفسر|مش فاهم|السؤال:|why/i.test(query);

  if (isWhy && qHits[0]) {
    lines.push("🎯 **ليه الإجابة دي هي الصح؟ (الشرح من الكتاب):**");
    lines.push(qHits[0].excerptAr || "");
    lines.push("");
  }

  if (termHits[0]) {
    lines.push(`📘 **المعنى ببساطة (${termHits[0].title}):**`);
    lines.push(termHits[0].excerptAr || "");
    if (termHits[0].excerptEn) {
      lines.push(`> بالتعريف الإنجليزي: ${termHits[0].excerptEn}`);
    }
    lines.push("");
  }

  if (secHits[0]) {
    lines.push(
      `💡 **الشرح المبسط من الدرس (${secHits[0].title} — Unit ${secHits[0].unitNumber}${secHits[0].page ? ` • ص ${secHits[0].page}` : ""}):**`
    );
    const sents = (secHits[0].excerptAr || "")
      .split(/(?<=[.!؟\n])\s+/)
      .filter((s) => s.trim().length > 15)
      .slice(0, 3);
    for (const s of sents) lines.push(`• ${s.trim()}`);
    lines.push("");
  }

  if (!isWhy && qHits[0]) {
    lines.push("🎯 **مثال من بنك الأسئلة على النقطة دي:**");
    lines.push(qHits[0].excerptAr || "");
    lines.push("");
  }

  if (lines.length === 0) {
    const fallback = sources[0];
    lines.push(`**${fallback.title}**`);
    lines.push(fallback.excerptAr || fallback.excerptEn?.slice(0, 420) || "");
  }

  return lines.join("\n").trim();
}
