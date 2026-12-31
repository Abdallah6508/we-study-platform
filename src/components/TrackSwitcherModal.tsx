"use client";

import React, { useEffect } from "react";
import { X } from "lucide-react";
import { TRACKS } from "@/lib/tracks";
import type { TrackId } from "@/types/curriculum";
import { BidiText } from "@/components/BidiText";
import { TrackIcon } from "@/components/TrackIcon";

export function TrackSwitcherModal({
  open,
  activeTrack,
  onSelect,
  onClose,
}: {
  open: boolean;
  activeTrack: TrackId | null;
  onSelect: (next: TrackId) => void;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="track-switcher-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <button
        type="button"
        aria-label="إغلاق نافذة تغيير القسم"
        onClick={onClose}
        className="fixed inset-0 bg-black/40"
      />
      <div className="calm-card relative z-10 w-full max-w-lg p-6 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2
              id="track-switcher-title"
              className="text-base font-bold text-[var(--text-primary)]"
            >
              تغيير القسم أو الشعبة
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              كل قسم يعرض المواد المشتركة السبع بالإضافة إلى مادة تخصصه فقط
            </p>
          </div>
          <button
            type="button"
            aria-label="إغلاق"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-subtle)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-2.5">
          {TRACKS.map((t) => {
            const active = activeTrack === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onSelect(t.id)}
                className={`flex w-full items-start gap-3 rounded-xl border p-3.5 text-start transition ${
                  active
                    ? "border-[var(--accent)] bg-[var(--bg-accent-soft)]"
                    : "border-[var(--border-soft)] bg-[var(--bg-page)] hover:border-[var(--accent)]"
                }`}
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--bg-surface)] text-[var(--accent)]">
                  <TrackIcon id={t.id} className="h-5 w-5" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-[var(--text-primary)]">
                      {t.nameAr}
                    </span>
                    {active && (
                      <span className="rounded-md bg-[var(--accent)] px-2 py-0.5 text-[10px] font-semibold text-[var(--on-accent)]">
                        الحالي
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                    <BidiText text={t.descriptionAr} />
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
