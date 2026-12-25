import type { TrackId } from "@/types/curriculum";

export interface ClientSearchDoc {
  id: string;
  subjectId: string;
  track: string;
  unitNumber: number;
  unitId: string;
  unitTitleAr: string;
  lessonId?: string;
  lessonTitleAr?: string;
  page?: number;
  sourceType: "lesson_section" | "key_term";
  title: string;
  excerptAr?: string;
  excerptEn?: string;
  body: string;
}

export interface ClientTutorSource {
  id: string;
  subjectId: string;
  unitNumber: number;
  unitId: string;
  unitTitleAr: string;
  lessonId?: string;
  lessonTitleAr?: string;
  page?: number;
  sourceType: string;
  title: string;
  excerptAr?: string;
  excerptEn?: string;
}

const STOPWORDS = new Set([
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
    .replace(/[\u064B-\u065F\u0670]/g, "")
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
    if (STOPWORDS.has(t)) continue;
    tokens.push(t);
    if (t.startsWith("ال") && t.length > 4) {
      tokens.push(t.slice(2));
    }
    if (/[\/\-_]/.test(t)) {
      for (const part of t.split(/[\/\-_]+/)) {
        if (part.length >= 2 && !STOPWORDS.has(part)) tokens.push(part);
      }
    }
  }
  return tokens;
}

interface PreparedDoc {
  doc: ClientSearchDoc;
  tf: Map<string, number>;
  length: number;
  haystackNorm: string;
}

let cachedIndex: {
  docs: PreparedDoc[];
  df: Map<string, number>;
  avgLen: number;
} | null = null;

async function loadIndex(basePath: string) {
  if (cachedIndex) return cachedIndex;
  const res = await fetch(`${basePath}/search-index.json`);
  if (!res.ok) throw new Error("Failed to load curriculum search index");
  const rawDocs = (await res.json()) as ClientSearchDoc[];

  const docs: PreparedDoc[] = [];
  const df = new Map<string, number>();
  let totalLen = 0;

  for (const doc of rawDocs) {
    const tokens = tokenize(`${doc.title} ${doc.unitTitleAr} ${doc.lessonTitleAr || ""} ${doc.body}`);
    if (tokens.length === 0) continue;
    const tf = new Map<string, number>();
    for (const t of tokens) tf.set(t, (tf.get(t) || 0) + 1);
    totalLen += tokens.length;
    for (const term of tf.keys()) {
      df.set(term, (df.get(term) || 0) + 1);
    }
    docs.push({
      doc,
      tf,
      length: tokens.length,
      haystackNorm: normalizeText(`${doc.title} ${doc.excerptAr || ""} ${doc.excerptEn || ""}`),
    });
  }

  cachedIndex = {
    docs,
    df,
    avgLen: docs.length > 0 ? totalLen / docs.length : 1,
  };
  return cachedIndex;
}

