export interface ShortAnswerGradeResult {
  isCorrect: boolean;
  score: number; // 0..100
  tier: "correct" | "partial" | "wrong" | "empty";
  matchedKeywords: string[];
  missingKeywords: string[];
  feedbackAr: string;
}

const EN_STOP_WORDS = new Set([
  "a", "an", "the", "is", "are", "was", "were", "be", "been", "being",
  "am", "to", "of", "in", "on", "at", "for", "from", "by", "with", "as",
  "about", "into", "through", "during", "before", "after", "above", "below",
  "between", "under", "over", "and", "or", "but", "if", "then", "else",
  "when", "where", "while", "that", "this", "these", "those", "it", "its",
  "they", "them", "their", "we", "us", "our", "you", "your", "he", "him",
  "his", "she", "her", "who", "whom", "which", "what", "whose", "how", "why",
  "can", "could", "will", "would", "shall", "should", "may", "might", "must",
  "do", "does", "did", "have", "has", "had", "also", "very", "just", "only",
  "such", "more", "most", "other", "some", "any", "each", "every", "both",
  "all", "many", "much", "than", "so", "too", "often", "always", "usually", "sometimes",
  "mostly", "mainly", "especially", "basically", "simply", "actually", "really",
  "use", "uses", "used", "using", "able", "exist", "exists", "existing", "existed",
  "called", "known", "know", "means", "mean", "refers", "refer", "stands", "stand",
  "because", "since", "therefore", "thus", "hence", "example", "examples", "like", "etc",
  "one", "else", "someone", "anyone", "everyone", "something", "anything", "people", "person",
  "keep", "keeps", "kept", "make", "makes", "made", "making", "help", "helps", "helped",
  "ensure", "ensures", "ensuring", "allow", "allows", "allowing",
  "provide", "provides", "providing", "stay", "stays", "become", "becomes",
  "give", "gives", "given", "take", "takes", "get", "gets", "need", "needs",
  "needed", "want", "wants", "wanted", "cause", "causes", "caused", "causing",
  "show", "shows", "shown", "involve", "involves", "involving", "include", "includes", "including",
  "contain", "contains", "consist", "consists",
  "special", "role", "important", "different", "various", "several", "main", "general",
  "certain", "good", "better", "best", "right", "proper", "properly", "well", "way", "ways",
  "thing", "things", "item", "items", "part", "parts", "kind", "kinds", "type", "types",
  "form", "forms", "area", "areas", "case", "cases", "level", "levels",
]);

const AR_STOP_WORDS = new Set([
  "في", "من", "الي", "علي", "عن", "مع", "او", "و", "ف", "ثم", "بل", "لكن",
  "ان", "انها", "انه", "انهم", "لان", "لانها", "لانه", "بسبب", "نظرا", "حيث",
  "التي", "الذي", "الذين", "اللاتي", "اللواتي", "هذا", "هذه", "ذلك", "تلك",
  "هؤلاء", "هو", "هي", "هم", "هن", "نحن", "انت", "انا", "كان", "كانت",
  "يكون", "تكون", "اصبح", "صار", "ليس", "ليست", "غير", "بين", "عند", "بعد",
  "قبل", "خلال", "حول", "تحت", "فوق", "امام", "خلف", "داخل", "خارج", "كل",
  "بعض", "اي", "ما", "ماذا", "كيف", "لماذا", "متي", "اين", "كم", "هل",
  "قد", "لقد", "سوف", "حتي", "منذ", "مما", "عبر", "نحو", "ضد", "وفق",
  "كما", "مثل", "مثلا", "اما", "فان", "وهو", "وهي", "وهم", "التي", "اليه",
  "عليها", "عليه", "فيها", "فيه", "منها", "منه", "لها", "له", "بها", "به",
  "عنها", "عنه", "جدا", "فقط", "اكثر", "اقل", "ايضا", "كذلك", "تعالي",
  "ولكن", "لكنها", "لكنه", "كلها", "كله", "جميعها", "جميعه", "اليوم", "غدا",
  "مرت", "يمر", "نفسه", "نفسها", "انما", "فقد", "وقد", "وكان", "وكانت",
  "الامر", "شيء", "اشياء", "بشكل", "بطريقه", "اللازم", "اللازمه",
]);

const GIBBERISH_ANSWERS = new Set([
  "idk", "i dont know", "dont know", "no idea", "nothing", "none", "null",
  "na", "n a", "test", "testing", "asdf", "qwerty", "abc", "abcd", "xyz",
  "hello", "hi", "ok", "yes", "no", "maybe", "anything", "something", "bla",
  "blah", "lmao", "lol", "haha", "xxx", "zzz", "123", "1234", "12345",
  "لا اعرف", "معرفش", "مش عارف", "ما اعرف", "لا ادري", "اي حاجه", "اي كلام",
  "لا شيء", "لا شي", "ولا حاجه", "مش فاكر", "نسيت", "تجربه", "اختبار",
  "سلام", "مرحبا", "نعم", "لا", "اه", "اوك", "تمام", "ههه", "هههه",
]);

