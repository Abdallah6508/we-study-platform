import type { TrackId } from "@/types/curriculum";

export interface IndexedCommand {
  label: string;
  code: string;
  noteAr: string;
}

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
  sourceType: "lesson_section" | "key_term" | "question";
  title: string;
  term?: string;
  qPrompt?: string;
  qAnswer?: string;
  qType?: string;
  tpkCode?: string;
  excerptAr?: string;
  excerptEn?: string;
  keyPoints?: string[];
  commands?: IndexedCommand[];
  tableSummary?: string[];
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

type TutorIntent =
  | "why_question"
  | "compare"
  | "command"
  | "define"
  | "practice_example"
  | "summarize"
  | "general";

const STOPWORDS = new Set([
  "في", "من", "على", "الى", "إلى", "عن", "مع", "هل", "ما", "ماذا", "كيف",
  "لماذا", "ليه", "ايه", "إيه", "هو", "هي", "هم", "ده", "دي", "دول", "اللي",
  "الذي", "التي", "او", "أو", "و", "ان", "أن", "إن", "كان", "تكون", "يكون",
  "عشان", "علشان", "يعني", "بسيط", "بسيطة", "ببساطة", "ببساطه", "اشرح", "اشرحلي",
  "اشرحها", "اشرحهالي", "قولي", "ممكن", "عايز", "اعرف", "الفرق", "بين", "تعريف",
  "معنى", "معني", "قارن", "سؤال", "السؤال", "اجابة", "اجابه", "الاجابة", "الاجابه",
  "الصحيحة", "الصحيحه", "كده", "كدا", "الكتاب", "المنهج", "نقطة", "نقطه", "اكتر",
  "أكتر", "مثال", "امثلة", "لخص", "لخصلي", "لخصهالي", "ملخص", "نقط", "باختصار",
  "هاتلي", "اديني", "عليها", "عليه", "فيها", "فيه", "what", "is", "the", "a",
  "an", "of", "to", "in", "for", "and", "or", "how", "why", "explain", "define",
  "are", "do", "does", "difference", "between", "about", "compare", "which",
  "following", "best", "describes", "true", "false", "correct", "answer",
]);

