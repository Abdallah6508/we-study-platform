"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  AlertCircle,
  BookOpen,
  Bot,
  ClipboardCheck,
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

  useEffect(() => {
    if (!switcherOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSwitcherOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [switcherOpen]);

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
  const showLabsLink =
    activeSubjectId === "networks-cybersecurity" ||
    trackInfo?.specialtySubjectId === "networks-cybersecurity";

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
        <header className="sticky top-0 z-30 border-b border-[var(--border-soft)] bg-[var(--bg-surface)]">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <div className="flex items-center gap-5">
              <Link href="/" className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--accent)] text-white">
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

              <nav aria-label="التنقل الرئيسي" className="hidden items-center gap-1 md:flex">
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
                {showLabsLink && (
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
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-accent-soft)] px-2.5 py-1.5 text-xs font-semibold text-[var(--accent)] transition hover:border-[var(--accent)]"
                  title="اضغط لتغيير القسم أو الشعبة"
                >
                  <Layers className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{trackInfo.shortAr}</span>
                  <span className="text-[10px] opacity-80">تغيير</span>
                </button>
              )}

              {mistakesCount > 0 && (
                <Link
                  href={`/subjects/${activeSubjectId}/quiz?scope=mistakes`}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-soft)] bg-[var(--danger-soft)] px-2.5 py-1.5 text-xs font-medium text-[var(--danger)] transition hover:opacity-90"
                  title="راجع الأسئلة اللي غلطت فيها"
                >
                  <AlertCircle className="h-3.5 w-3.5" />
                  <span className="hidden lg:inline">بنك الأخطاء</span>
                  <span className="rounded-full bg-[var(--danger)] px-1.5 py-0.5 text-[10px] tabular-nums text-white">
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
                className="btn-secondary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium sm:text-sm"
                aria-label="افتح بوت المنهج"
              >
                <Bot className="h-4 w-4 text-[var(--accent)]" />
                <span className="hidden sm:inline">اسأل البوت</span>
              </button>

              <button
                type="button"
                onClick={toggleTheme}
                className="btn-secondary inline-flex h-9 w-9 items-center justify-center rounded-lg"
                aria-label="تبديل الوضع الليلي والنهاري"
                title={theme === "light" ? "الوضع الليلي" : "الوضع النهاري"}
              >
                {theme === "light" ? (
                  <Moon className="h-4 w-4 text-[var(--text-secondary)]" />
                ) : (
                  <Sun className="h-4 w-4 text-[var(--warn)]" />
                )}
              </button>
            </div>
          </div>

          {/* Mobile Compact Nav Strip (prevents dead navigation on 375px viewports) */}
          <nav
            aria-label="التنقل على الموبايل"
            className="flex items-center gap-1 overflow-x-auto border-t border-[var(--border-soft)] bg-[var(--bg-page)]/80 px-3 py-1.5 text-xs md:hidden"
          >
            <Link
              href="/"
              className={`inline-flex shrink-0 items-center gap-1 rounded-md px-2.5 py-1 font-medium ${
                pathname === "/"
                  ? "bg-[var(--bg-accent-soft)] text-[var(--accent)]"
                  : "text-[var(--text-secondary)]"
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>المواد</span>
            </Link>
            <Link
              href={`/subjects/${activeSubjectId}`}
              className={`shrink-0 rounded-md px-2.5 py-1 font-medium ${
                pathname === `/subjects/${activeSubjectId}`
                  ? "bg-[var(--bg-accent-soft)] text-[var(--accent)]"
                  : "text-[var(--text-secondary)]"
              }`}
            >
              التخصص
            </Link>
            <Link
              href={`/subjects/${activeSubjectId}/quiz`}
              className={`inline-flex shrink-0 items-center gap-1 rounded-md px-2.5 py-1 font-medium ${
                pathname?.includes("/quiz")
                  ? "bg-[var(--bg-accent-soft)] text-[var(--accent)]"
                  : "text-[var(--text-secondary)]"
              }`}
            >
              <ClipboardCheck className="h-3.5 w-3.5" />
              <span>الاختبارات</span>
            </Link>
            {showLabsLink && (
              <Link
                href="/subjects/networks-cybersecurity/labs"
                className={`inline-flex shrink-0 items-center gap-1 rounded-md px-2.5 py-1 font-medium ${
                  pathname?.includes("/labs")
                    ? "bg-[var(--bg-accent-soft)] text-[var(--accent)]"
                    : "text-[var(--text-secondary)]"
                }`}
              >
                <FlaskConical className="h-3.5 w-3.5" />
                <span>العملي</span>
              </Link>
            )}
            <Link
              href={`/subjects/${activeSubjectId}/tutor`}
              className={`inline-flex shrink-0 items-center gap-1 rounded-md px-2.5 py-1 font-medium ${
                pathname?.includes("/tutor")
                  ? "bg-[var(--bg-accent-soft)] text-[var(--accent)]"
                  : "text-[var(--text-secondary)]"
              }`}
            >
              <Bot className="h-3.5 w-3.5" />
              <span>البوت</span>
            </Link>
          </nav>
        </header>

        <main className="flex-1">{children}</main>

        <footer className="mt-12 border-t border-[var(--border-soft)] bg-[var(--bg-surface)] py-5">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 text-xs text-[var(--text-muted)] sm:px-6">
            <div className="flex items-center gap-2">
              <BookOpen className="h-3.5 w-3.5 text-[var(--accent)]" />
              <span>
                <BidiText text="الشروحات والأسئلة مستخرجة من الكتب الرسمية لمنهج الصف الثالث" />
              </span>
            </div>
            <span>الشعب المدعومة: شبكات وأمن معلومات • برمجة • اتصالات</span>
          </div>
        </footer>
      </div>

      {/* Track Switcher Dialog */}
      {switcherOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="track-switcher-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <button
            type="button"
            aria-label="إغلاق نافذة تغيير القسم"
            onClick={() => setSwitcherOpen(false)}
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
