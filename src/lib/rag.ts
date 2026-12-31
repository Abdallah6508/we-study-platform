import {
  getAllSubjectIds,
  getSubjectMeta,
  getSubjectUnits,
} from "@/lib/subjects";
import {
  buildCurriculumIndexFromDocs,
  runTutorQueryOnIndex,
  type ClientSearchDoc,
  type ClientTutorSource,
  type IndexedCommand,
  type IndexedTable,
} from "@/lib/clientRag";
import type { QuestionItem, TrackId } from "@/types/curriculum";
import type { PracticalExam } from "@/types/practical";
import { getAllPracticalIndexDocs } from "@/lib/practicalTutor";

export type RetrievedSource = ClientTutorSource;

function stripFocusFooter(md = ""): string {
  return md
    .replace(/\r\n/g, "\n")
    .replace(
      /^\s*(?:[*•-]\s*)?(?:🎯\s*)?\*{0,2}(?:Question Bank Focus|تركيز بنك الأسئلة)\*{0,2}:?[\s\S]*$/gim,
      ""
    )
    .replace(/\n+(?:---+|\*\*\*+)\s*$/, "")
    .trim();
}

function cleanHeading(raw = ""): string {
  return raw
    .replace(/^#{1,6}\s*/, "")
    .replace(/^\d+\\?\.\s*/, "")
    .replace(/^[A-Z]\.\s*/, "")
    .replace(/\*\*/g, "")
    .trim();
}

function parseMarkdownTable(lines: string[]): IndexedTable | null {
  const rows: string[][] = [];
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed.startsWith("|")) continue;
    const cells = trimmed
      .replace(/^\|/, "")
      .replace(/\|$/, "")
      .split("|")
      .map((c) => c.replace(/\*\*/g, "").trim());
    if (cells.length === 0) continue;
    if (cells.every((c) => /^:?-+:?$/.test(c))) continue;
    rows.push(cells);
  }
  if (rows.length < 2) return null;
  return { headers: rows[0], rows: rows.slice(1) };
}

function parseNotebookMarkdown(md = "") {
  const cleaned = stripFocusFooter(md);
  if (!cleaned) {
    return {
      blocks: [] as {
        title: string;
        bullets: string[];
        tables: IndexedTable[];
        codeBlocks: IndexedCommand[];
      }[],
      tables: [] as IndexedTable[],
      codeBlocks: [] as IndexedCommand[],
    };
  }

  const blocks: {
    title: string;
    bullets: string[];
    tables: IndexedTable[];
    codeBlocks: IndexedCommand[];
  }[] = [];
  const allTables: IndexedTable[] = [];
  const allCodeBlocks: IndexedCommand[] = [];

  const lines = cleaned.split("\n");
  let currentTitle = "";
  let currentLines: string[] = [];

  const flushBlock = () => {
    if (currentLines.length === 0) return;
    const bullets: string[] = [];
    const tables: IndexedTable[] = [];
    const codeBlocks: IndexedCommand[] = [];

    let i = 0;
    while (i < currentLines.length) {
      const trimmed = currentLines[i].trim();
      if (trimmed.startsWith("```")) {
        const lang = trimmed.slice(3).trim();
        const codeLines: string[] = [];
        i++;
        while (i < currentLines.length && !currentLines[i].trim().startsWith("```")) {
          codeLines.push(currentLines[i]);
          i++;
        }
        const codeText = codeLines.join("\n").trim();
        if (codeText) {
          const cb: IndexedCommand = {
            label: currentTitle || (lang ? `${lang.toUpperCase()} Box` : "Formula / Code"),
            code: codeText.slice(0, 650),
            noteAr: "",
          };
          codeBlocks.push(cb);
          allCodeBlocks.push(cb);
        }
        i++;
        continue;
      }

      if (trimmed.startsWith("|")) {
        const tblLines: string[] = [];
        while (i < currentLines.length && currentLines[i].trim().startsWith("|")) {
          tblLines.push(currentLines[i]);
          i++;
        }
        const parsedTbl = parseMarkdownTable(tblLines);
        if (parsedTbl) {
          tables.push(parsedTbl);
          allTables.push(parsedTbl);
        }
        continue;
      }

      if (!trimmed || /^[-*_]{3,}$/.test(trimmed)) {
        i++;
        continue;
      }

      const bulletText = trimmed
        .replace(/^(?:[*•-]|\d+\.)\s+/, "")
        .replace(/\[(\d+)\]/g, "")
        .replace(/\s+/g, " ")
        .trim();
      if (bulletText.length >= 6) bullets.push(bulletText);
      i++;
    }

    if (bullets.length > 0 || tables.length > 0 || codeBlocks.length > 0) {
      blocks.push({ title: currentTitle, bullets, tables, codeBlocks });
    }
  };

  for (const line of lines) {
    if (/^#{2,4}\s+/.test(line.trim())) {
      flushBlock();
      currentTitle = cleanHeading(line.trim());
      currentLines = [];
    } else {
      currentLines.push(line);
    }
  }
  flushBlock();

  return { blocks, tables: allTables, codeBlocks: allCodeBlocks };
}

