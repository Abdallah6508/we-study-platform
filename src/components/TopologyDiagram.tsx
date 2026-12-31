"use client";

import React, { useEffect, useState } from "react";
import { Maximize2, Network, Table2, X } from "lucide-react";
import { BidiText } from "@/components/BidiText";
import { TopologySvgCanvas } from "@/components/TopologySvgCanvas";
import { AddressingTableView } from "@/components/AddressingTableView";
import type { AddressingRow, TopologySpec } from "@/types/practical";

export function TopologyDiagram({
  topology,
  addressingTable,
  compact = false,
  defaultShowTable = true,
}: {
  topology: TopologySpec;
  addressingTable?: AddressingRow[];
  compact?: boolean;
  defaultShowTable?: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const [showTable, setShowTable] = useState(defaultShowTable && !compact);

  useEffect(() => {
    if (!expanded) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setExpanded(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [expanded]);

  return (
    <div className="overflow-hidden rounded-xl border border-[var(--border-soft)] bg-[var(--bg-surface)]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-soft)] bg-[var(--bg-subtle)]/60 px-3.5 py-2.5">
        <div className="flex items-center gap-2">
          <Network className="h-4 w-4 shrink-0 text-[var(--accent)]" />
          <div className="min-w-0">
            <h4 className="truncate text-xs font-bold text-[var(--text-primary)] sm:text-sm">
              <BidiText text={topology.titleAr} />
            </h4>
            {topology.titleEn && !compact && (
              <p
                dir="ltr"
                className="truncate text-left text-[11px] text-[var(--text-muted)]"
              >
                {topology.titleEn}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {addressingTable && addressingTable.length > 0 && (
            <button
              type="button"
              onClick={() => setShowTable((s) => !s)}
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] font-semibold text-[var(--text-secondary)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              <Table2 className="h-3.5 w-3.5" />
              <span>
                <BidiText
                  text={
                    showTable
                      ? "إخفاء جدول الـ IPs"
                      : `جدول الـ IPs (${addressingTable.length})`
                  }
                />
              </span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setExpanded(true)}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] px-2 py-1 text-[11px] font-semibold text-[var(--text-secondary)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
            title="تكبير الرسمة بملء الشاشة"
          >
            <Maximize2 className="h-3.5 w-3.5" />
            {!compact && <span>تكبير</span>}
          </button>
        </div>
      </div>

      <div className={compact ? "p-2" : "p-3 sm:p-4"}>
        <TopologySvgCanvas topology={topology} />
      </div>

      {topology.legendAr && topology.legendAr.length > 0 && !compact && (
        <div className="border-t border-[var(--border-soft)] bg-[var(--bg-page)]/60 px-4 py-2.5 text-xs text-[var(--text-secondary)]">
          <ul className="space-y-1">
            {topology.legendAr.map((item, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
                <span>
                  <BidiText text={item} />
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {showTable && addressingTable && addressingTable.length > 0 && (
        <div className="border-t border-[var(--border-soft)]">
          <div className="bg-[var(--bg-subtle)]/40 px-3.5 py-2 text-[11px] font-bold text-[var(--text-primary)]">
            <BidiText text="جدول العناوين (IP Addressing Table)" />
          </div>
          <AddressingTableView rows={addressingTable} />
        </div>
      )}

      {expanded && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={topology.titleAr}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <button
            type="button"
            aria-label="إغلاق عرض التوبولوجي بملء الشاشة"
            onClick={() => setExpanded(false)}
            className="fixed inset-0 bg-black/55"
          />
          <div className="calm-card relative z-10 max-h-[92vh] w-full max-w-6xl overflow-y-auto p-4 sm:p-6">
            <div className="mb-3 flex items-center justify-between border-b border-[var(--border-soft)] pb-3">
              <div>
                <h3 className="text-base font-bold text-[var(--text-primary)]">
                  <BidiText text={topology.titleAr} />
                </h3>
                {topology.titleEn && (
                  <p dir="ltr" className="text-left text-xs text-[var(--text-muted)]">
                    {topology.titleEn}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setExpanded(false)}
                className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-subtle)]"
                aria-label="إغلاق"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <TopologySvgCanvas topology={topology} />

            {addressingTable && addressingTable.length > 0 && (
              <AddressingTableView rows={addressingTable} bordered />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
