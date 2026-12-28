"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  AlertCircle,
  BookOpen,
  Bot,
  Code2,
  FlaskConical,
  GraduationCap,
  Layers,
  Moon,
  Radio,
  Shield,
  Sun,
  X,
} from "lucide-react";
import {
  getStoredTheme,
  setStoredTheme,
  useStudyProgress,
} from "@/lib/progress";
import { TRACKS, useSelectedTrack } from "@/lib/tracks";
import type { TrackId } from "@/types/curriculum";
import { TutorDrawer } from "@/components/TutorDrawer";
import { BidiText } from "@/components/BidiText";
import { prefetchSubjectIndex } from "@/lib/clientRag";

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";
const IS_STATIC = process.env.NEXT_PUBLIC_STATIC_EXPORT === "1";

interface ShellContextValue {
  openTutor: (subjectId?: string, initialQuestion?: string) => void;
  openTrackSwitcher: () => void;
  theme: "light" | "dark";
  toggleTheme: () => void;
}

const ShellContext = createContext<ShellContextValue>({
  openTutor: () => {},
  openTrackSwitcher: () => {},
  theme: "light",
  toggleTheme: () => {},
});

export function useAppShell() {
  return useContext(ShellContext);
}

function TrackIcon({ id, className }: { id: TrackId; className?: string }) {
  if (id === "networks") return <Shield className={className} />;
  if (id === "programming") return <Code2 className={className} />;
  return <Radio className={className} />;
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [tutorOpen, setTutorOpen] = useState(false);
  const [tutorSubject, setTutorSubject] = useState<string | undefined>(undefined);
  const [tutorPrompt, setTutorPrompt] = useState<string | undefined>(undefined);
  const [tutorPromptNonce, setTutorPromptNonce] = useState(0);
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const { progress, hydrated } = useStudyProgress();
  const { track, trackInfo, hydrated: trackHydrated, setTrack } = useSelectedTrack();

  useEffect(() => {
    const t = getStoredTheme();
    setTheme(t);
    document.documentElement.classList.toggle("dark", t === "dark");
  }, []);

  const toggleTheme = () => {
    setTheme((prev) => {
      const next = prev === "light" ? "dark" : "light";
      setStoredTheme(next);
      document.documentElement.classList.toggle("dark", next === "dark");
      return next;
    });
  };

  const openTutor = (sid?: string, initialQuestion?: string) => {
    setTutorSubject(sid);
    if (initialQuestion) {
      setTutorPrompt(initialQuestion);
      setTutorPromptNonce((n) => n + 1);
    } else {
      setTutorPrompt(undefined);
    }
    setTutorOpen(true);
  };

  const subjectMatch = pathname?.match(/^\/subjects\/([^/]+)/);
  const lessonRouteMatch = pathname?.match(
    /^\/subjects\/([^/]+)\/units\/([^/]+)\/lessons\/([^/]+)/
  );
  const currentUnitId = lessonRouteMatch?.[2];
  const currentLessonId = lessonRouteMatch?.[3];
  const activeSubjectId =
    subjectMatch?.[1] || trackInfo?.specialtySubjectId || "networks-cybersecurity";
  const mistakesCount = hydrated ? Object.keys(progress.mistakes).length : 0;

  // Silently warm up the active subject's tiny tutor shard in the background so replies are instant (<5ms)
  useEffect(() => {
    if (!IS_STATIC || !activeSubjectId) return;
    const timer = window.setTimeout(() => {
      prefetchSubjectIndex(BASE_PATH, activeSubjectId);
    }, 350);
    return () => window.clearTimeout(timer);
  }, [activeSubjectId]);

  function handleSelectTrack(next: TrackId) {
    setTrack(next);
    setSwitcherOpen(false);
    // If currently inside another track's specialty subject, return to home
    const otherSpecialties = TRACKS.filter((t) => t.id !== next).map(
      (t) => t.specialtySubjectId
    );
    if (subjectMatch?.[1] && otherSpecialties.includes(subjectMatch[1])) {
      router.push("/");
    }
  }

  return (
    <ShellContext.Provider
      value={{
        openTutor,
        openTrackSwitcher: () => setSwitcherOpen(true),
        theme,
        toggleTheme,
      }}
    >
      <div className="flex min-h-screen flex-col">
        {/* Calm Sticky Navbar */}
        <header className="sticky top-0 z-30 border-b border-[var(--border-soft)] bg-[var(--bg-surface)]/95 backdrop-blur-sm">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <div className="flex items-center gap-5">
              <Link href="/" className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--bg-accent-soft)] text-[var(--accent)]">
                  <GraduationCap className="h-5 w-5" />
                </div>
                <div>
                  <span className="block text-sm font-bold leading-tight text-[var(--text-primary)]">
                    منصة المذاكرة
                  </span>
                  <span className="block text-[11px] text-[var(--text-muted)]">
                    <BidiText text="مدارس WE للتكنولوجيا التطبيقية" />
                  </span>
                </div>
              </Link>

              <nav className="hidden items-center gap-1 md:flex">
                <Link
                  href="/"
                  className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                    pathname === "/"
                      ? "bg-[var(--bg-accent-soft)] text-[var(--accent)]"
                      : "text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
                  }`}
                >
                  المواد الدراسية
                </Link>
                <Link
                  href={`/subjects/${activeSubjectId}`}
                  className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                    pathname === `/subjects/${activeSubjectId}`
                      ? "bg-[var(--bg-accent-soft)] text-[var(--accent)]"
                      : "text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
                  }`}
                >
                  مادة التخصص
                </Link>
                <Link
                  href={`/subjects/${activeSubjectId}/quiz`}
                  className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                    pathname?.includes("/quiz")
                      ? "bg-[var(--bg-accent-soft)] text-[var(--accent)]"
                      : "text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
                  }`}
                >
                  الاختبارات
                </Link>
                {(activeSubjectId === "networks-cybersecurity" ||
                  trackInfo?.specialtySubjectId === "networks-cybersecurity") && (
                  <Link
                    href="/subjects/networks-cybersecurity/labs"
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                      pathname?.includes("/labs")
                        ? "bg-[var(--bg-accent-soft)] text-[var(--accent)]"
                        : "text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
                    }`}
                  >
                    <FlaskConical className="h-3.5 w-3.5 text-[var(--accent)]" />
                    <span>العملي واللابات</span>
                  </Link>
                )}
                <Link
                  href={`/subjects/${activeSubjectId}/tutor`}
                  className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                    pathname?.includes("/tutor")
                      ? "bg-[var(--bg-accent-soft)] text-[var(--accent)]"
                      : "text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
                  }`}
                >
                  بوت المنهج
                </Link>
              </nav>
            </div>

            <div className="flex items-center gap-2">
              {trackHydrated && trackInfo && (
                <button
                  type="button"
                  onClick={() => setSwitcherOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-soft)] bg-[var(--bg-accent-soft)] px-3 py-1.5 text-xs font-semibold text-[var(--accent)] transition hover:opacity-90"
                  title="اضغط لتغيير القسم / الشعبة"
                >
                  <Layers className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{trackInfo.shortAr}</span>
                  <span className="text-[10px] opacity-75">تغيير</span>
                </button>
              )}

              {mistakesCount > 0 && (
                <Link
                  href={`/subjects/${activeSubjectId}/quiz?scope=mistakes`}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-soft)] bg-[var(--danger-soft)] px-3 py-1.5 text-xs font-medium text-[var(--danger)] transition hover:opacity-90"
                  title="راجع الأسئلة اللي غلطت فيها"
                >
                  <AlertCircle className="h-3.5 w-3.5" />
                  <span className="hidden lg:inline">بنك الأخطاء</span>
                  <span className="rounded-full bg-[var(--danger)] px-1.5 py-0.5 text-[10px] text-white">
                    {mistakesCount}
                  </span>
                </Link>
              )}

              <button
                type="button"
                onMouseEnter={() => {
                  if (IS_STATIC) prefetchSubjectIndex(BASE_PATH, activeSubjectId);
                }}
                onClick={() => openTutor(subjectMatch?.[1])}
                className="btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium sm:text-sm"
              >
                <Bot className="h-4 w-4 text-[var(--accent)]" />
                <span className="hidden sm:inline">اسأل البوت</span>
              </button>

              <button
                type="button"
                onClick={toggleTheme}
                className="btn-secondary inline-flex h-9 w-9 items-center justify-center rounded-xl"
                aria-label="تبديل الوضع الليلي والنهاري"
                title={theme === "light" ? "الوضع الليلي الهادئ" : "الوضع النهاري"}
              >
                {theme === "light" ? (
                  <Moon className="h-4 w-4 text-[var(--text-secondary)]" />
                ) : (
                  <Sun className="h-4 w-4 text-[var(--warn)]" />
                )}
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1">{children}</main>

        <footer className="mt-12 border-t border-[var(--border-soft)] bg-[var(--bg-surface)] py-5">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 text-xs text-[var(--text-muted)] sm:px-6">
            <div className="flex items-center gap-2">
              <BookOpen className="h-3.5 w-3.5 text-[var(--accent)]" />
              <span>
                <BidiText text="جميع الشروحات والأسئلة مستخرجة 100% من الكتب الرسمية للمنهج" />
              </span>
            </div>
            <span>يدعم شعب: شبكات وأمن معلومات • برمجة • اتصالات</span>
          </div>
        </footer>
      </div>

      {/* Track Switcher Modal */}
      {switcherOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4 backdrop-blur-[1px]">
          <div className="calm-card w-full max-w-lg p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-[var(--text-primary)]">
                  تغيير القسم / الشعبة
                </h2>
                <p className="text-xs text-[var(--text-muted)]">
                  كل قسم بيظهرلك المواد المشتركة الـ 7 + مادة تخصصه بس
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSwitcherOpen(false)}
                className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-subtle)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-2.5">
              {TRACKS.map((t) => {
                const active = track === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => handleSelectTrack(t.id)}
                    className={`flex w-full items-start gap-3 rounded-xl border p-3.5 text-right transition ${
                      active
                        ? "border-[var(--accent)] bg-[var(--bg-accent-soft)]"
                        : "border-[var(--border-soft)] bg-[var(--bg-page)] hover:border-[var(--accent)]"
                    }`}
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--bg-surface)] text-[var(--accent)]">
                      <TrackIcon id={t.id} className="h-5 w-5" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-bold text-[var(--text-primary)]">
                          {t.nameAr}
                        </span>
                        {active && (
                          <span className="rounded-md bg-[var(--accent)] px-2 py-0.5 text-[10px] font-semibold text-white">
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
      )}

      <TutorDrawer
        open={tutorOpen}
        onClose={() => setTutorOpen(false)}
        subjectId={tutorSubject ?? subjectMatch?.[1]}
        track={track}
        currentUnitId={currentUnitId}
        currentLessonId={currentLessonId}
        initialQuestion={tutorPrompt}
        promptNonce={tutorPromptNonce}
      />
    </ShellContext.Provider>
  );
}