function resolveMcqAnswerText(q: QuestionItem): string {
  const raw = (q.correctAnswer || "").trim();
  const opts = q.options || [];
  if (q.type === "mcq" && opts.length > 0) {
    const letters = raw.toUpperCase().match(/[A-G]/g);
    if (letters && letters.length > 0) {
      const resolved = letters
        .map((ch) => {
          const t = opts[ch.charCodeAt(0) - 65];
          return t ? `${ch}) ${t}` : ch;
        })
        .filter(Boolean);
      if (resolved.length > 0) return resolved.join(" • ");
    }
  }
  return raw;
}

let cachedServerIndex: {
  builtAt: number;
  index: ReturnType<typeof buildCurriculumIndexFromDocs>;
} | null = null;

function getServerCurriculumIndex() {
  if (cachedServerIndex && Date.now() - cachedServerIndex.builtAt < 60_000) {
    return cachedServerIndex.index;
  }

  const docs: ClientSearchDoc[] = [];
  for (const subjectId of getAllSubjectIds()) {
    const meta = getSubjectMeta(subjectId);
    if (!meta) continue;
    const units = getSubjectUnits(subjectId);

    for (const unit of units) {
      const lessonMap = new Map(unit.lessons.map((l) => [l.id, l]));

      docs.push({
        id: `unit_${subjectId}_${unit.id}`,
        subjectId,
        subjectNameAr: meta.nameAr,
        subjectLang: meta.language || "bilingual_en",
        track: meta.track || "common",
        unitNumber: unit.unitNumber,
        unitId: unit.id,
        unitTitleAr: unit.titleAr,
        unitTitleEn: unit.titleEn,
        sourceType: "unit_overview",
        title: `الوحدة ${unit.unitNumber}: ${unit.titleAr}${
          unit.titleEn && unit.titleEn !== unit.titleAr ? ` (${unit.titleEn})` : ""
        }`,
        excerptAr: (unit.descriptionAr || "").trim(),
        unitLessons: unit.lessons.map((l) => ({
          lessonId: l.id,
          lessonNumber: l.lessonNumber,
          titleAr: l.titleAr,
          titleEn: l.titleEn,
          startPage: l.startPage,
          endPage: l.endPage,
        })),
      });

      for (const lesson of unit.lessons) {
        docs.push({
          id: `lesson_${subjectId}_${lesson.id}`,
          subjectId,
          subjectNameAr: meta.nameAr,
          subjectLang: meta.language || "bilingual_en",
          track: meta.track || "common",
          unitNumber: unit.unitNumber,
          unitId: unit.id,
          unitTitleAr: unit.titleAr,
          unitTitleEn: unit.titleEn,
          lessonId: lesson.id,
          lessonNumber: lesson.lessonNumber,
          lessonTitleAr: lesson.titleAr,
          lessonTitleEn: lesson.titleEn,
          page: lesson.startPage,
          endPage: lesson.endPage,
          sourceType: "lesson_overview",
          title: `الدرس ${lesson.lessonNumber}: ${lesson.titleAr}${
            lesson.titleEn && lesson.titleEn !== lesson.titleAr
              ? ` (${lesson.titleEn})`
              : ""
          }`,
          excerptAr: (lesson.overviewAr || "").trim(),
          excerptEn: (lesson.overviewEn || "").trim(),
          keyPoints: lesson.objectivesAr?.slice(0, 6),
          sectionHeadings: lesson.sections.map((s) => ({
            id: `sec_${subjectId}_${s.id}`,
            heading: s.heading,
            headingEn: s.headingEn,
            page: s.pageRef,
          })),
        });

        for (const sec of lesson.sections || []) {
          const parsedNb = parseNotebookMarkdown(
            (sec.notebookMarkdownAr || "").trim() ||
              (sec.notebookMarkdownEn || "").trim()
          );
          const secDocId = `sec_${subjectId}_${sec.id}`;
          const cmds: IndexedCommand[] = [
            ...(sec.codeOrCommands || []).map((c) => ({
              label: c.label || "",
              code: c.code || "",
              noteAr: c.noteAr || c.noteEn || "",
            })),
            ...parsedNb.codeBlocks,
          ];
          const extraTables: IndexedTable[] = [];
          if (sec.table) extraTables.push(sec.table);
          if (sec.tableEn) extraTables.push(sec.tableEn);

          docs.push({
            id: secDocId,
            subjectId,
            track: meta.track || "common",
            unitNumber: unit.unitNumber,
            unitId: unit.id,
            lessonId: lesson.id,
            lessonNumber: lesson.lessonNumber,
            page: sec.pageRef,
            sourceType: "lesson_section",
            title: `${sec.heading}${
              sec.headingEn && sec.headingEn !== sec.heading
                ? ` (${sec.headingEn})`
                : ""
            }`,
            excerptAr: (sec.explanationAr || "").trim(),
            excerptEn: (sec.explanationEn || sec.englishSummary || "").trim(),
            keyPoints: sec.keyPoints,
            keyPointsEn: sec.keyPointsEn,
            commands: cmds.length > 0 ? cmds : undefined,
            tables: extraTables.length > 0 ? extraTables : undefined,
          });

          parsedNb.blocks.forEach((blk, bIdx) => {
            docs.push({
              id: `sub_${subjectId}_${sec.id}_${bIdx + 1}`,
              subjectId,
              track: meta.track || "common",
              unitNumber: unit.unitNumber,
              unitId: unit.id,
              lessonId: lesson.id,
              lessonNumber: lesson.lessonNumber,
              sectionId: secDocId,
              page: sec.pageRef,
              sourceType: "lesson_concept",
              title: blk.title || sec.heading,
              bullets: blk.bullets.length > 0 ? blk.bullets : undefined,
              tables: blk.tables.length > 0 ? blk.tables : undefined,
              commands: blk.codeBlocks.length > 0 ? blk.codeBlocks : undefined,
            });

            blk.bullets.forEach((b, fIdx) => {
              const m = b.match(/^\*\*([^*]{2,95}?)(?:[:—–-])?\*\*\s*(?:[:—–-])?\s*(.+)$/);
              if (m && m[2].trim().length >= 12) {
                const isAr = /[\u0621-\u064A]{4}/.test(m[2]);
                docs.push({
                  id: `af_${subjectId}_${sec.id}_${bIdx + 1}_${fIdx + 1}`,
                  subjectId,
                  track: meta.track || "common",
                  unitNumber: unit.unitNumber,
                  unitId: unit.id,
                  lessonId: lesson.id,
                  lessonNumber: lesson.lessonNumber,
                  sectionId: secDocId,
                  page: sec.pageRef,
                  sourceType: "atomic_fact",
                  title: m[1].replace(/[:—–-]+$/, "").trim(),
                  ...(isAr ? { excerptAr: m[2].trim() } : { excerptEn: m[2].trim() }),
                });
              }
            });
          });
        }

        (lesson.keyTerms || []).forEach((kt, ktIdx) => {
          docs.push({
            id: `kt_${subjectId}_${lesson.id}_${ktIdx + 1}`,
            subjectId,
            track: meta.track || "common",
            unitNumber: unit.unitNumber,
            unitId: unit.id,
            lessonId: lesson.id,
            lessonNumber: lesson.lessonNumber,
            page: kt.pageRef,
            sourceType: "key_term",
            title: `مصطلح: ${kt.term}`,
            term: kt.term,
            excerptAr: (kt.definitionAr || "").trim(),
            excerptEn: kt.definitionEn?.trim(),
          });
        });
      }

      for (const q of unit.questions || []) {
        const lObj = lessonMap.get(q.lessonId);
        const explAr = (q.explanationAr || "").trim();
        const explEn = (q.explanationEn || "").trim();
        const promptClean = (q.promptEn || "").trim();
        if (!promptClean || !explAr) continue;
        const ansDisplay = resolveMcqAnswerText(q);
        const acc = Array.isArray(q.acceptedAnswers)
          ? q.acceptedAnswers
              .map((a) => String(a).trim())
              .filter((a) => a.length >= 4 && a !== ansDisplay)
              .slice(0, 3)
          : [];
        docs.push({
          id: `q_${subjectId}_${q.id}`,
          subjectId,
          track: meta.track || "common",
          unitNumber: unit.unitNumber,
          unitId: unit.id,
          lessonId: q.lessonId,
          lessonNumber: lObj?.lessonNumber,
          page: q.pageRef || lObj?.startPage,
          sourceType: "question",
          qPrompt: promptClean,
          qAnswer: ansDisplay,
          qType: q.type,
          tpkCode: q.tpkCode,
          excerptAr: explAr,
          ...(explEn ? { excerptEn: explEn } : {}),
          ...(acc.length > 0 ? { acceptedAnswers: acc } : {}),
        });
      }
    }
  }

  const index = buildCurriculumIndexFromDocs([
    ...docs,
    ...(getAllPracticalIndexDocs() as ClientSearchDoc[]),
  ]);
  cachedServerIndex = { builtAt: Date.now(), index };
  return index;
}

export function runServerTutorOffline(params: {
  question: string;
  subjectId?: string;
  track?: TrackId | null;
  previousTopic?: string;
  currentLessonId?: string;
  currentUnitId?: string;
  activeExam?: PracticalExam | null;
  examVariantNonce?: number;
}) {
  const index = getServerCurriculumIndex();
  return runTutorQueryOnIndex(index, params);
}