// Domain-curated synonym groups (stemmed canonical ID -> equivalent terms)
const SYNONYM_GROUPS: string[][] = [
  ["confidential", "secret", "secrecy", "private", "privacy", "hidden", "سر", "سريه", "خصوصيه", "خاصه"],
  ["integrit", "accurat", "accurac", "unmodif", "unalter", "intact", "سلامه", "دقه"],
  ["availab", "accessib", "access", "reachab", "uptime", "توافر", "اتاحه", "وصول"],
  ["protect", "secur", "safeguard", "safe", "safety", "defend", "shield", "guard", "prevent", "stop", "block", "حمايه", "تامين", "حفظ", "منع", "وقف"],
  ["handl", "respond", "respons", "manag", "deal", "address", "plan", "procedur", "step", "action", "تعامل", "استجابه", "اداره", "خطه", "اجراء"],
  ["recover", "restor", "repair", "fix", "patch", "remediat", "solv", "resolv", "تعافي", "استعاده", "اصلاح", "معالجه"],
  ["unauthoriz", "illeg", "unapprov", "forbidd", "unlaw", "criminal", "malici", "harm", "damag", "exploit", "غير مصرح", "غير قانوني", "ضار", "تدمير"],
  ["attack", "threat", "breach", "intrus", "hack", "incid", "exploit", "هجوم", "تهديد", "اختراق", "حادث", "استغلال"],
  ["vulnerab", "weakness", "flaw", "bug", "loophol", "ثغره", "ضعف"],
  ["educat", "train", "aware", "teach", "تدريب", "توعيه", "تعليم"],
  ["employe", "staff", "worker", "personnel", "موظف", "عامل"],
  ["organ", "compan", "busi", "enterpris", "firm", "شركه", "مؤسسه", "منظمه"],
  ["operat", "work", "funct", "perform", "run", "عمل", "تشغيل", "اداء"],
  ["success", "improv", "develop", "grow", "growth", "progress", "advanc", "نجاح", "تطوير", "تحسين", "نمو"],
  ["devic", "machin", "comput", "host", "endpoint", "hardware", "جهاز", "حاسب", "كمبيوتر"],
  ["increas", "rise", "grow", "higher", "larger", "greater", "يزداد", "زياده", "ارتفاع", "يرتفع", "اكبر", "تزايد", "توسع"],
  ["decreas", "drop", "lower", "reduc", "smaller", "less", "يقل", "انخفاض", "ينخفض", "تقل", "اصغر", "تراجع", "نقص", "هبوط"],
  ["orbit", "orbital", "revolut", "مداري", "يدور"],
  ["spin", "rotat", "محور", "مغزلي"],
  ["fail", "failur", "فشل", "اخفاق"],
  ["profit", "gain", "revenu", "ربح", "مكسب", "عائد"],
  ["loss", "lose", "خسار", "فقدان"],
  ["encrypt", "cipher", "ciphertext", "تشفير"],
  ["plaintext", "cleartext", "unencrypt"],
  ["prevent", "stop", "block", "deny", "منع", "ايقاف"],
  ["detect", "identif", "spot", "alert", "notif", "discover", "find", "uncover", "locat", "اكتشاف", "كشف", "تحديد"],
  ["permiss", "approv", "authoriz", "legal", "consent", "اذن", "موافقه", "قانوني"],
  ["connect", "link", "join"],
  ["forward", "route", "routing", "direct"],
  ["malici", "harmful", "unsafe", "danger"],
  ["isolat", "separat", "segregat"],
  ["store", "storag", "save", "keep", "hold"],
  ["send", "transmit", "transmiss", "transit", "transfer", "deliver", "mov", "travel", "pass"],
  ["hide", "mask", "conceal", "anonym"],
  ["ddos", "dos"],
  ["alter", "change", "modif", "edit", "tamper", "manipulat", "تعديل", "تغيير"],
  ["interfer", "disrupt", "interrupt", "stop", "damag", "harm", "destroy", "corrupt", "تعطيل", "تدمير"],
  ["break", "breach", "compromis", "infiltrat", "penetrat", "exploit", "اختراق"],
  ["communicat", "interact", "اتصال", "تفاعل"],
  ["steal", "theft", "captur", "intercept", "eavesdrop", "sniff", "spy", "سرقه", "تنصت"],
  ["fake", "spoof", "forg", "impersonat", "deceiv", "trick", "خداع", "انتحال"],
  ["flood", "overwhelm", "overload", "exhaust", "crash", "اغراق"],
  ["permit", "allow", "grant", "سماح"],
  ["check", "inspect", "examin", "scan", "analyz", "فحص"],
  ["goal", "purpos", "aim", "objectiv", "هدف"],
  ["softwar", "program", "applicat", "app", "برنامج", "تطبيق"],
  ["data", "inform", "information", "messag", "text", "content", "record", "بيانات", "معلومات", "رساله"],
  ["algorithm", "scienc", "art", "method", "techniqu", "process", "practic", "field", "study", "علم", "فن", "طريقه", "عمليه", "خوارزميه"],
  ["convert", "transform", "turn", "encod", "تحويل"],
  ["authent", "verif", "identit", "مصادقه", "تحقق"],
  ["monitor", "watch", "track", "observ", "مراقبه", "متابعه"],
  ["competit", "rival", "منافسه", "تنافس"],
  ["public", "collectiv", "عامه", "جماعيه"],
  ["easi", "simple", "facilit", "سهل", "سهوله", "يسر"],
  ["difficult", "hard", "complex", "صعب", "صعوبه", "عسر"],
  ["near", "close", "proxim", "قرب", "قريب"],
  ["far", "distant", "بعيد", "بعد"],
  ["justic", "fair", "equit", "عداله", "عدل"],
  ["effici", "suffici", "كفايه", "كفاءه"],
  ["pray", "salah", "صلاه", "صلوات", "يقيم"],
  ["zaka", "charit", "زكاه", "صدقه"],
  ["shirk", "polytheis", "شرك", "اشراك"],
  ["injustic", "oppress", "ظلم"],
  ["توليد", "انتاج", "توفير"],
  ["مواطن", "انتماء", "ولاء", "وطن"],
  ["مرن", "مرون", "استجاب"],
  ["محتكر", "احتكار", "منفرد"],
  ["توازن", "تعادل", "استقرار"],
  ["استثمار", "تنمي", "تطوير", "نهض"],
  ["تصدير", "صادرات"],
  ["استيراد", "واردات"],
  ["طول", "امتداد", "شريط"],
  ["شبك", "متشعب", "متفرع"],
];

// Direct antonym pairs that flip meaning if user writes the opposite of the model answer
const OPPOSITE_PAIRS: [string, string][] = [
  ["increas", "decreas"],
  ["higher", "lower"],
  ["larger", "smaller"],
  ["intern", "extern"],
  ["privat", "public"],
  ["legal", "illeg"],
  ["ethic", "unethic"],
  ["authoriz", "unauthoriz"],
  ["posit", "negat"],
  ["max", "min"],
  ["maximum", "minimum"],
  ["true", "false"],
  ["easi", "difficult"],
  ["near", "far"],
  ["يزداد", "يقل"],
  ["زياده", "نقص"],
  ["ارتفاع", "انخفاض"],
  ["يرتفع", "ينخفض"],
  ["سهل", "صعب"],
  ["سهوله", "صعوبه"],
  ["قريب", "بعيد"],
  ["قرب", "بعد"],
  ["خاص", "عام"],
  ["فرد", "جماع"],
  ["موجب", "سالب"],
  ["داخلي", "خارجي"],
  ["صح", "خطا"],
  ["ناجح", "فشل"],
  ["نجاح", "فشل"],
  ["مكسب", "خسار"],
  ["ربح", "خسار"],
];

const ARABIC_DIGITS: Record<string, string> = {
  "٠": "0", "١": "1", "٢": "2", "٣": "3", "٤": "4",
  "٥": "5", "٦": "6", "٧": "7", "٨": "8", "٩": "9",
};

function convertArabicDigits(str: string): string {
  return str.replace(/[٠-٩]/g, (d) => ARABIC_DIGITS[d] || d);
}

