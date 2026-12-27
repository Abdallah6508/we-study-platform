import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

const ROOT = process.cwd();
const SUBJECTS_ROOT = path.join(ROOT, "src", "data", "subjects");
const API_DIR = path.join(ROOT, "src", "app", "api");
const API_BACKUP = path.join(ROOT, ".tmp_api_backup");
const NEXT_DIR = path.join(ROOT, ".next");
const OUT_DIR = path.join(ROOT, "out");
const SEARCH_INDEX_PATH = path.join(ROOT, "public", "search-index.json");

function stripMarkdown(md = "") {
  return md
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/[#*_`|>-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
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
  const docs = [];
  const dirs = fs
    .readdirSync(SUBJECTS_ROOT, { withFileTypes: true })
    .filter((d) => d.isDirectory());

  for (const d of dirs) {
    const subjectId = d.name;
    const metaPath = path.join(SUBJECTS_ROOT, subjectId, "subject.json");
    if (!fs.existsSync(metaPath)) continue;
    const meta = JSON.parse(fs.readFileSync(metaPath, "utf-8"));
    const track = meta.track || "common";
    const unitsDir = path.join(SUBJECTS_ROOT, subjectId, "units");
    if (!fs.existsSync(unitsDir)) continue;

    const unitFiles = fs
      .readdirSync(unitsDir)
      .filter((f) => f.endsWith(".json"))
      .sort();

    for (const uf of unitFiles) {
      const unit = JSON.parse(
        fs.readFileSync(path.join(unitsDir, uf), "utf-8")
      );
      const lessonMap = new Map(
        (unit.lessons || []).map((l) => [l.id, l])
      );

      for (const lesson of unit.lessons || []) {
        for (const sec of lesson.sections || []) {
          const explAr = (sec.explanationAr || "").trim();
          const nbAr = stripMarkdown(sec.notebookMarkdownAr || "");
          const arFull = explAr || nbAr;
          const enFull = stripMarkdown(
            sec.englishSummary || sec.explanationEn || sec.notebookMarkdownEn || ""
          );
          const kpAr = (sec.keyPoints || [])
            .map((p) => String(p).trim())
            .filter(Boolean)
            .slice(0, 8);
          const cmds = (sec.codeOrCommands || [])
            .slice(0, 5)
            .map((c) => ({
              label: c.label || "",
              code: (c.code || "").slice(0, 260),
              noteAr: (c.noteAr || c.noteEn || "").slice(0, 220),
            }));
          const tbl = sec.table || sec.tableEn;
          const tableSummary =
            tbl && Array.isArray(tbl.rows)
              ? tbl.rows
                  .slice(0, 6)
                  .map((r) => r.join(" — "))
                  .filter(Boolean)
              : [];

          const bodyParts = [
            lesson.titleEn || "",
            lesson.titleAr || "",
            sec.headingEn || "",
            sec.heading || "",
            arFull.slice(0, 900),
            enFull.slice(0, 650),
            kpAr.join(" "),
            cmds.map((c) => `${c.label} ${c.code} ${c.noteAr}`).join(" "),
          ];

          docs.push({
            id: `sec_${sec.id}`,
            subjectId,
            track,
            unitNumber: unit.unitNumber,
            unitId: unit.id,
            unitTitleAr: unit.titleAr,
            lessonId: lesson.id,
            lessonTitleAr: lesson.titleAr,
            page: sec.pageRef,
            sourceType: "lesson_section",
            title: `${sec.heading}${sec.headingEn && sec.headingEn !== sec.heading ? ` (${sec.headingEn})` : ""}`,
            excerptAr: arFull.slice(0, 1100),
            excerptEn: enFull.slice(0, 480),
            ...(kpAr.length > 0 ? { keyPoints: kpAr } : {}),
            ...(cmds.length > 0 ? { commands: cmds } : {}),
            ...(tableSummary.length > 0 ? { tableSummary } : {}),
            body: bodyParts.join(" ").replace(/\s+/g, " ").trim().slice(0, 1800),
          });
        }

        for (const kt of lesson.keyTerms || []) {
          docs.push({
            id: `kt_${lesson.id}_${kt.term}`,
            subjectId,
            track,
            unitNumber: unit.unitNumber,
            unitId: unit.id,
            unitTitleAr: unit.titleAr,
            lessonId: lesson.id,
            lessonTitleAr: lesson.titleAr,
            page: kt.pageRef,
            sourceType: "key_term",
            title: `مصطلح: ${kt.term}`,
            term: kt.term,
            excerptAr: (kt.definitionAr || "").trim(),
            excerptEn: (kt.definitionEn || "").trim(),
            body: `${kt.term} ${kt.term} ${kt.definitionAr || ""} ${kt.definitionEn || ""}`.trim(),
          });
        }
      }

      // Index all Question Bank items with their exact answers & Arabic "why" explanations!
      for (const q of unit.questions || []) {
        const lObj = lessonMap.get(q.lessonId);
        const ansDisplay = resolveMcqAnswerText(q);
        const explAr = (q.explanationAr || "").trim();
        const promptClean = (q.promptEn || "").trim();
        if (!promptClean || !explAr) continue;

        docs.push({
          id: `q_${q.id}`,
          subjectId,
          track,
          unitNumber: unit.unitNumber,
          unitId: unit.id,
          unitTitleAr: unit.titleAr,
          lessonId: q.lessonId,
          lessonTitleAr: lObj?.titleAr,
          page: q.pageRef || lObj?.startPage,
          sourceType: "question",
          title: promptClean.slice(0, 120),
          qPrompt: promptClean,
          qAnswer: ansDisplay,
          qType: q.type,
          ...(q.tpkCode ? { tpkCode: q.tpkCode } : {}),
          excerptAr: explAr,
          body: `${promptClean} ${ansDisplay} ${explAr} ${q.tpkCode || ""}`
            .replace(/\s+/g, " ")
            .trim()
            .slice(0, 900),
        });
      }
    }
  }

  fs.writeFileSync(SEARCH_INDEX_PATH, JSON.stringify(docs), "utf-8");
  const sizeKb = Math.round(fs.statSync(SEARCH_INDEX_PATH).size / 1024);
  console.log(
    `Generated public/search-index.json (${docs.length} docs, ${sizeKb} KB)`
  );
}

function main() {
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
      "search-index.json",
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
    if (fs.existsSync(SEARCH_INDEX_PATH)) {
      fs.rmSync(SEARCH_INDEX_PATH, { force: true });
    }
  }
}

main();