// Bilingual Arabic <-> English WE Grade 3 curriculum concept bridge
const BILINGUAL_EXPANSIONS: [string, string[]][] = [
  ["جدار ناري", ["firewall", "stateful", "stateless", "ngfw"]],
  ["جدران ناريه", ["firewall", "stateful", "ngfw"]],
  ["منع التسلل", ["ips", "intrusion", "prevention"]],
  ["كشف التسلل", ["ids", "intrusion", "detection"]],
  ["بروكسي", ["proxy", "server"]],
  ["تشفير متماثل", ["symmetric", "encryption", "aes", "des"]],
  ["تشفير غير متماثل", ["asymmetric", "encryption", "rsa", "public", "private"]],
  ["تشفير", ["encryption", "cryptography", "cipher", "aes", "rsa"]],
  ["فك التشفير", ["decryption", "ciphertext", "plaintext"]],
  ["برامج خبيثه", ["malware", "virus", "worm", "trojan", "ransomware"]],
  ["برمجيات خبيثه", ["malware", "ransomware", "spyware", "trojan"]],
  ["فيديه", ["ransomware"]],
  ["فديه", ["ransomware"]],
  ["تصيد", ["phishing", "social", "engineering"]],
  ["هندسه اجتماعيه", ["social", "engineering", "phishing"]],
  ["اختراق اخلاقي", ["ethical", "hacking", "white", "hat"]],
  ["مثلث الامان", ["cia", "triad", "confidentiality", "integrity", "availability"]],
  ["سريه", ["confidentiality", "encryption"]],
  ["توافر", ["availability"]],
  ["سلامه البيانات", ["integrity", "hash", "checksum"]],
  ["تدقيق امني", ["audit", "internal", "external", "compliance"]],
  ["تامين المنفذ", ["port-security", "port", "security", "sticky", "err-disabled"]],
  ["امن المنفذ", ["port-security", "port", "security", "sticky", "violation"]],
  ["تسميم", ["poisoning", "arp", "dai", "spoofing"]],
  ["استطلاع سلبي", ["passive", "reconnaissance", "osint", "whois", "dns"]],
  ["استطلاع نشط", ["active", "reconnaissance", "nmap", "probe"]],
  ["فحص الثغرات", ["vulnerability", "scan", "scanner", "cve", "cvss", "cwe"]],
  ["فحص المنافذ", ["port", "scan", "nmap", "syn", "udp"]],
  ["تنصت", ["sniffing", "wireshark", "passive"]],
  ["مصادقه", ["authentication", "aaa", "802.1x", "radius", "tacacs"]],
  ["تفويض", ["authorization", "aaa"]],
  ["محاسبه", ["accounting", "aaa"]],
  ["شبكه خاصه افتراضيه", ["vpn", "ipsec", "tunnel", "site-to-site", "remote"]],
  ["ترجمه العناوين", ["nat", "pat", "static", "dynamic", "inside", "outside"]],
  ["ميكروتيك", ["mikrotik", "routeros", "winbox"]],
  ["محاكاه افتراضيه", ["virtualization", "hypervisor", "type", "vm"]],
  ["حوسبه سحابيه", ["cloud", "computing", "iaas", "paas", "saas", "azure"]],
  ["سحابه", ["cloud", "azure", "iaas", "paas", "saas"]],
  ["اتمته الشبكات", ["automation", "api", "rest", "restful", "python", "controller"]],
  ["فيض مغناطيسي", ["magnetic", "flux", "weber", "tesla"]],
  ["كثافه الفيض", ["magnetic", "flux", "density", "tesla"]],
  ["حث كهرومغناطيسي", ["electromagnetic", "induction", "faraday", "lenz"]],
  ["قاعده لنز", ["lenz", "law", "induction"]],
  ["حث ذاتي", ["self-induction", "inductance", "henry"]],
  ["حث متبادل", ["mutual", "induction"]],
  ["جسم اسود", ["black", "body", "radiation", "planck", "wien"]],
  ["انبعاث حراري", ["thermionic", "emission", "crt"]],
  ["تاثير كهروضوئي", ["photoelectric", "effect", "einstein", "photon"]],
  ["اشباه الموصلات", ["semiconductors", "silicon", "doping", "diode", "p-n"]],
  ["وصله ثنائيه", ["diode", "p-n", "junction", "forward", "reverse"]],
  ["مشتقات", ["derivative", "derivatives", "differentiation"]],
  ["نقط حرجه", ["critical", "points"]],
  ["عظمي وصغري", ["maximum", "minimum", "local"]],
  ["تباديل", ["permutations"]],
  ["توافيق", ["combinations"]],
  ["ذات الحدين", ["binomial", "theorem"]],
  ["تكامل بالتجزيء", ["integration", "parts"]],
  ["تكامل", ["integral", "integration", "indefinite", "definite"]],
  ["نزعه مركزيه", ["central", "tendency", "mean", "median", "mode"]],
  ["تشتت", ["dispersion", "variation", "variance", "standard", "deviation"]],
  ["احتمال", ["probability"]],
  ["مبني للمجهول", ["passive", "voice"]],
  ["كلام غير مباشر", ["reported", "speech", "questions"]],
  ["مضارع تام", ["present", "perfect"]],
  ["ماضي تام", ["past", "perfect"]],
  ["سببيه", ["causative", "have", "get", "make"]],
  ["سؤال مذيل", ["question", "tags"]],
];

function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/[^a-z0-9\u0621-\u064A\s\-/+_.]/g, " ");
}

function tokenize(input: string, expandBilingual = false): string[] {
  const norm = normalizeText(input);
  const raw = norm.split(/\s+/).filter((t) => t.length >= 2);
  const tokens: string[] = [];

  for (const t of raw) {
    if (STOPWORDS.has(t)) continue;
    tokens.push(t);
    if (t.startsWith("ال") && t.length > 4) {
      const bare = t.slice(2);
      if (!STOPWORDS.has(bare)) tokens.push(bare);
    }
    if (/[\/\-_]/.test(t)) {
      for (const part of t.split(/[\/\-_]+/)) {
        if (part.length >= 2 && !STOPWORDS.has(part)) tokens.push(part);
      }
    }
  }

  if (expandBilingual) {
    for (const [arPhrase, enTerms] of BILINGUAL_EXPANSIONS) {
      if (norm.includes(arPhrase)) {
        for (const en of enTerms) {
          tokens.push(en);
        }
      }
    }
  }

  return tokens;
}

interface PreparedDoc {
  doc: ClientSearchDoc;
  tf: Map<string, number>;
  length: number;
  titleNorm: string;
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
    const searchable = [
      doc.title,
      doc.term || "",
      doc.unitTitleAr,
      doc.lessonTitleAr || "",
      doc.qPrompt || "",
      doc.qAnswer || "",
      doc.body,
    ].join(" ");
    const tokens = tokenize(searchable, false);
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
      titleNorm: normalizeText(`${doc.title} ${doc.term || ""} ${doc.qPrompt || ""}`),
      haystackNorm: normalizeText(
        `${doc.title} ${doc.term || ""} ${doc.qPrompt || ""} ${doc.excerptAr || ""} ${doc.excerptEn || ""}`
      ),
    });
  }

  cachedIndex = {
    docs,
    df,
    avgLen: docs.length > 0 ? totalLen / docs.length : 1,
  };
  return cachedIndex;
}