export function normalizeText(str: string): string {
  return convertArabicDigits(str)
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "") // Arabic diacritics & tatweel
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/[−–—]/g, "-")
    .replace(/[×·]/g, "*")
    .replace(/[÷]/g, "/")
    .replace(/[²]/g, "2")
    .replace(/[³]/g, "3")
    .replace(/[⁴]/g, "4")
    .replace(/[^a-z0-9\u0621-\u064a+\-*/.=%\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function isArabicWord(w: string): boolean {
  return /[\u0621-\u064a]/.test(w);
}

function stemArabic(word: string): string {
  let w = word;
  if (w.length <= 3) return w;

  // Strip common Arabic prefixes (longest first, preserving at least 3 chars)
  const prefixes = ["وال", "فال", "بال", "كال", "ولل", "فلل", "لل", "ال", "وب", "ول", "و", "ف", "ب", "ك", "ل"];
  for (const p of prefixes) {
    if (w.startsWith(p) && w.length - p.length >= 3) {
      w = w.slice(p.length);
      break;
    }
  }

  // Strip common Arabic suffixes (longest first, preserving at least 3 chars)
  const suffixes = [
    "هما", "كم", "كن", "هم", "هن", "ها", "نا", "ون", "ين", "ات", "ان",
    "يه", "تي", "تم", "تن", "وا", "ه", "ي", "ت", "ك",
  ];
  for (const s of suffixes) {
    if (w.endsWith(s) && w.length - s.length >= 3) {
      w = w.slice(0, -s.length);
      break;
    }
  }

  return w;
}

function stemEnglish(word: string): string {
  let w = word;
  if (w.length <= 3) return w;

  if (w.endsWith("ies") && w.length > 4) return w.slice(0, -3) + "y";
  if (w.endsWith("ation") && w.length > 7) return w.slice(0, -5);
  if (w.endsWith("tion") && w.length > 6) return w.slice(0, -4);
  if (w.endsWith("ment") && w.length > 6) return w.slice(0, -4);
  if (w.endsWith("ness") && w.length > 6) return w.slice(0, -4);
  if (w.endsWith("able") && w.length >= 7) return w.slice(0, -4);
  if (w.endsWith("ible") && w.length >= 7) return w.slice(0, -4);
  if (w.endsWith("ing") && w.length > 5) return w.slice(0, -3);
  if (w.endsWith("ied") && w.length > 4) return w.slice(0, -3) + "y";
  if (w.endsWith("ed") && w.length > 4) return w.slice(0, -2);
  if (w.endsWith("es") && w.length > 4) return w.slice(0, -2);
  if (w.endsWith("ly") && w.length > 4) return w.slice(0, -2);
  if (w.endsWith("s") && !w.endsWith("ss") && w.length > 3) return w.slice(0, -1);

  return w;
}

function stemWord(word: string): string {
  if (isArabicWord(word)) return stemArabic(word);
  return stemEnglish(word);
}

// Pre-stemmed synonym lookup table for ultra-fast exact, prefix, and typo-tolerant cluster resolution
const PRECOMPUTED_SYNONYM_STEMS: string[][] = SYNONYM_GROUPS.map((group) =>
  group.map((term) => stemWord(normalizeText(term)))
);

// Map any stem/prefix (including minor typos on >= 5-char words like "ingfotrmation" -> "inform" -> data!)
// to ALL matching canonical synonym cluster IDs
function getCanonicalGroups(stem: string, rawNorm = ""): number[] {
  const matched: number[] = [];
  const stemIsAr = isArabicWord(stem);
  for (let i = 0; i < PRECOMPUTED_SYNONYM_STEMS.length; i++) {
    let hit = false;
    for (const tStem of PRECOMPUTED_SYNONYM_STEMS[i]) {
      if (isArabicWord(tStem) !== stemIsAr) continue;
      if (
        stem === tStem ||
        (stem.length >= 4 && tStem.length >= 4 && (stem.startsWith(tStem) || tStem.startsWith(stem)))
      ) {
        hit = true;
        break;
      }
      // Typo-into-synonym recovery (e.g. "ingfotrmation" -> "inform", "devolop" -> "develop", "descover" -> "discover")
      const minLen = Math.min(stem.length, tStem.length);
      if (minLen >= 5 && damerauLevenshtein(stem, tStem) <= 1) {
        hit = true;
        break;
      }
      if (minLen >= 7 && damerauLevenshtein(stem, tStem) <= 2) {
        hit = true;
        break;
      }
      // Also check against full raw synonym term for long stemmed words like "ingfotrmation" vs "information"
      if (rawNorm.length >= 7 && !stemIsAr) {
        for (const orig of SYNONYM_GROUPS[i]) {
          if (orig.length >= 6 && !isArabicWord(orig) && Math.abs(rawNorm.length - orig.length) <= 2) {
            if (damerauLevenshtein(rawNorm, orig) <= 2) {
              hit = true;
              break;
            }
          }
        }
        if (hit) break;
      }
    }
    if (hit) matched.push(i);
  }
  return matched;
}

/**
 * Optimal String Alignment (Damerau-Levenshtein) distance:
 * treats adjacent character transpositions (e.g. "portect" <-> "protect") as 1 edit.
 */
function damerauLevenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > 2) return 3;
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () =>
    new Array<number>(n + 1).fill(0)
  );
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let val = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
      if (
        i > 1 &&
        j > 1 &&
        a[i - 1] === b[j - 2] &&
        a[i - 2] === b[j - 1]
      ) {
        val = Math.min(val, dp[i - 2][j - 2] + 1);
      }
      dp[i][j] = val;
    }
  }
  return dp[m][n];
}

interface TokenInfo {
  raw: string;
  norm: string;
  stem: string;
  groups: number[];
}

