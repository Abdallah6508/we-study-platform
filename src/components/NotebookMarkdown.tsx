"use client";

import React, { useState } from "react";
import { Check, Copy, Terminal } from "lucide-react";
import { renderBidiNodes } from "@/components/BidiText";
import type { TextDirection } from "@/lib/bidi";

type ListItemNode = {
  text: string;
  ordered: boolean;
  num?: string;
  isFocus: boolean;
  children: { text: string; ordered: boolean; num?: string; isFocus: boolean }[];
};

type Block =
  | { type: "hr" }
  | { type: "h3"; text: string }
  | { type: "h4"; text: string }
  | { type: "code"; lang: string; code: string }
  | { type: "table"; headers: string[]; rows: string[][] }
  | { type: "focus"; text: string }
  | { type: "list"; ordered: boolean; items: ListItemNode[] }
  | { type: "p"; text: string };

function unescapeProse(text: string): string {
  return text
    .replace(/&amp;/g, "&")
    .replace(/\\([.*_`#\-()[\]|%])/g, "$1");
}

function isFocusLine(text: string): boolean {
  return text.trimStart().startsWith("🎯");
}

function splitTableRow(line: string): string[] {
  let trimmed = line.trim();
  if (trimmed.startsWith("|")) trimmed = trimmed.slice(1);
  if (/(?<!\\)\|$/.test(trimmed)) trimmed = trimmed.slice(0, -1);
  return trimmed.split(/(?<!\\)\|/).map((c) => c.trim());
}

function isTableSeparator(line: string): boolean {
  const t = line.trim();
  if (!t.includes("-") || !t.includes("|")) return false;
  return /^\|?[\s:|-]+\|?$/.test(t);
}

function parseBlocks(raw: string): Block[] {
  const normalized = raw.replace(/\r\n/g, "\n").trim();
  if (!normalized) return [];

  const lines = normalized.split("\n");
  const blocks: Block[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // Fenced code block
    const fenceMatch = trimmed.match(/^```([a-zA-Z0-9_\-\s]*)$/);
    if (fenceMatch) {
      const lang = fenceMatch[1].trim();
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      if (i < lines.length) i++; // skip closing fence
      blocks.push({ type: "code", lang, code: codeLines.join("\n") });
      continue;
    }

    // Horizontal rule
    if (/^(?:---+|\*\*\*+)$/.test(trimmed)) {
      blocks.push({ type: "hr" });
      i++;
      continue;
    }

    // Headings (#### before ###)
    const h4Match = trimmed.match(/^####\s+(.*)$/);
    if (h4Match) {
      blocks.push({ type: "h4", text: unescapeProse(h4Match[1].trim()) });
      i++;
      continue;
    }
    const h3Match = trimmed.match(/^#{1,3}\s+(.*)$/);
    if (h3Match) {
      blocks.push({ type: "h3", text: unescapeProse(h3Match[1].trim()) });
      i++;
      continue;
    }

    // Markdown pipe table
    if (
      trimmed.includes("|") &&
      i + 1 < lines.length &&
      isTableSeparator(lines[i + 1])
    ) {
      const headers = splitTableRow(lines[i]).map(unescapeProse);
      i += 2; // skip header + separator
      const rows: string[][] = [];
      while (i < lines.length) {
        const rTrim = lines[i].trim();
        if (!rTrim || !rTrim.includes("|")) break;
        rows.push(splitTableRow(lines[i]).map(unescapeProse));
        i++;
      }
      blocks.push({ type: "table", headers, rows });
      continue;
    }

    // Lists (unordered *, -, • or ordered 1. / 1\.)
    const ulRegex = /^(\s*)(?:\*|-|•)\s+(.*)$/;
    const olRegex = /^(\s*)(\d+)\\?\.\s+(.*)$/;

    if (ulRegex.test(line) || olRegex.test(line)) {
      const items: ListItemNode[] = [];
      let topOrdered = olRegex.test(line);

      while (i < lines.length) {
        const cur = lines[i];
        if (!cur.trim()) {
          // Check if next non-empty line continues an indented sub-list or same list
          break;
        }
        const mUl = cur.match(ulRegex);
        const mOl = cur.match(olRegex);
        if (!mUl && !mOl) break;

        const indent = (mUl ? mUl[1] : mOl![1]).replace(/\t/g, "  ").length;
        const isOrd = Boolean(mOl);
        const num = mOl ? mOl[2] : undefined;
        const text = unescapeProse((mUl ? mUl[2] : mOl![3]).trim());
        const focus = isFocusLine(text);

        if (indent >= 2 && items.length > 0 && !focus) {
          items[items.length - 1].children.push({
            text,
            ordered: isOrd,
            num,
            isFocus: false,
          });
        } else {
          if (items.length === 0) topOrdered = isOrd;
          items.push({
            text,
            ordered: isOrd,
            num,
            isFocus: focus,
            children: [],
          });
        }
        i++;
      }

      // Split out any 🎯 focus items into standalone callout blocks in document order
      let acc: ListItemNode[] = [];
      const flushAcc = () => {
        if (acc.length > 0) {
          blocks.push({ type: "list", ordered: acc[0].ordered, items: acc });
          acc = [];
        }
      };

      for (const item of items) {
        if (item.isFocus) {
          flushAcc();
          blocks.push({ type: "focus", text: item.text });
        } else {
          if (acc.length > 0 && acc[0].ordered !== item.ordered) {
            flushAcc();
          }
          acc.push(item);
        }
      }
      flushAcc();
      // suppress unused variable warning
      void topOrdered;
      continue;
    }

    // Standalone paragraph (merge consecutive plain lines until blank or block start)
    const paraLines: string[] = [];
    while (i < lines.length) {
      const cur = lines[i];
      const curTrim = cur.trim();
      if (
        !curTrim ||
        /^```/.test(curTrim) ||
        /^(?:---+|\*\*\*+)$/.test(curTrim) ||
        /^#{1,4}\s+/.test(curTrim) ||
        ulRegex.test(cur) ||
        olRegex.test(cur) ||
        (curTrim.includes("|") &&
          i + 1 < lines.length &&
          isTableSeparator(lines[i + 1]))
      ) {
        break;
      }
      paraLines.push(curTrim);
      i++;
    }
    const joined = unescapeProse(paraLines.join(" "));
    if (isFocusLine(joined)) {
      blocks.push({ type: "focus", text: joined });
    } else if (joined) {
      blocks.push({ type: "p", text: joined });
    }
  }

  return blocks;
}

function renderMathInline(latex: string, keyPrefix: string): React.ReactNode {
  let expr = latex.trim();

  // Unwrap \text{...} and \mathbf{...}
  expr = expr.replace(/\\(?:text|mathbf)\{([^}]*)\}/g, "$1");

  // Convert \sqrt{...}
  expr = expr.replace(/\\sqrt\{([^}]*)\}/g, (_, inner: string) =>
    inner.length === 1 ? `√${inner}` : `√(${inner})`
  );

  // Convert \frac{a}{b} (iterate up to 3 times for nested simple fracs)
  for (let pass = 0; pass < 3; pass++) {
    const next = expr.replace(
      /\\frac\{([^{}]+)\}\{([^{}]+)\}/g,
      (_, a: string, b: string) => {
        const simpleA = /^[A-Za-z0-9α-ωΑ-ΩΦΔΩμλνητθπσρ]+$/.test(a.trim());
        const simpleB = /^[A-Za-z0-9α-ωΑ-ΩΦΔΩμλνητθπσρ]+$/.test(b.trim());
        return `${simpleA ? a.trim() : `(${a.trim()})`}/${simpleB ? b.trim() : `(${b.trim()})`}`;
      }
    );
    if (next === expr) break;
    expr = next;
  }

  // Convert ^\circ before general superscripts
  expr = expr.replace(/\^\{\\circ\}|\^\\circ|\\circ/g, "°");

  const replacements: [RegExp, string][] = [
    [/\\Leftrightarrow/g, "⇔"],
    [/\\Rightarrow/g, "⇒"],
    [/\\propto/g, "∝"],
    [/\\approx/g, "≈"],
    [/\\infty/g, "∞"],
    [/\\Delta/g, "Δ"],
    [/\\Omega/g, "Ω"],
    [/\\alpha/g, "α"],
    [/\\gamma/g, "γ"],
    [/\\theta/g, "θ"],
    [/\\lambda/g, "λ"],
    [/\\sigma/g, "σ"],
    [/\\omega/g, "ω"],
    [/\\times/g, "×"],
    [/\\cdot/g, "·"],
    [/\\beta/g, "β"],
    [/\\perp/g, "⊥"],
    [/\\dots/g, "…"],
    [/\\Phi/g, "Φ"],
    [/\\tau/g, "τ"],
    [/\\eta/g, "η"],
    [/\\rho/g, "ρ"],
    [/\\sim/g, "~"],
    [/\\sin/g, "sin"],
    [/\\cos/g, "cos"],
    [/\\tan/g, "tan"],
    [/\\max/g, "max"],
    [/\\min/g, "min"],
    [/\\AA/g, "Å"],
    [/\\mu/g, "μ"],
    [/\\nu/g, "ν"],
    [/\\pi/g, "π"],
    [/\\to/g, "→"],
    [/\\ge/g, "≥"],
    [/\\le/g, "≤"],
    [/\\ne/g, "≠"],
    [/\\pm/g, "±"],
    [/\\gg/g, "≫"],
    [/\\ll/g, "≪"],
    [/\\%/g, "%"],
    [/\\\|/g, "|"],
  ];

  for (const [re, sym] of replacements) {
    expr = expr.replace(re, sym);
  }

  const nodes: React.ReactNode[] = [];
  const subSupRe = /(\^\{[^}]+\}|\^[A-Za-z0-9+\-]|_\{[^}]+\}|_[A-Za-z0-9+\-])/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let idx = 0;

  while ((m = subSupRe.exec(expr)) !== null) {
    if (m.index > last) {
      nodes.push(expr.slice(last, m.index));
    }
    const tok = m[0];
    const isSup = tok.startsWith("^");
    const inner = tok.startsWith("^{") || tok.startsWith("_{")
      ? tok.slice(2, -1)
      : tok.slice(1);
    if (isSup) {
      nodes.push(
        <sup key={`${keyPrefix}_sup_${idx++}`} className="text-[0.75em]">
          {inner}
        </sup>
      );
    } else {
      nodes.push(
        <sub key={`${keyPrefix}_sub_${idx++}`} className="text-[0.75em]">
          {inner}
        </sub>
      );
    }
    last = m.index + tok.length;
  }

  if (last < expr.length) {
    nodes.push(expr.slice(last));
  }

  return (
    <bdi key={keyPrefix} dir="ltr" className="bidi-ltr inline-block font-medium">
      {nodes}
    </bdi>
  );
}

function renderInline(
  text: string,
  baseDir: TextDirection = "ltr"
): React.ReactNode[] {
  const parts: React.ReactNode[] = [];
  // Handle <br> / <br/> splits first
  const segments = text.split(/<br\s*\/?>/gi);

  segments.forEach((seg, segIdx) => {
    if (segIdx > 0) {
      parts.push(<br key={`br_${segIdx}`} />);
    }

    // Tokenize inline code, inline math $...$, bold+italic, bold, and italic
    const pattern =
      /(`[^`]+`|\$[^$\n]+\$|\*\*\*[^*]+?\*\*\*|\*\*[^*]+?\*\*|\*[^\s*](?:[^*]*?[^\s*])?\*)/g;
    let lastIndex = 0;
    let match: RegExpExecArray | null;
    let tokIdx = 0;

    while ((match = pattern.exec(seg)) !== null) {
      if (match.index > lastIndex) {
        parts.push(
          <React.Fragment key={`p_${segIdx}_${tokIdx++}`}>
            {renderBidiNodes(seg.slice(lastIndex, match.index), baseDir, `p_${segIdx}_${tokIdx}`)}
          </React.Fragment>
        );
      }
      const token = match[0];
      const key = `t_${segIdx}_${tokIdx++}`;

      if (token.startsWith("`") && token.endsWith("`")) {
        parts.push(
          <code
            key={key}
            dir="ltr"
            className="bidi-ltr mx-0.5 inline rounded-md border border-[var(--border-soft)] bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono text-[0.88em] font-medium text-[var(--accent)] break-words [box-decoration-break:clone]"
          >
            {token.slice(1, -1)}
          </code>
        );
      } else if (token.startsWith("$") && token.endsWith("$")) {
        parts.push(renderMathInline(token.slice(1, -1), key));
      } else if (token.startsWith("***") && token.endsWith("***")) {
        parts.push(
          <strong key={key} className="font-bold italic text-[var(--text-primary)]">
            {renderInline(token.slice(3, -3), baseDir)}
          </strong>
        );
      } else if (token.startsWith("**") && token.endsWith("**")) {
        parts.push(
          <strong key={key} className="font-bold text-[var(--text-primary)]">
            {renderInline(token.slice(2, -2), baseDir)}
          </strong>
        );
      } else if (token.startsWith("*") && token.endsWith("*")) {
        parts.push(
          <em key={key} className="italic text-[var(--text-secondary)]">
            {renderInline(token.slice(1, -1), baseDir)}
          </em>
        );
      }

      lastIndex = match.index + token.length;
    }

    if (lastIndex < seg.length) {
      parts.push(
        <React.Fragment key={`tail_${segIdx}`}>
          {renderBidiNodes(seg.slice(lastIndex), baseDir, `tail_${segIdx}`)}
        </React.Fragment>
      );
    }
  });

  return parts;
}

export function NotebookMarkdown({
  content,
  isArabic = false,
  hideFocusCallout = false,
}: {
  content: string;
  isArabic?: boolean;
  hideFocusCallout?: boolean;
}) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const blocks = parseBlocks(content);
  const baseDir: TextDirection = isArabic ? "rtl" : "ltr";

  const bodySizeClass = isArabic
    ? "text-[18.5px] sm:text-[19.5px] leading-[2.0]"
    : "text-[17px] sm:text-[18px] leading-[1.85]";

  function handleCopy(key: string, text: string) {
    navigator.clipboard?.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1500);
  }

  return (
    <div dir={baseDir} className={`space-y-4 text-[var(--text-primary)] ${bodySizeClass}`}>
      {blocks.map((block, bIdx) => {
        const key = `b_${bIdx}`;

        if (block.type === "hr") {
          return (
            <hr
              key={key}
              className="my-7 border-[var(--border-soft)]"
            />
          );
        }

        if (block.type === "h3") {
          return (
            <h3
              key={key}
              className="mt-7 mb-3.5 text-xl font-bold tracking-tight text-[var(--text-primary)] sm:text-2xl"
            >
              {renderInline(block.text, baseDir)}
            </h3>
          );
        }

        if (block.type === "h4") {
          return (
            <h4
              key={key}
              className="mt-5 mb-2.5 text-lg font-bold text-[var(--text-primary)] sm:text-xl"
            >
              {renderInline(block.text, baseDir)}
            </h4>
          );
        }

        if (block.type === "p") {
          return (
            <p key={key} className="text-[var(--text-primary)]">
              {renderInline(block.text, baseDir)}
            </p>
          );
        }

        if (block.type === "focus") {
          if (hideFocusCallout) return null;
          return (
            <div
              key={key}
              className="my-4 rounded-xl border-s-4 border-[var(--accent)] bg-[var(--bg-accent-soft)]/70 px-4 py-3.5 text-[var(--text-primary)]"
            >
              {renderInline(block.text, baseDir)}
            </div>
          );
        }

        if (block.type === "code") {
          const cid = `code_${bIdx}`;
          return (
            <div
              key={key}
              dir="ltr"
              className="my-4 overflow-hidden rounded-xl border border-[var(--border-soft)] bg-[var(--bg-page)] text-left"
            >
              <div className="flex items-center justify-between border-b border-[var(--border-soft)] bg-[var(--bg-subtle)] px-4 py-2 text-xs">
                <span className="flex items-center gap-1.5 font-semibold text-[var(--text-primary)]">
                  <Terminal className="h-3.5 w-3.5 text-[var(--accent)]" />
                  <span>{block.lang ? block.lang.toUpperCase() : "CODE / FORMULA"}</span>
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy(cid, block.code)}
                  className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-surface)]"
                >
                  {copiedKey === cid ? (
                    <Check className="h-3.5 w-3.5 text-[var(--success)]" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  <span>
                    {copiedKey === cid
                      ? isArabic
                        ? "اتنسخ"
                        : "Copied"
                      : isArabic
                        ? "نسخ"
                        : "Copy"}
                  </span>
                </button>
              </div>
              <pre
                dir="ltr"
                className="overflow-x-auto p-4 text-left font-mono text-[14.5px] leading-7 text-[var(--text-primary)] sm:text-[15.5px]"
              >
                <code>{block.code}</code>
              </pre>
            </div>
          );
        }

        if (block.type === "table") {
          return (
            <div
              key={key}
              className="my-5 overflow-x-auto rounded-xl border border-[var(--border-soft)]"
            >
              <table
                dir={isArabic ? "rtl" : "ltr"}
                className={`w-full border-collapse text-[15.5px] leading-7 sm:text-[16.5px] ${
                  isArabic ? "text-right" : "text-left"
                }`}
              >
                <thead>
                  <tr className="bg-[var(--bg-subtle)]">
                    {block.headers.map((h, hIdx) => (
                      <th
                        key={hIdx}
                        className="border-b border-[var(--border-soft)] px-4 py-3 font-bold text-[var(--text-primary)]"
                      >
                        {renderInline(h, baseDir)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {block.rows.map((row, rIdx) => (
                    <tr
                      key={rIdx}
                      className="border-b border-[var(--border-soft)] last:border-b-0 odd:bg-[var(--bg-surface)] even:bg-[var(--bg-page)]/40"
                    >
                      {row.map((cell, cIdx) => (
                        <td
                          key={cIdx}
                          className="px-4 py-3 align-top text-[var(--text-primary)]"
                        >
                          {renderInline(cell, baseDir)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }

        if (block.type === "list") {
          const ListTag = block.ordered ? "ol" : "ul";
          const listStyle = block.ordered
            ? "list-decimal ps-6 space-y-2.5"
            : "list-disc ps-6 space-y-2.5";

          return (
            <ListTag key={key} className={listStyle}>
              {block.items.map((item, iIdx) => (
                <li key={iIdx} className="marker:text-[var(--accent)]">
                  <div>{renderInline(item.text, baseDir)}</div>
                  {item.children.length > 0 && (
                    <ul
                      className={
                        item.children[0].ordered
                          ? "mt-2 list-decimal space-y-2 ps-6"
                          : "mt-2 list-[circle] space-y-2 ps-6"
                      }
                    >
                      {item.children.map((child, cIdx) => (
                        <li key={cIdx} className="marker:text-[var(--text-muted)]">
                          {renderInline(child.text, baseDir)}
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ListTag>
          );
        }

        return null;
      })}
    </div>
  );
}