interface ParsedUserQuery {
  raw: string;
  cleanQuery: string;
  intent: TutorIntent;
  unitHint?: number;
  compareTerms?: [string, string];
  extractedQuestion?: string;
  extractedAnswer?: string;
  isFollowUp: boolean;
}

function parseUserQuery(raw: string, previousTopic?: string): ParsedUserQuery {
  const trimmed = raw.trim();
  const norm = normalizeText(trimmed);

  // Detect unit hint like "Unit 17" or "الوحدة 18"
  const unitMatch = trimmed.match(/(?:unit|وحده|وحدة)\s*(\d{1,2})/i);
  const unitHint = unitMatch ? Number(unitMatch[1]) : undefined;

  // Detect structured "Ask Bot Why" prompt coming from QuizEngine
  const qLineMatch = trimmed.match(/السؤال:\s*([^\n]+)/);
  const aLineMatch = trimmed.match(/الإجابة الصحيحة:\s*([^\n]+)/);
  if (qLineMatch) {
    const extractedQuestion = qLineMatch[1].trim();
    const extractedAnswer = aLineMatch?.[1]?.trim();
    return {
      raw: trimmed,
      cleanQuery: `${extractedQuestion} ${extractedAnswer || ""}`.trim(),
      intent: "why_question",
      unitHint,
      extractedQuestion,
      extractedAnswer,
      isFollowUp: false,
    };
  }

  // Detect short follow-up requests ("لخصهالي في نقط", "هاتلي سؤال من البنك عليها", "اديني مثال", "إيه الأوامر؟")
  const tokensOnly = tokenize(trimmed, true);
  const isShortFollowUp =
    Boolean(previousTopic && previousTopic.trim()) &&
    (tokensOnly.length <= 2 ||
      /^(لخص|ملخص|هاتلي|اديني|اشرحها|اشرحهالي|ايه الاوامر|اوامر|سؤال|مثال|امثله|في \d)/.test(
        norm
      ));

  let effectiveQuery = trimmed;
  if (isShortFollowUp && previousTopic) {
    effectiveQuery = `${previousTopic} ${trimmed}`;
  }

  // Detect Compare intent: "الفرق بين X وY" / "الفرق بين X و Y" / "قارن بين X و Y" / "X vs Y"
  const comparePatterns = [
    /(?:الفرق\s+بين|قارن\s+بين|مقارن[هة]\s+بين)\s+(.+?)\s+(?:وبين\s+|مقابل\s+|ضد\s+|و(?=\s|ال|[أإآا-يa-zA-Z]))\s*(.+?)(?:[؟?!.]|$)/i,
    /(?:compare(?:\s+between)?|difference\s+between)\s+(.+?)\s+(?:and|vs\.?|versus)\s+(.+?)(?:[؟?!.]|$)/i,
    /(.+?)\s+(?:vs\.?|versus)\s+(.+?)(?:[؟?!.]|$)/i,
  ];
  for (const re of comparePatterns) {
    const m = trimmed.match(re);
    if (m && m[1].trim().length >= 2 && m[2].trim().length >= 2) {
      return {
        raw: trimmed,
        cleanQuery: effectiveQuery,
        intent: "compare",
        unitHint,
        compareTerms: [m[1].trim(), m[2].trim()],
        isFollowUp: false,
      };
    }
  }

  // Detect other intents
  if (
    /(هاتلي\s+سؤال|سؤال\s+من\s+البنك|اسئله\s+علي|اختبرني|امتحان\s+علي|اديني\s+سؤال)/.test(
      norm
    )
  ) {
    return {
      raw: trimmed,
      cleanQuery: effectiveQuery,
      intent: "practice_example",
      unitHint,
      isFollowUp: isShortFollowUp,
    };
  }

  if (/(لخص|ملخص|في\s*\d+\s*نقط|باختصار|الخلاصه)/.test(norm)) {
    return {
      raw: trimmed,
      cleanQuery: effectiveQuery,
      intent: "summarize",
      unitHint,
      isFollowUp: isShortFollowUp,
    };
  }

  if (
    /(ليه\s+الاجاب|ليش\s+الاجاب|مش\s+فاهم\s+(?:ليه|السؤال)|علل|بم\s+تفسر|why\s+is|why\s+does|why\s+are)/.test(
      norm
    )
  ) {
    return {
      raw: trimmed,
      cleanQuery: effectiveQuery,
      intent: "why_question",
      unitHint,
      isFollowUp: isShortFollowUp,
    };
  }

  if (
    /(امر|اوامر|الاوامر|خطوات|ازاي\s+اعمل|كيف\s+اضبط|اعدادات|قانون|قوانين|معادله|command|configure|config|syntax|formula)/.test(
      norm
    )
  ) {
    return {
      raw: trimmed,
      cleanQuery: effectiveQuery,
      intent: "command",
      unitHint,
      isFollowUp: isShortFollowUp,
    };
  }

  if (
    /(يعني\s+ايه|ايه\s+هو|ايه\s+هي|تعريف|ما\s+هو|ما\s+هي|ما\s+معني|معني|what\s+is|what\s+are|define|meaning\s+of)/.test(
      norm
    )
  ) {
    return {
      raw: trimmed,
      cleanQuery: effectiveQuery,
      intent: "define",
      unitHint,
      isFollowUp: isShortFollowUp,
    };
  }

  return {
    raw: trimmed,
    cleanQuery: effectiveQuery,
    intent: "general",
    unitHint,
    isFollowUp: isShortFollowUp,
  };
}