function foldEnglishNegations(text: string): string {
  return text
    .replace(
      /\b(?:can\s*not|cannot|can'?t|not|no|never)\s+(?:be\s+)?read(?:able|ed|ing)?\b/gi,
      " unreadable "
    )
    .replace(
      /\b(?:can\s*not|cannot|can'?t|not|no)\s+(?:be\s+)?(?:chang(?:ed|e)|alter(?:ed|s)?|modif(?:ied|y))\b/gi,
      " unmodified "
    )
    .replace(
      /\b(?:can\s*not|cannot|can'?t|not|no)\s+(?:be\s+)?(?:revers(?:ed|e|ible)|undone)\b/gi,
      " irreversible "
    )
    .replace(/\b(?:not|no)\s+(?:be\s+)?authoriz(?:ed|e)\b/gi, " unauthorized ")
    .replace(/\b(?:not|no)\s+(?:be\s+)?encrypt(?:ed|s)?\b/gi, " unencrypted ")
    .replace(/\b(?:not|no)\s+trusted\b/gi, " untrusted ")
    .replace(/\b(?:not|no)\s+reliable\b/gi, " unreliable ")
    .replace(/\b(?:not|no)\s+(?:available|reachable|accessible)\b/gi, " unavailable ");
}

function extractContentTokens(text: string): TokenInfo[] {
  // Strip list numbering like "1)" or "(1)", split common dropped-space clitics ("fixit" -> "fix it"),
  // and fold English negations ("cant read" -> "unreadable")
  const splitClitics = text.replace(
    /\b(fix|stop|use|make|do|find|hack|steal|protect|check|keep|save|send|read|hide|open|lock|run|get|block)it\b/gi,
    "$1 it"
  );
  const cleaned = foldEnglishNegations(
    splitClitics.replace(/(?:^|\s)\(?\d{1,2}\)\s*/g, " ")
  );
  const norm = normalizeText(cleaned);
  const rawWords = norm.match(/[a-z\u0621-\u064a]+/g) || [];
  const seen = new Set<string>();
  const out: TokenInfo[] = [];

  for (const w of rawWords) {
    if (w.length < 2) continue;
    if (isArabicWord(w)) {
      if (AR_STOP_WORDS.has(w)) continue;
      if (w.length < 3 && !["يد", "حق", "بر", "دم", "اب", "ام"].includes(w)) continue;
    } else {
      if (EN_STOP_WORDS.has(w)) continue;
      if (w.length < 3 && !["ip", "os", "io", "id", "ai", "dc", "ac", "em", "ph"].includes(w)) {
        continue;
      }
    }
    const stem = stemWord(w);
    if (stem.length < 2) continue;
    if (seen.has(stem)) continue;
    seen.add(stem);
    out.push({
      raw: w,
      norm: w,
      stem,
      groups: getCanonicalGroups(stem, w),
    });
  }

  return out;
}

function extractMeaningfulNumbers(text: string): string[] {
  // Strip list markers like "1)" or "(2)" so they are never treated as math answers
  const cleaned = convertArabicDigits(text)
    .replace(/(?:^|\s)\(?\d{1,2}\)(?=\s|$)/g, " ")
    .replace(/[−–—]/g, "-");
  const matches = cleaned.match(/-?\d+(?:\.\d+)?/g) || [];
  return Array.from(new Set(matches.map((n) => String(Number(n)))));
}

function isArabicDominantText(text: string): boolean {
  const ar = (text.match(/[\u0600-\u06FF]/g) || []).length;
  const en = (text.match(/[a-zA-Z]/g) || []).length;
  return ar > en;
}

function tokensMatch(a: TokenInfo, b: TokenInfo, sameScriptOnly = false): boolean {
  if (sameScriptOnly && isArabicWord(a.stem) !== isArabicWord(b.stem)) {
    return false;
  }
  if (a.stem === b.stem || a.norm === b.norm) return true;
  if (a.groups.length > 0 && b.groups.length > 0 && a.groups.some((g) => b.groups.includes(g))) {
    return true;
  }

  // Prefix containment for long stems (e.g. "cybersecur" vs "cybersecurity", "اقتصاد" vs "اقتصادي")
  const minLen = Math.min(a.stem.length, b.stem.length);
  if (minLen >= 4 && (a.stem.startsWith(b.stem) || b.stem.startsWith(a.stem))) {
    const diff = Math.abs(a.stem.length - b.stem.length);
    if (diff <= 3) return true;
  }

  // Typo tolerance via Damerau-Levenshtein edit distance (same script only; keeps short acronyms <= 4 strict)
  if (isArabicWord(a.stem) === isArabicWord(b.stem)) {
    const maxLen = Math.max(a.stem.length, b.stem.length);
    if (minLen >= 5 && damerauLevenshtein(a.stem, b.stem) <= 1) return true;
    // Allow 4-vs-5 char missing-letter typo like "ownr" <-> "owner" or "befr" <-> "befor"
    if (minLen === 4 && maxLen === 5 && damerauLevenshtein(a.stem, b.stem) <= 1) return true;
    if (minLen >= 7 && damerauLevenshtein(a.stem, b.stem) <= 2) return true;
    if (Math.min(a.norm.length, b.norm.length) >= 7 && damerauLevenshtein(a.norm, b.norm) <= 2) return true;
  }

  return false;
}

interface AcronymGroup {
  acronymToken: TokenInfo;
  expansionTokens: TokenInfo[];
  label: string;
}

/**
 * Extracts parenthetical acronym-expansion pairs from a model answer, e.g.:
 * "Intrusion Prevention Systems (IPS)" -> acronym "ips" <=> expansion ["intrusion", "prevention", "system"]
 * so students who write either the acronym OR the full name get full credit without double-counting.
 */
function extractAcronymGroups(modelRaw: string): AcronymGroup[] {
  const groups: AcronymGroup[] = [];
  const seenAcronyms = new Set<string>();
  const regex = /([A-Za-z][A-Za-z0-9\-\/\s]{3,70}?)\s*\(([A-Z][A-Za-z0-9]{1,7}s?)\)/g;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(modelRaw)) !== null) {
    const rawPrefix = match[1];
    const rawAcr = match[2];
    const acrNorm = normalizeText(rawAcr);
    const acrStem = stemEnglish(acrNorm);
    if (!acrStem || acrStem.length < 2 || seenAcronyms.has(acrStem)) continue;

    // Trim prefix to the clause immediately preceding the parenthesis
    const parts = rawPrefix.split(/(?:[,;:\.]|\band\b|\bor\b|\bsuch as\b|\blike\b|\bincluding\b)/i);
    const phrase = (parts[parts.length - 1] || "").trim();
    const expTokens = extractContentTokens(phrase).filter(
      (t) => t.stem !== acrStem && !isArabicWord(t.stem)
    );
    if (expTokens.length < 2 || expTokens.length > 6) continue;

    // Verify acronym initials overlap with the phrase words (prevents false matches like "algorithms (AES)")
    const phraseWords = phrase
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, " ")
      .split(/[\s-]+/)
      .filter((w) => w.length > 0);
    const initials = phraseWords.map((w) => w[0]).join("");
    const acrLetters = acrNorm.replace(/s$/, "");
    let initialMatches = 0;
    for (const ch of acrLetters) {
      if (initials.includes(ch)) initialMatches++;
    }
    if (initialMatches < Math.min(2, acrLetters.length)) continue;

    seenAcronyms.add(acrStem);
    groups.push({
      acronymToken: {
        raw: rawAcr,
        norm: acrNorm,
        stem: acrStem,
        groups: getCanonicalGroups(acrStem),
      },
      expansionTokens: expTokens,
      label: rawAcr,
    });
  }

  // Pass 2: Lowercase/mixed single-word parenthetical term glosses, e.g.:
  // "readable text (plaintext)" or "secret code (ciphertext)" -> 1 unified concept unit
  const glossRegex = /([A-Za-z][A-Za-z0-9\-\s]{2,50}?)\s*\(([A-Za-z][a-z]{3,20})\)/g;
  const SKIP_PARENS = new Set([
    "only", "both", "each", "also", "more", "less", "most", "some", "many",
    "like", "such", "from", "into", "with", "that", "this", "then", "than",
    "when", "where", "which", "while", "after", "before", "above", "below",
    "true", "false", "high", "low", "fast", "slow", "good", "bad",
  ]);
  while ((match = glossRegex.exec(modelRaw)) !== null) {
    const rawPrefix = match[1];
    const rawTerm = match[2];
    const termNorm = normalizeText(rawTerm);
    const termStem = stemEnglish(termNorm);
    if (
      !termStem ||
      termStem.length < 4 ||
      seenAcronyms.has(termStem) ||
      SKIP_PARENS.has(termNorm)
    ) {
      continue;
    }

    const parts = rawPrefix.split(
      /(?:[,;:\.]|\band\b|\bor\b|\bby\b|\binto\b|\bto\b|\bfor\b|\bof\b|\bfrom\b|\bwith\b|\bin\b|\bon\b|\bas\b)/i
    );
    const phrase = (parts[parts.length - 1] || "").trim();
    const glossTokens = extractContentTokens(phrase)
      .filter((t) => t.stem !== termStem && !isArabicWord(t.stem))
      .slice(-2);
    if (glossTokens.length < 1) continue;

    seenAcronyms.add(termStem);
    groups.push({
      acronymToken: {
        raw: rawTerm,
        norm: termNorm,
        stem: termStem,
        groups: getCanonicalGroups(termStem),
      },
      expansionTokens: glossTokens,
      label: rawTerm,
    });
  }

  return groups;
}

