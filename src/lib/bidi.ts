/**
 * Bidirectional (BiDi) text segmentation & direction detection utilities.
 *
 * Prevents Arabic (RTL) and English / CLI / IP / Math (LTR) text from scrambling
 * or colliding when mixed on the same line by isolating embedded opposite-direction
 * islands inside semantic `<bdi dir="ltr">` / `<bdi dir="rtl">` boundaries.
 */

export type TextDirection = "rtl" | "ltr";

export interface BidiRun {
  text: string;
  dir: TextDirection | "neutral";
}

const ARABIC_CHAR_RE =
  /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;
const ARABIC_LETTER_RE =
  /[\u0621-\u064A\u0671-\u06D3\u06FA-\u06FF]/;
const STRONG_LTR_RE = /[A-Za-z\u0370-\u03FF\u00B5\u00C5\u212B]/;
const DIGIT_RE = /[0-9]/;
const MATH_SUPER_SUB_RE = /[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁼⁽⁾₀₁₂₃₄₅₆₇₈₉°′″]/;

// Characters that can appear inside an LTR phrase, CLI command, IP, path, URL, or math formula.
const LTR_INNER_RE =
  /[A-Za-z0-9\u0370-\u03FF\u00B2\u00B3\u00B5\u00B9\u00C5\u212B\u2070-\u209F°′″ \.,:;\/\\\-−–—_+=*×·÷±≈≠≤≥∝⇒⇔→√∞∂∫∑∏⊥∥∠△∩∪∈∉⊂⊃⊆⊇∅^%#@$&|~!?'"()[\]{}<>•]/;

// Characters that ALWAYS break an LTR run in an Arabic sentence (Arabic script, Arabic arrows, guillemets, newlines).
function isLtrBreakChar(ch: string): boolean {
  return (
    ARABIC_CHAR_RE.test(ch) ||
    ch === "\n" ||
    ch === "\r" ||
    ch === "\t" ||
    ch === "«" ||
    ch === "»" ||
    ch === "←" ||
    ch === "⇐"
  );
}

export function hasArabicText(text: string): boolean {
  return ARABIC_CHAR_RE.test(text);
}

export function hasLatinOrMathText(text: string): boolean {
  return STRONG_LTR_RE.test(text);
}

/**
 * Determine the natural base paragraph direction for a standalone line or block.
 *
 * Key rule:
 * - Purely English / CLI / math lines (no Arabic letters) -> "ltr".
 * - English labels with an Arabic gloss only inside parentheses, e.g. "True (صح)" or
 *   "1) Information Security (ص 8)" -> "ltr".
 * - Any sentence containing Arabic words outside parentheses (even if it starts with
 *   English like "Telnet يستخدم TCP Port 23" or "hostname R1 ثم ip domain-name...") -> "rtl".
 */
export function detectParagraphDir(
  text: string,
  fallback: TextDirection = "rtl"
): TextDirection {
  const cleaned = text
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`[^`]*`/g, (m) => m.slice(1, -1))
    .replace(/[*_~>#]/g, " ")
    .trim();

  if (!cleaned) return fallback;

  const arAll = (cleaned.match(/[\u0621-\u064A\u0671-\u06D3]/g) || []).length;
  const enAll = (cleaned.match(/[A-Za-z]/g) || []).length;

  if (arAll === 0) {
    if (enAll > 0) return "ltr";
    // Pure numeric/IP/formula line (e.g. "192.168.1.1/24" or "2 + 2 = 4")
    if (/[0-9]/.test(cleaned) && /[./:=+\-×÷<>]/.test(cleaned)) return "ltr";
    return fallback;
  }

  // Strip parenthesized Arabic glosses like "(صح)" or "(ص 8)" or "(غير آمن)" to see
  // if the main sentence itself is purely English.
  const withoutParenArabic = cleaned.replace(
    /\([^()]*[\u0621-\u064A\u0671-\u06D3][^()]*\)/g,
    " "
  );
  const arOutside = (
    withoutParenArabic.match(/[\u0621-\u064A\u0671-\u06D3]/g) || []
  ).length;

  if (arOutside === 0 && enAll >= 2) {
    return "ltr";
  }

  return "rtl";
}

/**
 * Check if a leading "(" starts a math/code expression that continues with LTR
 * tokens AFTER its matching ")" (e.g. "(x + 1)(x - 1) = x² - 1"), as opposed to
 * a normal Arabic parenthetical gloss like "(Economic Problem)".
 */
function isMathGroupOpenParen(text: string, idx: number): boolean {
  if (text[idx] !== "(") return false;
  const next = text[idx + 1];
  if (!next || (!STRONG_LTR_RE.test(next) && !DIGIT_RE.test(next) && next !== "-" && next !== "−" && next !== "+" && next !== "√")) {
    return false;
  }
  let depth = 0;
  let j = idx;
  while (j < text.length) {
    const ch = text[j];
    if (isLtrBreakChar(ch) || !LTR_INNER_RE.test(ch)) return false;
    if (ch === "(") depth++;
    else if (ch === ")") {
      depth--;
      if (depth === 0) {
        // Look past optional spaces to see if LTR math/code immediately continues
        let k = j + 1;
        while (k < text.length && text[k] === " ") k++;
        const after = text[k];
        if (!after || isLtrBreakChar(after)) return false;
        return (
          after === "(" ||
          after === "^" ||
          after === "=" ||
          after === "+" ||
          after === "-" ||
          after === "−" ||
          after === "*" ||
          after === "×" ||
          after === "·" ||
          after === "/" ||
          after === "÷" ||
          MATH_SUPER_SUB_RE.test(after)
        );
      }
    }
    j++;
  }
  return false;
}

/**
 * Check if a straight quote at `idx` wraps a purely LTR phrase (e.g. `'kick off'`, `"terminal length 0"`).
 */
function isPureLtrQuotedSpan(text: string, idx: number): boolean {
  const q = text[idx];
  if (q !== "'" && q !== '"') return false;
  const next = text[idx + 1];
  if (!next || (!STRONG_LTR_RE.test(next) && !DIGIT_RE.test(next) && next !== "/" && next !== "-" && next !== ".")) {
    return false;
  }
  // Ensure preceding char isn't alphanumeric (that would be an apostrophe or closing quote)
  if (idx > 0 && (STRONG_LTR_RE.test(text[idx - 1]) || DIGIT_RE.test(text[idx - 1]))) {
    return false;
  }
  for (let j = idx + 1; j < text.length && j - idx <= 90; j++) {
    const ch = text[j];
    if (isLtrBreakChar(ch)) return false;
    if (ch === q) {
      return j > idx + 1;
    }
    if (!LTR_INNER_RE.test(ch)) return false;
  }
  return false;
}

/**
 * Check whether a digit at `idx` begins a compound LTR expression (IP, CIDR, numeric range,
 * ratio, version, math formula, number+unit, or space-separated CLI numeric args like `5 0`)
 * rather than a plain standalone Arabic-context number (like "5 دقائق" or list item "1)").
 */
function isCompoundNumberStart(text: string, idx: number): boolean {
  // Scan ahead while still inside potential LTR token cluster (before Arabic or break)
  let j = idx;
  let hasAlpha = false;
  let hasDotDigit = false;
  let hasSlashDigit = false;
  let hasRangeDashDigit = false;
  let hasMathOp = false;
  let hasPercentOrDegOrSuper = false;
  let hasTwoSpacedNums = false;

  // Read initial digits
  while (j < text.length && DIGIT_RE.test(text[j])) j++;

  // Quick check: list item like "1) " or "2. " followed by Arabic -> NOT an LTR island
  if (j < text.length && (text[j] === ")" || text[j] === ".")) {
    const afterSep = text[j + 1];
    if (!afterSep || afterSep === " ") {
      let k = j + 1;
      while (k < text.length && text[k] === " ") k++;
      if (k >= text.length || isLtrBreakChar(text[k])) {
        return false;
      }
    }
  }

  let k = j;
  while (k < text.length && !isLtrBreakChar(text[k]) && LTR_INNER_RE.test(text[k])) {
    const ch = text[k];
    const next = text[k + 1] || "";

    if (STRONG_LTR_RE.test(ch)) {
      hasAlpha = true;
      break;
    }
    if (ch === "." && DIGIT_RE.test(next)) {
      hasDotDigit = true;
    }
    if (ch === "/" && (DIGIT_RE.test(next) || (next === " " && DIGIT_RE.test(text[k + 2] || "")))) {
      hasSlashDigit = true;
    }
    if (
      (ch === "-" || ch === "–") &&
      (DIGIT_RE.test(next) || next === ".")
    ) {
      hasRangeDashDigit = true;
    }
    if (
      ch === "×" ||
      ch === "÷" ||
      ch === "=" ||
      ch === "+" ||
      ch === "±" ||
      ch === "≈" ||
      ch === "≠" ||
      ch === "≤" ||
      ch === "≥" ||
      ch === "^" ||
      ch === "·"
    ) {
      hasMathOp = true;
    }
    if (ch === "%" || ch === "°" || MATH_SUPER_SUB_RE.test(ch)) {
      hasPercentOrDegOrSuper = true;
    }
    if (ch === " " && DIGIT_RE.test(next)) {
      hasTwoSpacedNums = true;
    }
    // Stop lookahead at closing paren/bracket/colon/semicolon that likely ends the context
    if (ch === ")" || ch === "]" || ch === "}" || ch === ":" || ch === ";") {
      break;
    }
    k++;
  }

  return (
    hasAlpha ||
    hasDotDigit ||
    hasSlashDigit ||
    hasRangeDashDigit ||
    hasMathOp ||
    hasPercentOrDegOrSuper ||
    hasTwoSpacedNums
  );
}

/**
 * Determine whether index `i` can start an LTR island inside an RTL base string.
 */
function canStartLtrIsland(text: string, i: number): boolean {
  const ch = text[i];
  const next = text[i + 1] || "";
  const prev = i > 0 ? text[i - 1] : "";

  if (STRONG_LTR_RE.test(ch)) return true;

  if (DIGIT_RE.test(ch)) {
    return isCompoundNumberStart(text, i);
  }

  // Leading CLI/math prefix immediately attached to Latin/Greek/digit (e.g. -sV, -4, /ip, .1–.10, $HOME, √2)
  if (ch === "/" || ch === "." || ch === "~" || ch === "$" || ch === "@") {
    const prevIsNeutralBoundary =
      i === 0 || prev === " " || prev === "(" || prev === "[" || prev === ":" || prev === "«" || prev === '"' || prev === "'";
    if (prevIsNeutralBoundary && (STRONG_LTR_RE.test(next) || DIGIT_RE.test(next))) {
      return true;
    }
  }

  if (ch === "-" || ch === "−" || ch === "+" || ch === "±" || ch === "√") {
    const prevIsBoundary =
      i === 0 || prev === " " || prev === "(" || prev === "[" || prev === ":" || prev === "«" || prev === "=" || prev === ",";
    if (prevIsBoundary && (STRONG_LTR_RE.test(next) || DIGIT_RE.test(next) || next === "(")) {
      return true;
    }
  }

  if (ch === "(" && isMathGroupOpenParen(text, i)) {
    return true;
  }

  if ((ch === "'" || ch === '"') && isPureLtrQuotedSpan(text, i)) {
    return true;
  }

  return false;
}

/**
 * Scan an LTR island starting at `start` and return its exact trimmed end index.
 */
function scanLtrIslandEnd(text: string, start: number): number {
  let j = start;
  const openParenPositions: number[] = [];
  const openBracketPositions: number[] = [];
  const openBracePositions: number[] = [];

  while (j < text.length) {
    const ch = text[j];
    if (isLtrBreakChar(ch) || !LTR_INNER_RE.test(ch)) {
      break;
    }

    if (ch === "(") {
      openParenPositions.push(j);
    } else if (ch === ")") {
      if (openParenPositions.length === 0) break;
      openParenPositions.pop();
    } else if (ch === "[") {
      openBracketPositions.push(j);
    } else if (ch === "]") {
      if (openBracketPositions.length === 0) break;
      openBracketPositions.pop();
    } else if (ch === "{") {
      openBracePositions.push(j);
    } else if (ch === "}") {
      if (openBracePositions.length === 0) break;
      openBracePositions.pop();
    }

    j++;
  }

  let end = j;

  // If any opener was left unclosed inside this island (because Arabic appeared inside it,
  // e.g. "Telnet (غير آمن)"), roll back to right before the earliest unclosed opener!
  const unclosedIndices = [
    ...openParenPositions,
    ...openBracketPositions,
    ...openBracePositions,
  ];
  if (unclosedIndices.length > 0) {
    const earliest = Math.min(...unclosedIndices);
    if (earliest >= start) {
      end = earliest;
    }
  }

  // Trim trailing whitespace and sentence punctuation that belongs to the outer Arabic prose.
  while (end > start) {
    const last = text[end - 1];
    const prev = end - 2 >= start ? text[end - 2] : "";

    if (last === " ") {
      end--;
      continue;
    }

    // Preserve Cisco/shell prompt markers like R1#, R1(config)#, R1>, C:\>
    if (
      (last === "#" || last === ">") &&
      (STRONG_LTR_RE.test(prev) || DIGIT_RE.test(prev) || prev === ")" || prev === "\\")
    ) {
      break;
    }

    // Preserve trailing "+" in names like TACACS+, C++, A+
    if (last === "+" && (STRONG_LTR_RE.test(prev) || prev === "+")) {
      break;
    }

    // Preserve attached English prefix hyphen like "co-", "pre-", "non-" (must touch Latin letter directly)
    if (last === "-" && /[A-Za-z]/.test(prev)) {
      break;
    }

    // Trim trailing unbalanced quotes (keep math primes like f' or y'' and balanced quoted phrases)
    if (last === '"' || last === "'") {
      const slice = text.slice(start, end);
      const count = (slice.match(new RegExp(last === '"' ? '"' : "'", "g")) || []).length;
      const isMathPrime =
        last === "'" && (STRONG_LTR_RE.test(prev) || prev === "'");
      if (count % 2 === 1 && !isMathPrime) {
        end--;
        continue;
      }
      break;
    }

    if (
      last === "." ||
      last === "," ||
      last === ":" ||
      last === ";" ||
      last === "!" ||
      last === "?" ||
      last === "—" ||
      last === "–" ||
      last === "-" ||
      last === "•" ||
      last === "|" ||
      last === "/" ||
      last === "\\" ||
      last === "(" ||
      last === "[" ||
      last === "{" ||
      last === "<" ||
      last === "&" ||
      last === "=" ||
      last === "×" ||
      last === "·" ||
      last === "+"
    ) {
      end--;
      continue;
    }

    break;
  }

  // If the island stops immediately before an Arabic word (e.g. "ALEX_GW — 25 درجة" or "Unit 18 • 5 دروس")
  // and ends with a separator + plain integer that belongs to the Arabic noun, detach it back to RTL.
  let nextNonSpace = end;
  while (nextNonSpace < text.length && text[nextNonSpace] === " ") {
    nextNonSpace++;
  }
  if (nextNonSpace < text.length && ARABIC_LETTER_RE.test(text[nextNonSpace])) {
    const slice = text.slice(start, end);
    const trailingNumMatch = slice.match(/\s+(?:—|–|-|•|\||\/)\s+\d+$/);
    if (trailingNumMatch && trailingNumMatch.index !== undefined) {
      const prefix = slice.slice(0, trailingNumMatch.index);
      if (STRONG_LTR_RE.test(prefix)) {
        end = start + trailingNumMatch.index;
      }
    }
  }

  return end;
}

function splitLtrIslandsInRtl(text: string): BidiRun[] {
  const runs: BidiRun[] = [];
  let rtlBufStart = 0;
  let i = 0;

  const flushRtl = (upTo: number) => {
    if (upTo > rtlBufStart) {
      runs.push({ text: text.slice(rtlBufStart, upTo), dir: "neutral" });
    }
  };

  while (i < text.length) {
    if (canStartLtrIsland(text, i)) {
      const end = scanLtrIslandEnd(text, i);
      const slice = text.slice(i, end);
      // Confirm the trimmed slice actually contains LTR/compound-numeric substance
      const hasSubstance =
        STRONG_LTR_RE.test(slice) ||
        (DIGIT_RE.test(slice) &&
          (/[./\-–×÷=+±≈≠≤≥^·%°]/.test(slice) ||
            MATH_SUPER_SUB_RE.test(slice) ||
            /\d\s+\d/.test(slice)));

      if (end > i && hasSubstance) {
        flushRtl(i);
        runs.push({ text: slice, dir: "ltr" });
        i = end;
        rtlBufStart = end;
        continue;
      }
    }
    i++;
  }

  flushRtl(text.length);
  return runs;
}

function splitRtlIslandsInLtr(text: string): BidiRun[] {
  const runs: BidiRun[] = [];
  let ltrBufStart = 0;
  let i = 0;

  const flushLtr = (upTo: number) => {
    if (upTo > ltrBufStart) {
      runs.push({ text: text.slice(ltrBufStart, upTo), dir: "neutral" });
    }
  };

  while (i < text.length) {
    if (ARABIC_LETTER_RE.test(text[i])) {
      let j = i + 1;
      while (j < text.length) {
        const ch = text[j];
        if (
          ARABIC_CHAR_RE.test(ch) ||
          ch === " " ||
          ch === "،" ||
          ch === "؛" ||
          ch === "؟" ||
          DIGIT_RE.test(ch)
        ) {
          j++;
        } else {
          break;
        }
      }
      // Trim trailing non-Arabic spaces/digits
      let end = j;
      while (end > i && !ARABIC_CHAR_RE.test(text[end - 1])) {
        end--;
      }
      if (end > i) {
        flushLtr(i);
        runs.push({ text: text.slice(i, end), dir: "rtl" });
        i = end;
        ltrBufStart = end;
        continue;
      }
    }
    i++;
  }

  flushLtr(text.length);
  return runs;
}

/**
 * Split a string into ordered runs where opposite-direction islands are explicitly
 * marked ("ltr" inside an RTL sentence, or "rtl" inside an LTR sentence) so they
 * can be wrapped in `<bdi dir="...">` for crisp, collision-free rendering.
 */
export function splitBidiRuns(
  text: string,
  baseDir: TextDirection = "rtl"
): BidiRun[] {
  if (!text) return [];
  if (baseDir === "rtl") {
    // Fast path: pure Arabic with no Latin/Greek/compound digits
    if (
      !STRONG_LTR_RE.test(text) &&
      !/[0-9][./\-–×÷=+±≈≠≤≥^·%°\u00B2\u00B3\u00B9\u2070-\u209F\s][0-9\u00B2\u00B3\u00B9\u2070-\u209F]?|[0-9][%°\u00B2\u00B3\u00B9\u2070-\u209F]/.test(
        text
      )
    ) {
      return [{ text, dir: "neutral" }];
    }
    return splitLtrIslandsInRtl(text);
  }
  if (!ARABIC_LETTER_RE.test(text)) {
    return [{ text, dir: "neutral" }];
  }
  return splitRtlIslandsInLtr(text);
}

/**
 * Plain-text Unicode Bidirectional Isolate helper (LRI U+2066 / RLI U+2067 / PDI U+2069)
 * for native elements like `<option>` or `title` attributes where `<bdi>` HTML tags cannot be used.
 */
export function wrapBidiUnicode(
  text: string,
  baseDir: TextDirection = "rtl"
): string {
  const runs = splitBidiRuns(text, baseDir);
  if (runs.length === 1 && runs[0].dir === "neutral") return text;
  return runs
    .map((r) => {
      if (r.dir === "ltr") return `\u2066${r.text}\u2069`;
      if (r.dir === "rtl") return `\u2067${r.text}\u2069`;
      return r.text;
    })
    .join("");
}