function searchIndex(
  index: { docs: PreparedDoc[]; df: Map<string, number>; avgLen: number },
  query: string,
  opts: {
    subjectId?: string;
    track?: TrackId | null;
    unitHint?: number;
    intent: TutorIntent;
    onlyTypes?: ClientSearchDoc["sourceType"][];
    limit?: number;
  }
): { doc: ClientSearchDoc; score: number; matchedTerms: number }[] {
  const qTokens = Array.from(new Set(tokenize(query, true)));
  if (qTokens.length === 0) return [];
  const normQ = normalizeText(query).trim();

  const k1 = 1.5;
  const b = 0.72;
  const N = index.docs.length;
  const scored: { doc: ClientSearchDoc; score: number; matchedTerms: number }[] = [];

  for (const item of index.docs) {
    if (opts.subjectId) {
      if (item.doc.subjectId !== opts.subjectId) continue;
    } else if (opts.track) {
      if (item.doc.track !== "common" && item.doc.track !== opts.track) continue;
    }
    if (opts.onlyTypes && !opts.onlyTypes.includes(item.doc.sourceType)) continue;

    let score = 0;
    let matchedTerms = 0;
    for (const qt of qTokens) {
      const tf = item.tf.get(qt) || 0;
      if (tf === 0) continue;
      matchedTerms++;
      const df = index.df.get(qt) || 0;
      const idf = Math.log(1 + (N - df + 0.5) / (df + 0.5));
      score +=
        idf *
        ((tf * (k1 + 1)) /
          (tf + k1 * (1 - b + b * (item.length / index.avgLen))));
    }
    if (score <= 0) continue;

    // Intent-aware type weighting
    if (opts.intent === "why_question" || opts.intent === "practice_example") {
      if (item.doc.sourceType === "question") score *= 1.45;
      else if (item.doc.sourceType === "lesson_section") score *= 1.15;
    } else if (opts.intent === "define") {
      if (item.doc.sourceType === "key_term") score *= 1.55;
      else if (item.doc.sourceType === "lesson_section") score *= 1.25;
      else score *= 0.9;
    } else if (opts.intent === "command") {
      if (item.doc.sourceType === "lesson_section" && item.doc.commands?.length) {
        score *= 1.65;
      } else if (item.doc.sourceType === "question") {
        score *= 1.15;
      }
    } else {
      if (item.doc.sourceType === "key_term") score *= 1.28;
      else if (item.doc.sourceType === "lesson_section") score *= 1.2;
      else score *= 0.95;
    }

    if (opts.unitHint && item.doc.unitNumber === opts.unitHint) {
      score *= 1.35;
    }

    if (matchedTerms > 1) {
      score *= 1 + 0.42 * (matchedTerms - 1) + 0.12 * matchedTerms * matchedTerms;
    }

    // Extra boost when query tokens appear directly in title / term / question prompt
    let titleHits = 0;
    for (const qt of qTokens) {
      if (item.titleNorm.includes(qt)) titleHits++;
    }
    if (titleHits > 0) {
      score *= 1 + 0.35 * titleHits;
    }

    if (normQ.length >= 4 && normQ.length <= 80 && item.haystackNorm.includes(normQ)) {
      score *= 1.75;
    }

    scored.push({ doc: item.doc, score, matchedTerms });
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, opts.limit || 18);
}