/**
 * Smart grader for Fill-in-the-Blank (`complete`) questions:
 * - Handles multi-blank connectors ("and", "or", "و", "أو") and articles ("a", "an", "the")
 * - Handles compound-word spacing ("plain text, cipher text" === "plaintext, ciphertext", "fire wall" === "firewall")
 * - Handles parenthetical acronyms ("UPS (Uninterruptible Power Supply)" or "Single Sign-On (SSO), Multifactor Authentication (MFA)")
 * - Allows 1-character Damerau-Levenshtein typo on non-numeric words >= 5 chars (strict on short acronyms like IDS/IPS & verb tenses)
 */
export function gradeCompleteAnswer(
  userRaw: string,
  correctAnswer: string,
  acceptedAnswers: string[] = []
): boolean {
  const userNorm = normalizeText(userRaw || "");
  if (!userNorm) return false;

  const stripConnectors = (s: string) =>
    s
      .replace(/\b(and|or)\b/g, " ")
      .replace(/(?:^|\s)(و|او)(?=\s|$)/g, " ")
      .replace(/\s+/g, " ")
      .trim();

  const stripArticles = (s: string) => {
    const out = s.replace(/\b(a|an|the)\b/g, " ").replace(/\s+/g, " ").trim();
    return out || s;
  };

  const userClean = stripConnectors(userNorm);
  if (!userClean) return false;
  const userNoArt = stripArticles(userClean);
  const userCompact = userNoArt.replace(/\s+/g, "");

  // Build candidate strings, expanding any "Full (ACR)" (both single and comma-separated multi-blank)
  const expandedCandidates = new Set<string>();
  for (const raw of [correctAnswer, ...(acceptedAnswers || [])]) {
    if (!raw || !raw.trim()) continue;
    expandedCandidates.add(raw);
    const acrMatch = raw.match(/^(.+?)\s*\(([A-Za-z0-9\-/\s]+)\)$/);
    if (acrMatch) {
      expandedCandidates.add(acrMatch[1].trim());
      expandedCandidates.add(acrMatch[2].trim());
    }
    // Expand parentheticals inside multi-blank answers (e.g. "Single Sign-On (SSO), Multifactor Authentication (MFA)")
    if (/[,،]/.test(raw) && /\([A-Za-z0-9\-/\s]+\)/.test(raw)) {
      const parts = raw.split(/[,،]/).map((p) => p.trim()).filter(Boolean);
      const fullParts = parts.map((p) => p.replace(/\s*\([^)]+\)\s*/g, " ").trim());
      const acrParts = parts.map((p) => {
        const m = p.match(/\(([A-Za-z0-9\-/\s]+)\)/);
        return m ? m[1].trim() : p;
      });
      expandedCandidates.add(fullParts.join(", "));
      expandedCandidates.add(acrParts.join(", "));
    }
  }

  const userWords = userNoArt.split(" ").filter(Boolean);
  const userHasDigits = /\d/.test(userCompact);

  for (const cand of expandedCandidates) {
    const cNorm = normalizeText(cand);
    const cClean = stripConnectors(cNorm);
    if (!cClean) continue;
    if (cClean === userClean || cNorm === userNorm) return true;

    const cNoArt = stripArticles(cClean);
    if (cNoArt === userNoArt) return true;
    if (cNoArt.length >= 4 && userNoArt.includes(cNoArt)) return true;

    // Compound-word / space-insensitive exact & typo check
    // (e.g. "plain text , cipher text" === "plaintext, ciphertext", "fire wall" === "firewall")
    const cCompact = cNoArt.replace(/\s+/g, "");
    const cHasDigits = /\d/.test(cCompact);
    if (cCompact.length >= 4 && userCompact === cCompact) return true;
    if (
      !cHasDigits &&
      !userHasDigits &&
      cCompact.length >= 6 &&
      userCompact.includes(cCompact) &&
      userCompact.length <= cCompact.length + 10
    ) {
      return true;
    }
    if (!cHasDigits && !userHasDigits) {
      const minCompact = Math.min(cCompact.length, userCompact.length);
      if (minCompact >= 6 && damerauLevenshtein(cCompact, userCompact) <= 1) {
        return true;
      }
      if (minCompact >= 12 && damerauLevenshtein(cCompact, userCompact) <= 2) {
        return true;
      }
    }

    // Word-by-word Damerau-Levenshtein check (strict on short words/acronyms & pure numbers)
    const candWords = cNoArt.split(" ").filter(Boolean);
    if (candWords.length === userWords.length && candWords.length <= 6) {
      const allClose = candWords.every((cw, i) => {
        const uw = userWords[i];
        if (cw === uw) return true;
        if (/^\d/.test(cw) || /^\d/.test(uw)) return false;
        if (Math.min(cw.length, uw.length) >= 5 && (cw + "s" === uw || uw + "s" === cw)) {
          return true;
        }
        if (Math.min(cw.length, uw.length) >= 5 && damerauLevenshtein(cw, uw) <= 1) {
          return true;
        }
        return false;
      });
      if (allClose) return true;
    }
  }

  return false;
}