export async function runClientTutorQuery({
  question,
  subjectId,
  track,
  apiKey,
  basePath = "",
}: {
  question: string;
  subjectId?: string;
  track?: TrackId | null;
  apiKey?: string;
  basePath?: string;
}): Promise<{
  answer: string;
  mode: string;
  warning?: string;
  sources: ClientTutorSource[];
}> {
  const index = await loadIndex(basePath);
  const qTokens = Array.from(new Set(tokenize(question)));
  const normQ = normalizeText(question).trim();

  const k1 = 1.5;
  const b = 0.75;
  const N = index.docs.length;
  const scored: { doc: ClientSearchDoc; score: number }[] = [];

  for (const item of index.docs) {
    if (subjectId) {
      if (item.doc.subjectId !== subjectId) continue;
    } else if (track) {
      if (item.doc.track !== "common" && item.doc.track !== track) continue;
    }

    let score = 0;
    let matchedTerms = 0;
    for (const qt of qTokens) {
      const tf = item.tf.get(qt) || 0;
      if (tf === 0) continue;
      matchedTerms++;
      const df = index.df.get(qt) || 0;
      const idf = Math.log(1 + (N - df + 0.5) / (df + 0.5));
      score +=
        idf * ((tf * (k1 + 1)) / (tf + k1 * (1 - b + b * (item.length / index.avgLen))));
    }
    if (score <= 0) continue;

    if (item.doc.sourceType === "key_term") score *= 1.25;
    else score *= 1.15;

    if (matchedTerms > 1) {
      score *= 1 + 0.45 * (matchedTerms - 1) + 0.15 * matchedTerms * matchedTerms;
    }
    if (normQ.length >= 4 && item.haystackNorm.includes(normQ)) {
      score *= 1.8;
    }

    scored.push({ doc: item.doc, score });
  }

  scored.sort((a, b) => b.score - a.score);

  const deduped: ClientSearchDoc[] = [];
  const seen = new Set<string>();
  for (const s of scored) {
    const key = `${s.doc.subjectId}_${s.doc.unitNumber}_${s.doc.page}_${s.doc.title.slice(0, 30)}`;
    if (seen.has(key)) continue;
    seen.add(key);
    deduped.push(s.doc);
    if (deduped.length >= 6) break;
  }

  const sources: ClientTutorSource[] = deduped.map((d) => ({
    id: d.id,
    subjectId: d.subjectId,
    unitNumber: d.unitNumber,
    unitId: d.unitId,
    unitTitleAr: d.unitTitleAr,
    lessonId: d.lessonId,
    lessonTitleAr: d.lessonTitleAr,
    page: d.page,
    sourceType: d.sourceType,
    title: d.title,
    excerptAr: d.excerptAr,
    excerptEn: d.excerptEn,
  }));

  if (sources.length === 0) {
    return {
      mode: "offline",
      sources: [],
      answer: `ملقتش حاجة مطابقة مباشرة لسؤالك ("${question}") جوه كتب المنهج الحالية.\n\nجرّب تكتب المصطلح زي ما هو في الكتاب (مثلاً: SSH، NAT، Hypervisor، قانون العرض والطلب) أو تسأل باسم الوحدة أو الدرس.`,
    };
  }

  // Optional direct browser Gemini API call if user provided their own free key
  if (apiKey && apiKey.trim()) {
    try {
      const contextText = sources
        .slice(0, 5)
        .map(
          (s, idx) =>
            `[مصدر ${idx + 1} | Unit ${s.unitNumber}${s.page ? ` ص ${s.page}` : ""} | ${s.title}]\n${s.excerptAr || ""}\n${s.excerptEn || ""}`
        )
        .join("\n\n---\n\n");

      const resp = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
          apiKey.trim()
        )}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            systemInstruction: {
              parts: [
                {
                  text: "أنت مدرس مساعد ذكي لطلاب مدارس WE للتكنولوجيا التطبيقية. أجب بالعربية المصرية المبسطة مع الحفاظ على المصطلحات الإنجليزية، والتزم 100% فقط بالمصادر المرفقة من كتب المنهج دون أي معلومات خارجية.",
                },
              ],
            },
            contents: [
              {
                role: "user",
                parts: [
                  {
                    text: `المصادر الرسمية من الكتاب:\n${contextText}\n\nسؤال الطالب: ${question}`,
                  },
                ],
              },
            ],
          }),
        }
      );

      if (resp.ok) {
        const json = await resp.json();
        const text =
          json?.candidates?.[0]?.content?.parts
            ?.map((p: { text?: string }) => p.text || "")
            .join("")
            .trim() || "";
        if (text) {
          return { mode: "gemini", answer: text, sources };
        }
      }
    } catch {
      // Fall back cleanly to offline BM25 answer
    }
  }

  const lines: string[] = ["لقيتلك الإجابة مباشرة من كتب المنهج:", ""];
  for (const s of sources.slice(0, 3)) {
    lines.push(
      `**${s.title}** (Unit ${s.unitNumber}${s.page ? ` • صفحة ${s.page}` : ""})`
    );
    if (s.excerptAr) lines.push(s.excerptAr);
    if (s.excerptEn && !s.excerptAr) lines.push(s.excerptEn);
    else if (s.excerptEn) lines.push(`> النص من الكتاب: ${s.excerptEn.slice(0, 280)}`);
    lines.push("");
  }
  lines.push(
    "تقدر تضغط على أي مصدر تحت عشان تفتح الدرس وصفحة الكتاب الأصلية مباشرة."
  );

  return {
    mode: "offline",
    answer: lines.join("\n").trim(),
    sources,
  };
}