/**
 * Extract ONLY the most relevant sentences from an Arabic explanation paragraph
 * so the tutor answers directly instead of dumping an entire textbook page!
 */
function pickRelevantSentences(
  text: string | undefined,
  queryTokens: string[],
  maxSentences = 3
): string[] {
  if (!text) return [];
  const rawSents = text
    .split(/(?<=[.!؟\n])\s+/)
    .map((s) => s.replace(/\s+/g, " ").trim())
    .filter((s) => s.length >= 18);

  if (rawSents.length <= maxSentences) return rawSents;

  const qSet = new Set(queryTokens);
  const scored = rawSents.map((sent, idx) => {
    const sToks = tokenize(sent, false);
    let hits = 0;
    for (const st of sToks) {
      if (qSet.has(st)) hits++;
    }
    // Slight preference for lead sentence if tie
    const tieBonus = idx === 0 ? 0.35 : 0;
    return { sent, idx, score: hits + tieBonus };
  });

  scored.sort((a, b) => b.score - a.score || a.idx - b.idx);
  const picked = scored.slice(0, maxSentences).sort((a, b) => a.idx - b.idx);
  return picked.map((p) => p.sent);
}

function pickRelevantPoints(
  points: string[] | undefined,
  queryTokens: string[],
  maxPoints = 4
): string[] {
  if (!points || points.length === 0) return [];
  if (points.length <= maxPoints) return points;
  const qSet = new Set(queryTokens);
  const scored = points.map((pt, idx) => {
    const sToks = tokenize(pt, false);
    let hits = 0;
    for (const st of sToks) {
      if (qSet.has(st)) hits++;
    }
    return { pt, idx, score: hits };
  });
  scored.sort((a, b) => b.score - a.score || a.idx - b.idx);
  return scored
    .slice(0, maxPoints)
    .sort((a, b) => a.idx - b.idx)
    .map((x) => x.pt);
}

function formatCommandsSection(
  sections: ClientSearchDoc[],
  queryTokens: string[]
): string[] {
  const cmds: IndexedCommand[] = [];
  for (const s of sections) {
    for (const c of s.commands || []) {
      cmds.push(c);
    }
  }
  if (cmds.length === 0) return [];

  const qSet = new Set(queryTokens);
  const ranked = cmds
    .map((c) => {
      const toks = tokenize(`${c.label} ${c.code} ${c.noteAr}`, false);
      const hits = toks.filter((t) => qSet.has(t)).length;
      return { c, hits };
    })
    .sort((a, b) => b.hits - a.hits);

  const chosen = ranked.slice(0, 2).map((r) => r.c);
  const out: string[] = ["💻 **الأوامر / القوانين المرتبطة من الكتاب:**"];
  for (const c of chosen) {
    const codeLines = c.code
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    const preview = codeLines.slice(0, 4).join("  |  ");
    out.push(`• **${c.label}:** \`${preview}\``);
    if (c.noteAr) out.push(`  ${c.noteAr}`);
  }
  return out;
}