function detectPolarityContradiction(
  userTokens: TokenInfo[],
  modelTokens: TokenInfo[],
  promptTokens: TokenInfo[] = []
): boolean {
  const hasWord = (list: TokenInfo[], target: string) =>
    list.some(
      (t) =>
        t.stem === target ||
        t.norm === target ||
        (target.length >= 4 && t.stem.startsWith(target))
    );

  for (const [a, b] of OPPOSITE_PAIRS) {
    const modelHasA = hasWord(modelTokens, a) && !hasWord(modelTokens, b);
    const modelHasB = hasWord(modelTokens, b) && !hasWord(modelTokens, a);
    const userHasA = hasWord(userTokens, a);
    const userHasB = hasWord(userTokens, b);
    const promptHasA = hasWord(promptTokens, a);
    const promptHasB = hasWord(promptTokens, b);

    if (modelHasA && userHasB && (!userHasA || promptHasA)) {
      return true;
    }
    if (modelHasB && userHasA && (!userHasB || promptHasB)) {
      return true;
    }
  }
  return false;
}

function looksLikeGibberish(raw: string, norm: string): boolean {
  if (!norm || norm.replace(/\s+/g, "").length < 2) return true;
  if (GIBBERISH_ANSWERS.has(norm)) return true;

  const compact = norm.replace(/\s+/g, "");
  // Repeated single character like "aaaaa", "11111", "هههههه"
  if (/^(.)\1{2,}$/.test(compact)) return true;
  // Repeated 2-char keyboard mash like "ababab" or "هخهخهخ"
  if (compact.length >= 6 && /^(..)\1{2,}$/.test(compact)) return true;
  // Purely Latin consonant mash with zero vowels (excluding valid acronyms <= 4 chars like "cpr", "dns", "ssh")
  if (
    /^[a-z]+$/.test(compact) &&
    compact.length >= 6 &&
    !/[aeiouy]/.test(compact)
  ) {
    return true;
  }
  // Keyboard home-row mashing
  if (/^[asdfghjklzxcvbnmqwertyuiop]{6,}$/.test(compact) && /(asdf|sdfg|dfgh|fghj|ghjk|qwer|wert|zxcv|xcvb)/.test(compact)) {
    return true;
  }
  void raw;
  return false;
}

/**
 * Smart bilingual (English + Arabic) grader for short-answer / essay questions.
 * Strict against gibberish, prompt echoing, wrong numbers, and opposite claims,
 * while smartly accepting valid paraphrases, stems, synonyms, and minor typos.
 */
export function gradeShortAnswer(
  userAnswerRaw: string,
  modelAnswerRaw: string,
  questionPromptRaw = "",
  acceptedAnswers: string[] = [],
  explanationFallback = ""
): ShortAnswerGradeResult {
  const trimmed = (userAnswerRaw || "").trim();
  const normUser = normalizeText(trimmed);

  if (!trimmed || !normUser) {
    return {
      isCorrect: false,
      score: 0,
      tier: "empty",
      matchedKeywords: [],
      missingKeywords: [],
      feedbackAr: "لم تكتب إجابة — اكتب إجابتك أولاً ثم اضغط تصحيح الإجابة.",
    };
  }

  if (looksLikeGibberish(trimmed, normUser)) {
    return {
      isCorrect: false,
      score: 0,
      tier: "wrong",
      matchedKeywords: [],
      missingKeywords: [],
      feedbackAr: "إجابة غير صحيحة — الكلام المكتوب لا يطابق الإجابة المطلوبة من الكتاب.",
    };
  }

  // Enforce English-only answers for English-curriculum essay questions
  const modelIsEnglish =
    Boolean(modelAnswerRaw && modelAnswerRaw.trim()) &&
    !isArabicDominantText(modelAnswerRaw) &&
    !isArabicDominantText(questionPromptRaw || modelAnswerRaw);

  if (modelIsEnglish && /[\u0600-\u06FF]/.test(trimmed)) {
    return {
      isCorrect: false,
      score: 0,
      tier: "wrong",
      matchedKeywords: [],
      missingKeywords: [],
      feedbackAr:
        "في المواد الإنجليزية لازم تكتب الإجابة المقالية بالإنجليزي بس (بدون عربي) — اكتب إجابة مختصرة وصحيحة بالإنجليزي.",
    };
  }

  const candidateModels = [modelAnswerRaw, ...acceptedAnswers].filter(
    (s) => Boolean(s && s.trim())
  );

  let bestResult: ShortAnswerGradeResult | null = null;

  for (const modelText of candidateModels) {
    const res = gradeAgainstSingleModel(
      trimmed,
      normUser,
      modelText,
      questionPromptRaw,
      modelIsEnglish
    );
    if (!bestResult || res.score > bestResult.score) {
      bestResult = res;
    }
    if (res.isCorrect && res.score >= 95) break;
  }

  // If the concise model used different wording from a valid textbook paraphrase
  // (e.g. student wrote "method that convert plaintext to ciphertext" matching explanationEn),
  // check explanationFallback under a strict high-precision paraphrase guard (non-numeric, non-contradicted only).
  const primaryContradicted = detectPolarityContradiction(
    extractContentTokens(trimmed),
    extractContentTokens(modelAnswerRaw),
    extractContentTokens(questionPromptRaw)
  );
  if (
    (!bestResult || !bestResult.isCorrect) &&
    !primaryContradicted &&
    explanationFallback &&
    explanationFallback.trim()
  ) {
    const promptNumsCheck = new Set(extractMeaningfulNumbers(questionPromptRaw));
    const modelNumsCheck = extractMeaningfulNumbers(modelAnswerRaw).filter(
      (n) => !promptNumsCheck.has(n)
    );
    const modelToksCheck = extractContentTokens(modelAnswerRaw);
    const modelIsNumeric = modelNumsCheck.length > 0 && modelToksCheck.length <= 4;

    if (!modelIsNumeric) {
      const cleanedExp = explanationFallback
        .replace(/\(\s*pp?\.\s*\d+(?:\s*[–\-]\s*\d+)?\s*\)/gi, "")
        .replace(/^(?:true|false)[\.\:\-—\s]+/i, "")
        .trim();
      if (cleanedExp.length >= 25) {
        const expRes = gradeAgainstSingleModel(
          trimmed,
          normUser,
          cleanedExp,
          questionPromptRaw,
          modelIsEnglish,
          true
        );
        if (expRes.isCorrect) {
          return expRes;
        }
      }
    }
  }

  return (
    bestResult || {
      isCorrect: false,
      score: 0,
      tier: "wrong",
      matchedKeywords: [],
      missingKeywords: [],
      feedbackAr: "إجابة غير صحيحة — راجع الإجابة النموذجية من الكتاب.",
    }
  );
}

