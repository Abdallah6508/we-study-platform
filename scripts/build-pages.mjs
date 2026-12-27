import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

const ROOT = process.cwd();
const SUBJECTS_ROOT = path.join(ROOT, "src", "data", "subjects");
const API_DIR = path.join(ROOT, "src", "app", "api");
const API_BACKUP = path.join(ROOT, ".tmp_api_backup");
const NEXT_DIR = path.join(ROOT, ".next");
const OUT_DIR = path.join(ROOT, "out");
const SEARCH_INDEX_DIR = path.join(ROOT, "public", "search-index");
const LEGACY_SEARCH_INDEX_PATH = path.join(ROOT, "public", "search-index.json");

function stripFocusFooter(md = "") {
  return md
    .replace(/\r\n/g, "\n")
    .replace(
      /^\s*(?:[*•-]\s*)?(?:🎯\s*)?\*{0,2}(?:Question Bank Focus|تركيز بنك الأسئلة)\*{0,2}:?[\s\S]*$/gim,
      ""
    )
    .replace(/\n+(?:---+|\*\*\*+)\s*$/, "")
    .trim();
}

function cleanHeading(raw = "") {
  return raw
    .replace(/^#{1,6}\s*/, "")
    .replace(/^\d+\\?\.\s*/, "")
    .replace(/^[A-Z]\.\s*/, "")
    .replace(/\*\*/g, "")
    .trim();
}

function parseMarkdownTable(lines) {
  const rows = [];
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed.startsWith("|")) continue;
    const cells = trimmed
      .replace(/^\|/, "")
      .replace(/\|$/, "")
      .split("|")
      .map((c) => c.replace(/\*\*/g, "").trim());
    if (cells.length === 0) continue;
    // Skip separator row like | --- | --- |
    if (cells.every((c) => /^:?-+:?$/.test(c))) continue;
    rows.push(cells);
  }
  if (rows.length < 2) return null;
  return { headers: rows[0], rows: rows.slice(1) };
}

/**
 * Parse NotebookLM markdown (Arabic or English) into structured concept blocks,
 * tables, and fenced code/formula blocks so every subtopic, rule, experiment,
 * and vocabulary entry inside every lesson is individually indexed and searchable.
 */