function synthesizeOfflineTutorAnswer(
  parsed: ParsedUserQuery,
  index: { docs: PreparedDoc[]; df: Map<string, number>; avgLen: number },
  subjectId?: string,
  track?: TrackId | null
): { answer: string; sources: ClientTutorSource[] } {
  const qTokens = Array.from(new Set(tokenize(parsed.cleanQuery, true)));

  const topAll = searchIndex(index, parsed.cleanQuery, {
    subjectId,
    track,
    unitHint: parsed.unitHint,
    intent: parsed.intent,
    limit: 24,
  });

  if (topAll.length === 0) {
    return {
      sources: [],
      answer: `ملقتش شرح مطابق مباشرة لسؤالك ("${parsed.raw}") جوه كتب المنهج الحالية.\n\nجرّب تكتب اسم الدرس أو المصطلح زي ما هو في الكتاب (مثلاً: \`SSH\`، \`DAI\`، \`NAT\`، \`Hypervisor\`، \`قانون فاراداي\`، \`التكامل بالتجزيء\`).`,
    };
  }

  const topQuestions = topAll
    .filter((x) => x.doc.sourceType === "question")
    .map((x) => x.doc);
  const topTerms = topAll
    .filter((x) => x.doc.sourceType === "key_term")
    .map((x) => x.doc);
  const topSections = topAll
    .filter((x) => x.doc.sourceType === "lesson_section")
    .map((x) => x.doc);

  const lines: string[] = [];

  // ==================== INTENT 1: WHY QUESTION ====================
  if (parsed.intent === "why_question") {
    const matchedQ = topQuestions[0];
    // Pick the highest BM25-ranked lesson section directly so topic always matches the question's actual concept
    const mainSec = topSections[0];

    if (matchedQ) {
      lines.push("🎯 **ليه الإجابة دي هي الصح؟ (الشرح من الكتاب):**");
      lines.push(matchedQ.excerptAr || "");
      lines.push("");
      if (matchedQ.qAnswer) {
        lines.push(`✅ **الإجابة المعتمدة:** ${matchedQ.qAnswer}`);
        lines.push("");
      }
    } else if (parsed.extractedAnswer) {
      lines.push(`✅ **الإجابة الصحيحة:** ${parsed.extractedAnswer}`);
      lines.push("");
    }

    if (mainSec) {
      lines.push(
        `📖 **توضيح أكتر من شرح الدرس (${mainSec.lessonTitleAr || mainSec.title} — Unit ${mainSec.unitNumber}${mainSec.page ? ` • ص ${mainSec.page}` : ""}):**`
      );
      const sents = pickRelevantSentences(mainSec.excerptAr, qTokens, 2);
      for (const s of sents) lines.push(s);

      const pts = pickRelevantPoints(mainSec.keyPoints, qTokens, 3);
      if (pts.length > 0) {
        lines.push("");
        lines.push("🔑 **نقاط تثبّت بيها الفكرة:**");
        for (const p of pts) lines.push(`• ${p}`);
      }

      const cmdLines = formatCommandsSection([mainSec], qTokens);
      if (cmdLines.length > 0) {
        lines.push("");
        lines.push(...cmdLines);
      }
    } else if (topTerms[0]) {
      lines.push(`📘 **مفهوم مرتبط (${topTerms[0].term || topTerms[0].title}):**`);
      lines.push(topTerms[0].excerptAr || "");
    }
  }

  // ==================== INTENT 2: COMPARE ====================
  else if (parsed.intent === "compare" && parsed.compareTerms) {
    const [termA, termB] = parsed.compareTerms;

    // Look for an explicit Compare question in the Question Bank first
    const compareQ = topQuestions.find(
      (q) =>
        /compare|difference|الفرق|قارن/i.test(q.qPrompt || "") &&
        tokenize(q.body, false).some((t) =>
          tokenize(termA, true).includes(t)
        ) &&
        tokenize(q.body, false).some((t) =>
          tokenize(termB, true).includes(t)
        )
    );

    const hitsA = searchIndex(index, termA, {
      subjectId,
      track,
      unitHint: parsed.unitHint,
      intent: "define",
      onlyTypes: ["key_term", "lesson_section"],
      limit: 4,
    });
    const hitsB = searchIndex(index, termB, {
      subjectId,
      track,
      unitHint: parsed.unitHint,
      intent: "define",
      onlyTypes: ["key_term", "lesson_section"],
      limit: 4,
    });

    lines.push(`⚖️ **الفرق بين (${termA}) و (${termB}) من الكتاب:**`);
    lines.push("");

    if (compareQ) {
      lines.push("🎯 **الخلاصة المباشرة للامتحان:**");
      lines.push(compareQ.excerptAr || "");
      if (compareQ.qAnswer && compareQ.qAnswer.length > 12) {
        lines.push(`> النص الإنجليزي النموذجي: ${compareQ.qAnswer}`);
      }
      lines.push("");
    }

    const bestA = hitsA[0]?.doc;
    const bestB = hitsB[0]?.doc;
    if (bestA) {
      const aDesc =
        bestA.sourceType === "key_term"
          ? bestA.excerptAr
          : pickRelevantSentences(bestA.excerptAr, tokenize(termA, true), 2).join(" ");
      lines.push(`📌 **أولاً — ${termA}:**`);
      lines.push(aDesc || bestA.excerptEn || "");
      lines.push("");
    }
    if (bestB && bestB.id !== bestA?.id) {
      const bDesc =
        bestB.sourceType === "key_term"
          ? bestB.excerptAr
          : pickRelevantSentences(bestB.excerptAr, tokenize(termB, true), 2).join(" ");
      lines.push(`📌 **ثانياً — ${termB}:**`);
      lines.push(bDesc || bestB.excerptEn || "");
      lines.push("");
    }

    // Add comparison table rows if any matched section has a table
    const tableSec = topSections.find((s) => (s.tableSummary?.length || 0) > 0);
    if (tableSec && !compareQ) {
      lines.push("📋 **نقاط المقارنة من جدول الكتاب:**");
      for (const row of (tableSec.tableSummary || []).slice(0, 4)) {
        lines.push(`• ${row}`);
      }
    }
  }

  // ==================== INTENT 3: COMMAND / FORMULA / HOW-TO ====================
  else if (parsed.intent === "command") {
    const cmdSections = topSections.filter((s) => (s.commands?.length || 0) > 0);
    const mainSec = cmdSections[0] || topSections[0];

    if (cmdSections.length > 0) {
      lines.push(...formatCommandsSection(cmdSections.slice(0, 2), qTokens));
      lines.push("");
    }
    if (mainSec) {
      lines.push("💡 **الشرح والخطوات من الدرس:**");
      const sents = pickRelevantSentences(mainSec.excerptAr, qTokens, 2);
      for (const s of sents) lines.push(s);
      const pts = pickRelevantPoints(mainSec.keyPoints, qTokens, 3);
      if (pts.length > 0) {
        lines.push("");
        lines.push("🔑 **ملاحظات مهمة:**");
        for (const p of pts) lines.push(`• ${p}`);
      }
    }
    if (topQuestions[0]) {
      lines.push("");
      lines.push("🎯 **سؤال تطبيقي من بنك الأسئلة:**");
      lines.push(`• **السؤال:** ${topQuestions[0].qPrompt}`);
      lines.push(`• **الإجابة:** \`${topQuestions[0].qAnswer}\``);
      lines.push(`• **ليه؟** ${topQuestions[0].excerptAr}`);
    }
  }

  // ==================== INTENT 4: PRACTICE / QUESTION BANK EXAMPLES ====================
  else if (parsed.intent === "practice_example") {
    const qs = topQuestions.slice(0, 3);
    if (qs.length > 0) {
      lines.push("🎯 **أسئلة حقيقية من بنك الأسئلة على النقطة دي مع الشرح:**");
      lines.push("");
      qs.forEach((q, i) => {
        lines.push(`**${i + 1}) ${q.qPrompt}**`);
        lines.push(`• **الإجابة الصحيحة:** ${q.qAnswer}`);
        lines.push(`• **ليه الإجابة كده؟** ${q.excerptAr}`);
        lines.push("");
      });
    } else if (topSections[0]) {
      lines.push("💡 **أهم النقاط المتوقعة في الامتحان من الدرس:**");
      for (const p of pickRelevantPoints(topSections[0].keyPoints, qTokens, 4)) {
        lines.push(`• ${p}`);
      }
    }
  }

  // ==================== INTENT 5: SUMMARIZE ====================
  else if (parsed.intent === "summarize") {
    const mainSec = topSections[0];
    const mainTerm = topTerms[0];
    lines.push("⚡ **الخلاصة السريعة من الكتاب:**");
    lines.push("");
    if (mainTerm) {
      lines.push(`• **التعريف (${mainTerm.term || mainTerm.title}):** ${mainTerm.excerptAr}`);
    }
    if (mainSec) {
      const pts = pickRelevantPoints(mainSec.keyPoints, qTokens, 4);
      if (pts.length > 0) {
        for (const p of pts) lines.push(`• ${p}`);
      } else {
        for (const s of pickRelevantSentences(mainSec.excerptAr, qTokens, 3)) {
          lines.push(`• ${s}`);
        }
      }
    }
    if (topQuestions[0]) {
      lines.push("");
      lines.push(`🎯 **نقطة امتحان مهمة:** ${topQuestions[0].excerptAr}`);
    }
  }

  // ==================== INTENT 6: DEFINE / GENERAL ====================
  else {
    const mainTerm = topTerms[0];
    const mainSec = topSections[0];
    const relatedQ = topQuestions[0];

    if (mainTerm) {
      lines.push(`📘 **المعنى ببساطة (${mainTerm.term || mainTerm.title}):**`);
      lines.push(mainTerm.excerptAr || "");
      if (mainTerm.excerptEn) {
        lines.push(`> بالتعريف الإنجليزي: ${mainTerm.excerptEn}`);
      }
      lines.push("");
    }

    if (mainSec) {
      const sents = pickRelevantSentences(mainSec.excerptAr, qTokens, mainTerm ? 2 : 3);
      if (sents.length > 0) {
        lines.push(
          mainTerm
            ? `📖 **الشرح بالتفصيل من الدرس (${mainSec.lessonTitleAr || mainSec.title}):**`
            : `💡 **الشرح المبسط (${mainSec.title}):**`
        );
        for (const s of sents) lines.push(s);
        lines.push("");
      }

      const pts = pickRelevantPoints(mainSec.keyPoints, qTokens, 4);
      if (pts.length > 0) {
        lines.push("🔑 **أهم النقاط اللي تفهمها وتحفظها:**");
        for (const p of pts) lines.push(`• ${p}`);
        lines.push("");
      }

      const cmdLines = formatCommandsSection([mainSec], qTokens);
      if (cmdLines.length > 0) {
        lines.push(...cmdLines);
        lines.push("");
      }
    }

    if (relatedQ) {
      lines.push("🎯 **مثال من بنك الأسئلة على النقطة دي:**");
      lines.push(`• **السؤال:** ${relatedQ.qPrompt}`);
      lines.push(`• **الإجابة:** ${relatedQ.qAnswer}`);
      lines.push(`• **ليه الإجابة كده؟** ${relatedQ.excerptAr}`);
    }
  }

  // Deduplicate clean clickable textbook sources (prioritize lesson sections & key terms for navigation)
  const navPool = [...topSections, ...topTerms, ...topQuestions];
  const dedupedSources: ClientTutorSource[] = [];
  const seenKeys = new Set<string>();
  for (const d of navPool) {
    const key = `${d.subjectId}_${d.unitNumber}_${d.lessonId || ""}_${d.page || ""}`;
    if (seenKeys.has(key)) continue;
    seenKeys.add(key);
    dedupedSources.push({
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
    });
    if (dedupedSources.length >= 4) break;
  }

  return {
    answer: lines.join("\n").replace(/\n{3,}/g, "\n\n").trim(),
    sources: dedupedSources,
  };
}

