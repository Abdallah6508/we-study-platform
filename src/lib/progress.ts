"use client";

import { useCallback, useEffect, useState } from "react";

export interface MistakeEntry {
  questionId: string;
  subjectId: string;
  unitNumber: number;
  lessonId: string;
  missedCount: number;
  lastMissedAt: string;
}

export interface LastVisited {
  subjectId: string;
  unitId: string;
  lessonId: string;
  lessonTitleAr: string;
  unitTitleAr: string;
  visitedAt: string;
}

export interface StudyProgress {
  completedLessons: string[]; // format: `${subjectId}:${lessonId}`
  mistakes: Record<string, MistakeEntry>;
  lastVisited: LastVisited | null;
  quizAttempts: number;
  correctAnswersTotal: number;
  answeredTotal: number;
  mistakesResetVersion?: number;
}

const STORAGE_KEY = "we_study_progress_v1";
const PROGRESS_SYNC_EVENT = "we_study_progress_sync";
const MISTAKES_RESET_VERSION = 3;
const API_KEY_STORAGE = "we_study_gemini_key_v1";
const THEME_STORAGE = "we_study_theme_v1";

const DEFAULT_PROGRESS: StudyProgress = {
  completedLessons: [],
  mistakes: {},
  lastVisited: null,
  quizAttempts: 0,
  correctAnswersTotal: 0,
  answeredTotal: 0,
  mistakesResetVersion: MISTAKES_RESET_VERSION,
};

function loadProgress(): StudyProgress {
  if (typeof window === "undefined") return DEFAULT_PROGRESS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const rawParsed = JSON.parse(raw) as Partial<StudyProgress> | null;
    if (!rawParsed || typeof rawParsed !== "object") return DEFAULT_PROGRESS;
    const prevResetVer =
      typeof rawParsed.mistakesResetVersion === "number"
        ? rawParsed.mistakesResetVersion
        : 0;
    const parsed: StudyProgress = { ...DEFAULT_PROGRESS, ...rawParsed };
    if (prevResetVer < MISTAKES_RESET_VERSION) {
      const migrated: StudyProgress = {
        ...parsed,
        mistakes: {},
        mistakesResetVersion: MISTAKES_RESET_VERSION,
      };
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
      } catch {
        // ignore quota errors
      }
      return migrated;
    }
    return parsed;
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function useStudyProgress() {
  const [progress, setProgress] = useState<StudyProgress>(DEFAULT_PROGRESS);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setProgress(loadProgress());
    setHydrated(true);
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) setProgress(loadProgress());
    };
    const onLocalSync = () => {
      setProgress(loadProgress());
    };
    window.addEventListener("storage", onStorage);
    window.addEventListener(PROGRESS_SYNC_EVENT, onLocalSync);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener(PROGRESS_SYNC_EVENT, onLocalSync);
    };
  }, []);

  const persist = useCallback((updater: (prev: StudyProgress) => StudyProgress) => {
    setProgress((prev) => {
      const next = updater(prev);
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        window.dispatchEvent(new Event(PROGRESS_SYNC_EVENT));
      } catch {
        // ignore quota errors
      }
      return next;
    });
  }, []);

  const toggleLessonComplete = useCallback(
    (subjectId: string, lessonId: string) => {
      const key = `${subjectId}:${lessonId}`;
      persist((prev) => {
        const exists = prev.completedLessons.includes(key);
        return {
          ...prev,
          completedLessons: exists
            ? prev.completedLessons.filter((k) => k !== key)
            : [...prev.completedLessons, key],
        };
      });
    },
    [persist]
  );

  const isLessonCompleted = useCallback(
    (subjectId: string, lessonId: string) =>
      progress.completedLessons.includes(`${subjectId}:${lessonId}`),
    [progress.completedLessons]
  );

  const recordVisit = useCallback(
    (visit: Omit<LastVisited, "visitedAt">) => {
      persist((prev) => ({
        ...prev,
        lastVisited: { ...visit, visitedAt: new Date().toISOString() },
      }));
    },
    [persist]
  );

  const recordAnswer = useCallback(
    (
      subjectId: string,
      unitNumber: number,
      lessonId: string,
      questionId: string,
      isCorrect: boolean
    ) => {
      persist((prev) => {
        const nextMistakes = { ...prev.mistakes };
        const mKey = `${subjectId}:${questionId}`;
        if (!isCorrect) {
          const existing = nextMistakes[mKey];
          nextMistakes[mKey] = {
            questionId,
            subjectId,
            unitNumber,
            lessonId,
            missedCount: (existing?.missedCount || 0) + 1,
            lastMissedAt: new Date().toISOString(),
          };
        } else if (nextMistakes[mKey]) {
          delete nextMistakes[mKey];
        }
        return {
          ...prev,
          mistakes: nextMistakes,
          answeredTotal: prev.answeredTotal + 1,
          correctAnswersTotal: prev.correctAnswersTotal + (isCorrect ? 1 : 0),
        };
      });
    },
    [persist]
  );

  const removeMistake = useCallback(
    (subjectId: string, questionId: string) => {
      persist((prev) => {
        const next = { ...prev.mistakes };
        delete next[`${subjectId}:${questionId}`];
        return { ...prev, mistakes: next };
      });
    },
    [persist]
  );

  const clearMistakes = useCallback(
    (subjectId?: string) => {
      persist((prev) => {
        if (!subjectId) {
          return { ...prev, mistakes: {} };
        }
        const next: Record<string, MistakeEntry> = {};
        for (const [k, v] of Object.entries(prev.mistakes)) {
          if (v.subjectId !== subjectId) next[k] = v;
        }
        return { ...prev, mistakes: next };
      });
    },
    [persist]
  );

  const incrementQuizAttempts = useCallback(() => {
    persist((prev) => ({ ...prev, quizAttempts: prev.quizAttempts + 1 }));
  }, [persist]);

  return {
    progress,
    hydrated,
    toggleLessonComplete,
    isLessonCompleted,
    recordVisit,
    recordAnswer,
    removeMistake,
    clearMistakes,
    incrementQuizAttempts,
  };
}

export function getStoredGeminiKey(): string {
  if (typeof window === "undefined") return "";
  return window.localStorage.getItem(API_KEY_STORAGE) || "";
}

export function setStoredGeminiKey(key: string): void {
  if (typeof window === "undefined") return;
  if (key.trim()) {
    window.localStorage.setItem(API_KEY_STORAGE, key.trim());
  } else {
    window.localStorage.removeItem(API_KEY_STORAGE);
  }
}

export function getStoredTheme(): "light" | "dark" {
  if (typeof window === "undefined") return "light";
  return window.localStorage.getItem(THEME_STORAGE) === "dark" ? "dark" : "light";
}

export function setStoredTheme(theme: "light" | "dark"): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(THEME_STORAGE, theme);
}