function gradeAgainstSingleModel(
  userRaw: string,
  normUser: string,
  modelRaw: string,
  promptRaw: string,
  englishOnly = false,
  strictParaphraseMode = false
): ShortAnswerGradeResult {
  const normModel = normalizeText(modelRaw);

  // 1. Direct normalized exact match
  if (normUser === normModel) {
    return {
      isCorrect: true,
      score: 100,
      tier: "correct",
      matchedKeywords: [],
      missingKeywords: [],
      feedbackAr: "ممتاز! إجابة مطابقة تماماً للإجابة النموذجية (100%).",
    };
  }

  const userTokens = extractContentTokens(userRaw);
  const modelTokens = extractContentTokens(modelRaw);
  const promptTokens = extractContentTokens(promptRaw);

  // 2. Check critical numbers (essential for Physics & Math calculation problems!)
  const promptNums = new Set(extractMeaningfulNumbers(promptRaw));
  const modelNums = extractMeaningfulNumbers(modelRaw);
  const requiredNums = modelNums.filter((n) => !promptNums.has(n));
  const userNums = extractMeaningfulNumbers(userRaw);
  const userNumSet = new Set(userNums);

  // Purely numeric / formula short answer (e.g. "0.25 A", "10 and 10", "(-2, 6) and (0, 2)")
  const isPrimarilyNumeric =
    requiredNums.length > 0 && modelTokens.length <= 4;

  if (isPrimarilyNumeric) {
    const matchedNums = requiredNums.filter((n) => userNumSet.has(n));
    const numCoverage = matchedNums.length / requiredNums.length;
    const wrongExtraNums = userNums.filter(
      (n) => !modelNums.includes(n) && !promptNums.has(n)
    );

    if (numCoverage >= 0.99 && wrongExtraNums.length === 0) {
      return {
        isCorrect: true,
        score: 95,
        tier: "correct",
        matchedKeywords: matchedNums,
        missingKeywords: [],
        feedbackAr: "إجابة صحيحة! القيمة العددية مطابقة للإجابة النموذجية.",
      };
    }

    const score = Math.max(0, Math.round(numCoverage * 60) - wrongExtraNums.length * 20);
    return {
      isCorrect: false,
      score,
      tier: score >= 30 ? "partial" : "wrong",
      matchedKeywords: matchedNums,
      missingKeywords: requiredNums.filter((n) => !userNumSet.has(n)),
      feedbackAr:
        "إجابة غير صحيحة — القيم العددية أو الناتج غير مطابق للإجابة النموذجية.",
    };
  }

  // 3. Separate model concepts into "new core answer concepts" vs "words already in prompt",
  // and collapse parenthetical acronym-expansion pairs (e.g. "Intrusion Prevention Systems (IPS)")
  // into single unified concept units so writing "IPS" isn't penalized for omitting the expanded words.
  const isPromptToken = (tok: TokenInfo) =>
    promptTokens.some((pt) => tok.stem === pt.stem || tok.norm === pt.norm);

  const acronymGroups = extractAcronymGroups(modelRaw);
  const groupedStems = new Set<string>();
  for (const g of acronymGroups) {
    groupedStems.add(g.acronymToken.stem);
    for (const et of g.expansionTokens) groupedStems.add(et.stem);
  }

  // Strip optional parenthetical example lists from required core tokens (e.g. "(business records, credit cards, email passwords)"
  // or "(e.g., ...)" or "(مثل: ...)") so students are NEVER penalized for omitting illustrative examples,
  // while STILL giving credit if they mention those examples!
  const optionalExampleStems = new Set<string>();
  const parenRegex = /\(([^()]{6,220})\)/g;
  let pMatch: RegExpExecArray | null;
  while ((pMatch = parenRegex.exec(modelRaw)) !== null) {
    const inner = pMatch[1].trim();
    // Skip short acronyms or 1-word glosses (handled by extractAcronymGroups)
    const wordCount = inner.split(/\s+/).filter(Boolean).length;
    const isExampleList =
      /[,،؛]/.test(inner) ||
      /^(?:e\.?g\.?|such as|like|for example|مثل|مثلاً|مثلا|أي|اي|كـ)\b/i.test(inner) ||
      wordCount >= 4;
    if (isExampleList && !/^\s*\d+\s*$/.test(inner)) {
      for (const t of extractContentTokens(inner)) {
        optionalExampleStems.add(t.stem);
      }
    }
  }

  const ungroupedModelTokens = modelTokens.filter(
    (t) => !groupedStems.has(t.stem)
  );
  // Keep optional example tokens out of required core units (unless the ENTIRE model answer was inside parentheses!)
  const nonExampleUngrouped = ungroupedModelTokens.filter(
    (t) => !optionalExampleStems.has(t.stem)
  );
  const effectiveUngrouped =
    nonExampleUngrouped.length >= 2 ? nonExampleUngrouped : ungroupedModelTokens;

  const coreUngroupedTokens = effectiveUngrouped.filter(
    (t) => !isPromptToken(t)
  );
  const totalCoreUnits =
    acronymGroups.length +
    (coreUngroupedTokens.length >= 1
      ? coreUngroupedTokens.length
      : effectiveUngrouped.length);

  // Allow adjacent compound words in user text to match a single joined model token
  // (e.g. user wrote "plain text" or "cipher text" or "fire wall" vs model "plaintext" / "ciphertext" / "firewall")
  const userJoinedTokens: TokenInfo[] = [];
  for (let i = 0; i < userTokens.length - 1; i++) {
    const a = userTokens[i];
    const b = userTokens[i + 1];
    if (!isArabicWord(a.norm) && !isArabicWord(b.norm)) {
      const joined = a.norm + b.norm;
      const stem = stemEnglish(joined);
      userJoinedTokens.push({
        raw: joined,
        norm: joined,
        stem,
        groups: getCanonicalGroups(stem),
      });
    }
  }
  const allUserTokens =
    userJoinedTokens.length > 0
      ? [...userTokens, ...userJoinedTokens]
      : userTokens;

  // Match parenthetical concept units first (1 unit = acronym/term OR >= 60% of its gloss/expansion words)
  const matchedCore: string[] = [];
  const missingCore: string[] = [];
  let matchedWeight = 0;
  let totalWeight = 0;

  for (const g of acronymGroups) {
    totalWeight += 1.0;
    const acrHit = allUserTokens.some((uTok) =>
      tokensMatch(g.acronymToken, uTok, englishOnly)
    );
    const expHits = g.expansionTokens.filter((et) =>
      allUserTokens.some((uTok) => tokensMatch(et, uTok, englishOnly))
    ).length;
    const expReq =
      g.expansionTokens.length === 1
        ? 1
        : Math.max(2, Math.ceil(g.expansionTokens.length * 0.6));
    const expHit = expHits >= expReq;

    if (acrHit || expHit) {
      matchedWeight += 1.0;
      matchedCore.push(g.label);
    } else {
      missingCore.push(g.label);
    }
  }

  // Match remaining ungrouped model tokens (optional parenthetical example tokens give bonus credit if matched, never penalize!)
  for (const mTok of ungroupedModelTokens) {
    const isOptionalExample =
      nonExampleUngrouped.length >= 2 && optionalExampleStems.has(mTok.stem);
    const isCore =
      !isOptionalExample &&
      ((coreUngroupedTokens.length === 0 && acronymGroups.length === 0) ||
        !isPromptToken(mTok));
    const weight = isOptionalExample ? 0 : isCore ? 1.0 : 0.15;
    totalWeight += weight;

    const hit = allUserTokens.some((uTok) => tokensMatch(mTok, uTok, englishOnly));
    if (hit) {
      matchedWeight += isOptionalExample ? 0.45 : weight;
      if (isCore || isOptionalExample) matchedCore.push(mTok.raw);
    } else if (isCore) {
      missingCore.push(mTok.raw);
    }
  }

  // Also credit matched required numbers in mixed text+number answers (e.g. dates, percentages)
  let numPenalty = 0;
  if (requiredNums.length > 0) {
    const matchedNums = requiredNums.filter((n) => userNumSet.has(n));
    const numMissRatio = 1 - matchedNums.length / requiredNums.length;
    totalWeight += requiredNums.length * 0.8;
    matchedWeight += matchedNums.length * 0.8;
    // If user typed a conflicting wrong number, penalize
    const conflictingNums = userNums.filter(
      (n) => !modelNums.includes(n) && !promptNums.has(n)
    );
    if (conflictingNums.length > 0 && numMissRatio > 0.5) {
      numPenalty = 0.25;
    }
  }

  // Anti-prompt-echo guard: if user literally echoed the question without adding core answer words
  if (matchedCore.length === 0 && totalCoreUnits > 0) {
    return {
      isCorrect: false,
      score: 0,
      tier: "wrong",
      matchedKeywords: [],
      missingKeywords: missingCore.slice(0, 6),
      feedbackAr:
        "إجابة غير صحيحة — إجابتك لا تحتوي على العناصر الأساسية المطلوبة من الكتاب.",
    };
  }

  let recall = totalWeight > 0 ? matchedWeight / totalWeight : 0;

  // Anti-keyword-stuffing precision check (if user pastes 50 random unrelated words)
  let userRelevantCount = 0;
  for (const uTok of userTokens) {
    if (
      modelTokens.some((mTok) => tokensMatch(uTok, mTok, englishOnly)) ||
      acronymGroups.some(
        (g) =>
          tokensMatch(uTok, g.acronymToken, englishOnly) ||
          g.expansionTokens.some((et) => tokensMatch(uTok, et, englishOnly))
      ) ||
      promptTokens.some((pTok) => tokensMatch(uTok, pTok, englishOnly))
    ) {
      userRelevantCount++;
    }
  }
  const precision = userTokens.length > 0 ? userRelevantCount / userTokens.length : 0;
  if (userTokens.length >= 12 && precision < 0.18) {
    recall *= 0.45;
  }

  // Polarity contradiction check (e.g., answering "decreases" when model says "increases")
  const contradicted = detectPolarityContradiction(userTokens, modelTokens, promptTokens);
  if (contradicted) {
    recall *= 0.35;
  }

  recall = Math.max(0, recall - numPenalty);

  // Adaptive pass threshold based on how many core concept units exist in the model answer
  const coreCount = totalCoreUnits;
  let requiredRecall: number;
  let minCoreHits: number;

  if (coreCount <= 2) {
    requiredRecall = 0.7;
    minCoreHits = coreCount;
  } else if (coreCount <= 6) {
    requiredRecall = 0.58;
    minCoreHits = Math.min(2, coreCount);
  } else if (coreCount <= 12) {
    requiredRecall = 0.42;
    minCoreHits = 2;
  } else {
    requiredRecall = 0.32;
    minCoreHits = 3;
  }

  const scorePct = Math.min(100, Math.round(recall * 100));
  // Concise, high-precision answers that nail >= 3 core terms (e.g. answering the core clause cleanly without extra elaboration)
  const conciseCoreHit =
    coreCount >= 6 &&
    matchedCore.length >= 3 &&
    precision >= 0.55 &&
    recall >= 0.28;

  const isCorrect = strictParaphraseMode
    ? !contradicted &&
      precision >= 0.65 &&
      (matchedCore.length >= 4 || (matchedCore.length >= 3 && recall >= 0.36))
    : !contradicted &&
      ((recall >= requiredRecall && matchedCore.length >= minCoreHits) ||
        conciseCoreHit);

  if (isCorrect) {
    return {
      isCorrect: true,
      score: Math.max(scorePct, 70),
      tier: "correct",
      matchedKeywords: matchedCore.slice(0, 8),
      missingKeywords: missingCore.slice(0, 4),
      feedbackAr:
        missingCore.length === 0
          ? `إجابة ممتازة ومكتملة! (${Math.max(scorePct, 90)}%)`
          : `إجابة صحيحة! ذكرت النقاط الأساسية المطلوبة (${Math.max(scorePct, 70)}%).`,
    };
  }

  if (contradicted) {
    return {
      isCorrect: false,
      score: Math.min(scorePct, 30),
      tier: "wrong",
      matchedKeywords: matchedCore.slice(0, 6),
      missingKeywords: missingCore.slice(0, 6),
      feedbackAr:
        "إجابة غير صحيحة — فيها عكس للمعنى المقصود في الكتاب، راجع الإجابة النموذجية.",
    };
  }

  if (matchedCore.length >= 1 && scorePct >= 20) {
    return {
      isCorrect: false,
      score: scorePct,
      tier: "partial",
      matchedKeywords: matchedCore.slice(0, 6),
      missingKeywords: missingCore.slice(0, 6),
      feedbackAr: `إجابة ناقصة (${scorePct}%) — ذكرت جزء من الفكرة لكن لسه ناقص عناصر أساسية من الكتاب.`,
    };
  }

  return {
    isCorrect: false,
    score: scorePct,
    tier: "wrong",
    matchedKeywords: matchedCore.slice(0, 6),
    missingKeywords: missingCore.slice(0, 6),
    feedbackAr:
      "إجابة غير صحيحة — لا تطابق العناصر الأساسية في الإجابة النموذجية من الكتاب.",
  };
}