export async function runClientTutorQuery({
  question,
  subjectId,
  track,
  apiKey,
  basePath = "",
  previousTopic,
}: {
  question: string;
  subjectId?: string;
  track?: TrackId | null;
  apiKey?: string;
  basePath?: string;
  previousTopic?: string;
}): Promise<{
  answer: string;
  mode: string;
  warning?: string;
  sources: ClientTutorSource[];
}> {
  const index = await loadIndex(basePath);
  const parsed = parseUserQuery(question, previousTopic);

  const offline = synthesizeOfflineTutorAnswer(parsed, index, subjectId, track);
  if (offline.sources.length === 0) {
    return { mode: "offline", answer: offline.answer, sources: [] };
  }

  // Optional direct browser Gemini API call if user provided their own free key
  if (apiKey && apiKey.trim()) {
    try {
      const topRich = searchIndex(index, parsed.cleanQuery, {
        subjectId,
        track,
        unitHint: parsed.unitHint,
        intent: parsed.intent,
        limit: 8,
      }).slice(0, 6);

      const contextText = topRich
        .map((item, idx) => {
          const d = item.doc;
          const parts = [
            `[مصدر ${idx + 1} | Unit ${d.unitNumber}${d.page ? ` ص ${d.page}` : ""} | ${d.sourceType} | ${d.title}]`,
          ];
          if (d.qPrompt) parts.push(`السؤال في البنك: ${d.qPrompt}`);
          if (d.qAnswer) parts.push(`الإجابة المعتمدة: ${d.qAnswer}`);
          if (d.excerptAr) parts.push(`الشرح العربي: ${d.excerptAr}`);
          if (d.keyPoints?.length) parts.push(`نقاط مهمة: ${d.keyPoints.join(" | ")}`);
          if (d.commands?.length) {
            parts.push(
              `أوامر/قوانين: ${d.commands.map((c) => `${c.label}: ${c.code} (${c.noteAr})`).join(" | ")}`
            );
          }
          if (d.excerptEn) parts.push(`نص الكتاب: ${d.excerptEn}`);
          return parts.join("\n");
        })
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
                  text: "أنت مدرس شاطر وصبور لطلاب الصف الثالث بمدارس WE للتكنولوجيا التطبيقية. لا تنسخ نص الكتاب كما هو أبداً! اشرح للطالب بأسلوبك البسيط بالعربية المصرية مع الحفاظ على المصطلحات والأوامر الإنجليزية كما هي، واشرح السبب خطوة بخطوة ('ليه الإجابة كده')، واستخدم نقاطاً مرتبة، والتزم 100% فقط بالمعلومات الموجودة في المصادر المرفقة دون أي إضافة من خارج المنهج.",
                },
              ],
            },
            contents: [
              {
                role: "user",
                parts: [
                  {
                    text: `المصادر الرسمية من الكتاب وبنك الأسئلة:\n${contextText}\n\nسؤال الطالب: ${parsed.raw}`,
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
          return { mode: "gemini", answer: text, sources: offline.sources };
        }
      }
    } catch {
      // Fall back cleanly to our trained offline synthesizer
    }
  }

  return {
    mode: "offline",
    answer: offline.answer,
    sources: offline.sources,
  };
}
