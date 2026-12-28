"use client";

import React from "react";
import {
  detectParagraphDir,
  splitBidiRuns,
  type TextDirection,
} from "@/lib/bidi";

/**
 * Renders inline text with automatic Unicode Bidirectional Isolation (`<bdi>`)
 * around embedded English / CLI / IP / Math islands inside Arabic text
 * (or Arabic islands inside English text) so words, colons, parentheses, IPs,
 * ranges, and equations never collide or reverse visually.
 */
export function renderBidiNodes(
  text: string,
  baseDir: TextDirection = "rtl",
  keyPrefix = "bd"
): React.ReactNode {
  if (!text) return null;
  const runs = splitBidiRuns(text, baseDir);
  if (runs.length === 1 && runs[0].dir === "neutral") {
    return runs[0].text;
  }

  return runs.map((run, idx) => {
    if (run.dir === "neutral") {
      return <React.Fragment key={`${keyPrefix}_${idx}`}>{run.text}</React.Fragment>;
    }
    return (
      <bdi
        key={`${keyPrefix}_${idx}`}
        dir={run.dir}
        className={run.dir === "ltr" ? "bidi-ltr" : "bidi-rtl"}
      >
        {run.text}
      </bdi>
    );
  });
}

export function BidiText({
  text,
  dir = "rtl",
  className,
}: {
  text: string;
  dir?: TextDirection | "auto";
  className?: string;
}) {
  const resolvedDir: TextDirection =
    dir === "auto" ? detectParagraphDir(text) : dir;
  const content = renderBidiNodes(text, resolvedDir);

  if (className) {
    return (
      <span dir={resolvedDir} className={`bidi-isolate ${className}`}>
        {content}
      </span>
    );
  }

  return <>{content}</>;
}

/**
 * Multi-line block component where each line automatically gets the right
 * paragraph direction (`rtl` for Arabic/mixed, `ltr` for pure English/CLI)
 * and inline `<bdi>` isolation.
 */
export function BidiBlock({
  text,
  baseDir = "auto",
  className = "",
}: {
  text: string;
  baseDir?: TextDirection | "auto";
  className?: string;
}) {
  const lines = text.split("\n");
  if (lines.length === 1) {
    const resolvedDir =
      baseDir === "auto" ? detectParagraphDir(text) : baseDir;
    return (
      <span
        dir={resolvedDir}
        className={`block ${
          resolvedDir === "ltr" ? "text-left" : "text-right"
        } ${className}`}
      >
        {renderBidiNodes(text, resolvedDir)}
      </span>
    );
  }

  return (
    <div className={`space-y-1.5 ${className}`}>
      {lines.map((line, i) => {
        if (!line.trim()) return <div key={i} className="h-1" />;
        const resolvedDir =
          baseDir === "auto" ? detectParagraphDir(line) : baseDir;
        return (
          <p
            key={i}
            dir={resolvedDir}
            className={resolvedDir === "ltr" ? "text-left" : "text-right"}
          >
            {renderBidiNodes(line, resolvedDir, `bl_${i}`)}
          </p>
        );
      })}
    </div>
  );
}
