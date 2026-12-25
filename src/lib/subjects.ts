import fs from "node:fs";
import path from "node:path";
import type {
  LessonData,
  SubjectMeta,
  SubjectSummary,
  TrackId,
  UnitData,
} from "@/types/curriculum";

const SUBJECTS_ROOT = path.join(process.cwd(), "src", "data", "subjects");
const PUBLIC_ROOT = path.join(process.cwd(), "public");

function safeReadJson<T>(filePath: string): T | null {
  try {
    if (!fs.existsSync(filePath)) return null;
    const raw = fs.readFileSync(filePath, "utf-8");
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function toBookApiUrl(url: string | null | undefined): string | undefined {
  if (!url) return undefined;
  if (url.startsWith("/books/")) {
    if (process.env.GITHUB_PAGES === "1") {
      return `/we-study-platform${url}`;
    }
    return `/api${url}`;
  }
  return url;
}

export function videoExists(videoWebPath: string): boolean {
  if (!videoWebPath) return false;
  const rel = videoWebPath.startsWith("/") ? videoWebPath.slice(1) : videoWebPath;
  const full = path.join(PUBLIC_ROOT, rel);
  try {
    return fs.existsSync(full) && fs.statSync(full).size > 1024;
  } catch {
    return false;
  }
}

export function getAllSubjectIds(): string[] {
  if (!fs.existsSync(SUBJECTS_ROOT)) return [];
  return fs
    .readdirSync(SUBJECTS_ROOT, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .filter((name) =>
      fs.existsSync(path.join(SUBJECTS_ROOT, name, "subject.json"))
    );
}

export function getSubjectMeta(subjectId: string): SubjectMeta | null {
  const meta = safeReadJson<SubjectMeta>(
    path.join(SUBJECTS_ROOT, subjectId, "subject.json")
  );
  if (!meta) return null;
  return {
    ...meta,
    track: meta.track || "common",
    language: meta.language || "bilingual_en",
    order: meta.order ?? 99,
  };
}

export function getSubjectIdsForTrack(track?: TrackId | null): string[] {
  const all = getAllSubjectIds();
  if (!track) return all;
  return all.filter((id) => {
    const m = getSubjectMeta(id);
    return m ? m.track === "common" || m.track === track : false;
  });
}

export function getSubjectUnits(subjectId: string): UnitData[] {
  const unitsDir = path.join(SUBJECTS_ROOT, subjectId, "units");
  if (!fs.existsSync(unitsDir)) return [];

  const files = fs
    .readdirSync(unitsDir)
    .filter((f) => f.endsWith(".json"))
    .sort();

  const units: UnitData[] = [];
  for (const file of files) {
    const u = safeReadJson<UnitData>(path.join(unitsDir, file));
    if (!u) continue;
    const enrichedLessons: LessonData[] = (u.lessons || []).map((lesson) => ({
      ...lesson,
      hasVideo: videoExists(lesson.videoFile),
    }));
    units.push({
      ...u,
      guidePdfUrl: toBookApiUrl(u.guidePdfUrl) || u.guidePdfUrl,
      qbPdfUrl: u.qbPdfUrl ? toBookApiUrl(u.qbPdfUrl) || u.qbPdfUrl : null,
      lessons: enrichedLessons,
      questions: u.questions || [],
    });
  }

  return units.sort((a, b) => a.unitNumber - b.unitNumber);
}

export function getUnitById(subjectId: string, unitId: string): UnitData | null {
  const units = getSubjectUnits(subjectId);
  return units.find((u) => u.id === unitId) || null;
}

export function getLessonById(
  subjectId: string,
  unitId: string,
  lessonId: string
): {
  unit: UnitData;
  lesson: LessonData;
  prevLesson: LessonData | null;
  nextLesson: LessonData | null;
} | null {
  const unit = getUnitById(subjectId, unitId);
  if (!unit) return null;
  const idx = unit.lessons.findIndex((l) => l.id === lessonId);
  if (idx === -1) return null;
  return {
    unit,
    lesson: unit.lessons[idx],
    prevLesson: idx > 0 ? unit.lessons[idx - 1] : null,
    nextLesson: idx < unit.lessons.length - 1 ? unit.lessons[idx + 1] : null,
  };
}

export function getAllSubjectsSummary(): SubjectSummary[] {
  const ids = getAllSubjectIds();
  const list: SubjectSummary[] = [];
  for (const id of ids) {
    const meta = getSubjectMeta(id);
    if (!meta) continue;
    const units = getSubjectUnits(id);
    const lessonCount = units.reduce((acc, u) => acc + u.lessons.length, 0);
    const questionCount = units.reduce((acc, u) => acc + u.questions.length, 0);
    const videoCount = units.reduce(
      (acc, u) => acc + u.lessons.filter((l) => l.hasVideo).length,
      0
    );
    list.push({
      ...meta,
      unitCount: units.length,
      lessonCount,
      questionCount,
      videoCount,
    });
  }
  return list.sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
}