function parseNotebookMarkdown(md = "") {
  const cleaned = stripFocusFooter(md);
  if (!cleaned) return { blocks: [], tables: [], codeBlocks: [] };

  const blocks = [];
  const allTables = [];
  const allCodeBlocks = [];

  // Split by #### or ### subheadings; if none exist, treat whole markdown as 1 block
  const lines = cleaned.split("\n");
  let currentTitle = "";
  let currentLines = [];

  const flushBlock = () => {
    if (currentLines.length === 0) return;
    const bullets = [];
    const tables = [];
    const codeBlocks = [];

    let i = 0;
    while (i < currentLines.length) {
      const line = currentLines[i];
      const trimmed = line.trim();

      // Fenced code / math / CLI block
      if (trimmed.startsWith("```")) {
        const lang = trimmed.slice(3).trim();
        const codeLines = [];
        i++;
        while (i < currentLines.length && !currentLines[i].trim().startsWith("```")) {
          codeLines.push(currentLines[i]);
          i++;
        }
        const codeText = codeLines.join("\n").trim();
        if (codeText) {
          const cb = {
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

      // Markdown table
      if (trimmed.startsWith("|")) {
        const tblLines = [];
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

      // Horizontal rule or blank line
      if (!trimmed || /^[-*_]{3,}$/.test(trimmed)) {
        i++;
        continue;
      }

      // Bullet or numbered point or prose paragraph
      const bulletText = trimmed
        .replace(/^(?:[*•-]|\d+\.)\s+/, "")
        .replace(/\[(\d+)\]/g, "")
        .replace(/\s+/g, " ")
        .trim();
      if (bulletText.length >= 6) {
        bullets.push(bulletText);
      }
      i++;
    }

    if (bullets.length > 0 || tables.length > 0 || codeBlocks.length > 0) {
      blocks.push({
        title: currentTitle,
        bullets,
        tables,
        codeBlocks,
      });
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

function dedupeTables(tables) {
  const out = [];
  const seen = new Set();
  for (const t of tables) {
    if (!t || !Array.isArray(t.rows) || t.rows.length === 0) continue;
    const key = `${(t.headers || []).join("|")}__${t.rows.length}__${(t.rows[0] || []).join("|").slice(0, 40)}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({
      headers: (t.headers || []).map((h) => String(h).trim()),
      rows: t.rows.map((r) => r.map((c) => String(c).trim())),
    });
  }
  return out;
}

function dedupeCommands(cmds) {
  const out = [];
  const seen = new Set();
  for (const c of cmds) {
    if (!c || !c.code || !c.code.trim()) continue;
    const key = c.code.replace(/\s+/g, " ").trim().slice(0, 80);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({
      label: (c.label || "").trim(),
      code: c.code.trim().slice(0, 650),
      noteAr: (c.noteAr || "").trim().slice(0, 260),
    });
  }
  return out;
}

function resolveMcqAnswerText(q) {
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

function buildSearchIndex() {
  if (fs.existsSync(SEARCH_INDEX_DIR)) {
    fs.rmSync(SEARCH_INDEX_DIR, { recursive: true, force: true });
  }
  fs.mkdirSync(SEARCH_INDEX_DIR, { recursive: true });
  if (fs.existsSync(LEGACY_SEARCH_INDEX_PATH)) {
    fs.rmSync(LEGACY_SEARCH_INDEX_PATH, { force: true });
  }

  const totalCounts = {
    unit_overview: 0,
    lesson_overview: 0,
    lesson_section: 0,
    lesson_concept: 0,
    key_term: 0,
    question: 0,
  };
  const manifestSubjects = [];
  let totalDocs = 0;
  let totalBytes = 0;

  const dirs = fs
    .readdirSync(SUBJECTS_ROOT, { withFileTypes: true })
    .filter((d) => d.isDirectory());

  for (const d of dirs) {
    const subjectId = d.name;
    const metaPath = path.join(SUBJECTS_ROOT, subjectId, "subject.json");
    if (!fs.existsSync(metaPath)) continue;
    const meta = JSON.parse(fs.readFileSync(metaPath, "utf-8"));
    const subjectNameAr = meta.nameAr || subjectId;
    const subjectLang = meta.language || "bilingual_en";
    const track = meta.track || "common";
    const unitsDir = path.join(SUBJECTS_ROOT, subjectId, "units");
    if (!fs.existsSync(unitsDir)) continue;

    const unitFiles = fs
      .readdirSync(unitsDir)
      .filter((f) => f.endsWith(".json"))
      .sort();
    if (unitFiles.length === 0) continue;

    const docs = [];
    const counts = {
      unit_overview: 0,
      lesson_overview: 0,
      lesson_section: 0,
      lesson_concept: 0,
      key_term: 0,
      question: 0,
    };

    for (const uf of unitFiles) {
      const unit = JSON.parse(
        fs.readFileSync(path.join(unitsDir, uf), "utf-8")
      );
      const lessons = unit.lessons || [];
      const lessonMap = new Map(lessons.map((l) => [l.id, l]));

      // 1. Unit Overview doc — enables "إيه دروس الوحدة X؟" / "لخصلي الوحدة X"
      docs.push({
        id: `unit_${subjectId}_${unit.id}`,
        subjectId,
        subjectNameAr,
        subjectLang,
        track,
        unitNumber: unit.unitNumber,
        unitId: unit.id,
        unitTitleAr: unit.titleAr,
        unitTitleEn: unit.titleEn,
        sourceType: "unit_overview",
        title: `الوحدة ${unit.unitNumber}: ${unit.titleAr}${
          unit.titleEn && unit.titleEn !== unit.titleAr ? ` (${unit.titleEn})` : ""
        }`,
        excerptAr: (unit.descriptionAr || "").trim(),
        unitLessons: lessons.map((l) => ({
          lessonId: l.id,
          lessonNumber: l.lessonNumber,
          titleAr: l.titleAr,
          titleEn: l.titleEn,
          startPage: l.startPage,
          endPage: l.endPage,
        })),
      });
      counts.unit_overview++;

      for (const lesson of lessons) {
        const secs = lesson.sections || [];

        // 2. Lesson Overview doc — enables "اشرحلي درس X" / "اشرحلي الدرس التاني في الوحدة 17" / "اشرحلي الدرس ده"
        docs.push({
          id: `lesson_${subjectId}_${lesson.id}`,
          subjectId,
          subjectNameAr,
          subjectLang,
          track,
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
          ...(lesson.objectivesAr?.length
            ? { keyPoints: lesson.objectivesAr.slice(0, 6) }
            : {}),
          sectionHeadings: secs.map((s) => ({
            id: `sec_${subjectId}_${s.id}`,
            heading: s.heading,
            ...(s.headingEn && s.headingEn !== s.heading
              ? { headingEn: s.headingEn }
              : {}),
            page: s.pageRef,
          })),
        });
        counts.lesson_overview++;

        for (const sec of secs) {
          const explAr = (sec.explanationAr || "").trim();
          const explEn = (sec.explanationEn || sec.englishSummary || "").trim();
          const kpAr = (sec.keyPoints || [])
            .map((p) => String(p).trim())
            .filter(Boolean);
          const kpEn = (sec.keyPointsEn || [])
            .map((p) => String(p).trim())
            .filter(Boolean);

          const rawNb =
            (sec.notebookMarkdownAr || "").trim() ||
            (sec.notebookMarkdownEn || "").trim();
          const parsedNb = parseNotebookMarkdown(rawNb);

          const structuredCmds = (sec.codeOrCommands || []).map((c) => ({
            label: c.label || "",
            code: c.code || "",
            noteAr: c.noteAr || c.noteEn || "",
          }));
          const allCmds = dedupeCommands([
            ...structuredCmds,
            ...parsedNb.codeBlocks,
          ]);

          const rawTables = [];
          if (sec.table) rawTables.push(sec.table);
          if (sec.tableEn) rawTables.push(sec.tableEn);
          // Only keep section-level tables not already emitted inside lesson_concept blocks
          const nbTableKeys = new Set(
            parsedNb.tables.map(
              (t) =>
                `${(t.headers || []).join("|")}__${t.rows.length}__${(t.rows[0] || []).join("|").slice(0, 40)}`
            )
          );
          const extraSecTables = dedupeTables(rawTables).filter((t) => {
            const k = `${(t.headers || []).join("|")}__${t.rows.length}__${(t.rows[0] || []).join("|").slice(0, 40)}`;
            return !nbTableKeys.has(k);
          });

          const secDocId = `sec_${subjectId}_${sec.id}`;

          // 3. Full Untruncated Lesson Section doc
          docs.push({
            id: secDocId,
            subjectId,
            track,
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
            excerptAr: explAr,
            ...(explEn ? { excerptEn: explEn } : {}),
            ...(kpAr.length > 0 ? { keyPoints: kpAr } : {}),
            ...(kpEn.length > 0 ? { keyPointsEn: kpEn } : {}),
            ...(allCmds.length > 0 ? { commands: allCmds } : {}),
            ...(extraSecTables.length > 0 ? { tables: extraSecTables } : {}),
          });
          counts.lesson_section++;

          // 4. Individual NotebookLM Subtopic / Concept Blocks — unlocks every sub-concept, experiment, formula, and vocab table!
          parsedNb.blocks.forEach((blk, bIdx) => {
            const subTitle =
              blk.title ||
              (sec.headingEn && sec.headingEn !== sec.heading
                ? `${sec.heading} (${sec.headingEn})`
                : sec.heading);

            docs.push({
              id: `sub_${subjectId}_${sec.id}_${bIdx + 1}`,
              subjectId,
              track,
              unitNumber: unit.unitNumber,
              unitId: unit.id,
              lessonId: lesson.id,
              lessonNumber: lesson.lessonNumber,
              sectionId: secDocId,
              page: sec.pageRef,
              sourceType: "lesson_concept",
              title: subTitle,
              ...(blk.bullets.length > 0 ? { bullets: blk.bullets } : {}),
              ...(blk.tables.length > 0 ? { tables: dedupeTables(blk.tables) } : {}),
              ...(blk.codeBlocks.length > 0
                ? { commands: dedupeCommands(blk.codeBlocks) }
                : {}),
            });
            counts.lesson_concept++;
          });
        }

        // 5. Key Terms
        (lesson.keyTerms || []).forEach((kt, ktIdx) => {
          docs.push({
            id: `kt_${subjectId}_${lesson.id}_${ktIdx + 1}`,
            subjectId,
            track,
            unitNumber: unit.unitNumber,
            unitId: unit.id,
            lessonId: lesson.id,
            lessonNumber: lesson.lessonNumber,
            page: kt.pageRef,
            sourceType: "key_term",
            title: `مصطلح: ${kt.term}`,
            term: kt.term,
            excerptAr: (kt.definitionAr || "").trim(),
            ...(kt.definitionEn ? { excerptEn: kt.definitionEn.trim() } : {}),
          });
          counts.key_term++;
        });
      }

      // 6. All Question Bank items with exact answers & Arabic "why" explanations
      for (const q of unit.questions || []) {
        const lObj = lessonMap.get(q.lessonId);
        const ansDisplay = resolveMcqAnswerText(q);
        const explAr = (q.explanationAr || "").trim();
        const promptClean = (q.promptEn || "").trim();
        if (!promptClean || !explAr) continue;

        docs.push({
          id: `q_${subjectId}_${q.id}`,
          subjectId,
          track,
          unitNumber: unit.unitNumber,
          unitId: unit.id,
          lessonId: q.lessonId,
          lessonNumber: lObj?.lessonNumber,
          page: q.pageRef || lObj?.startPage,
          sourceType: "question",
          qPrompt: promptClean,
          qAnswer: ansDisplay,
          qType: q.type,
          ...(q.tpkCode ? { tpkCode: q.tpkCode } : {}),
          excerptAr: explAr,
        });
        counts.question++;
      }
    }

    const shardPath = path.join(SEARCH_INDEX_DIR, `${subjectId}.json`);
    const payload = JSON.stringify(docs);
    fs.writeFileSync(shardPath, payload, "utf-8");
    const sizeKb = Math.round(Buffer.byteLength(payload, "utf-8") / 1024);
    totalBytes += Buffer.byteLength(payload, "utf-8");
    totalDocs += docs.length;
    for (const k of Object.keys(totalCounts)) {
      totalCounts[k] += counts[k];
    }
    manifestSubjects.push({
      id: subjectId,
      track,
      docs: docs.length,
      sizeKb,
    });
    console.log(
      `  Shard ${subjectId}.json: ${docs.length} docs (${sizeKb} KB)`
    );
  }

  fs.writeFileSync(
    path.join(SEARCH_INDEX_DIR, "manifest.json"),
    JSON.stringify({ subjects: manifestSubjects }),
    "utf-8"
  );
  console.log(
    `Generated public/search-index/ (${manifestSubjects.length} shards, ${totalDocs} docs, ${Math.round(totalBytes / 1024)} KB total) — breakdown: ${JSON.stringify(totalCounts)}`
  );
}

function main() {
  if (process.argv.includes("--index-only")) {
    buildSearchIndex();
    return;
  }

  if (fs.existsSync(API_BACKUP)) {
    throw new Error(".tmp_api_backup already exists; please resolve before building.");
  }

  buildSearchIndex();

  if (fs.existsSync(NEXT_DIR)) fs.rmSync(NEXT_DIR, { recursive: true, force: true });
  if (fs.existsSync(OUT_DIR)) fs.rmSync(OUT_DIR, { recursive: true, force: true });

  const hadApi = fs.existsSync(API_DIR);
  if (hadApi) {
    fs.renameSync(API_DIR, API_BACKUP);
  }

  try {
    console.log("Running Next.js static export build (GITHUB_PAGES=1)...");
    execSync("npm.cmd run build", {
      cwd: ROOT,
      stdio: "inherit",
      env: { ...process.env, GITHUB_PAGES: "1" },
    });

    // Ensure .nojekyll exists so GitHub Pages serves _next/ static assets
    fs.writeFileSync(path.join(OUT_DIR, ".nojekyll"), "", "utf-8");

    const checks = [
      "index.html",
      ".nojekyll",
      "search-index/manifest.json",
      "search-index/networks-cybersecurity.json",
      "search-index/physics.json",
      "search-index/arabic.json",
      "search-index/math.json",
      "search-index/english.json",
      "search-index/economics.json",
      "search-index/social-studies.json",
      "search-index/religion.json",
      "subjects/networks-cybersecurity/units/unit-17/lessons/u17_l1/index.html",
      "subjects/physics/units/unit-9/lessons/u9_l1/index.html",
      "subjects/arabic/units/unit-01/lessons/u1_l1/index.html",
      "books/networks-cybersecurity/unit-17-guide.pdf",
      "videos/networks-cybersecurity/u17_l1.mp4",
      "pdfjs/pdf.worker.min.mjs",
    ];
    for (const rel of checks) {
      const full = path.join(OUT_DIR, rel);
      if (!fs.existsSync(full)) {
        throw new Error(`Missing expected static output file: out/${rel}`);
      }
    }
    console.log("All GitHub Pages static export verification checks PASSED!");
  } finally {
    if (hadApi && fs.existsSync(API_BACKUP)) {
      fs.renameSync(API_BACKUP, API_DIR);
    }
    if (fs.existsSync(SEARCH_INDEX_DIR)) {
      fs.rmSync(SEARCH_INDEX_DIR, { recursive: true, force: true });
    }
  }
}

main();
