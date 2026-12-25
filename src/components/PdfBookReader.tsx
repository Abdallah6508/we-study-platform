"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  AlertCircle,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Download,
  Loader2,
  Maximize2,
  Minimize2,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

// Minimal structural types for dynamically imported pdfjs-dist
interface PdfViewport {
  width: number;
  height: number;
}

interface PdfRenderTask {
  promise: Promise<void>;
  cancel: () => void;
}

interface PdfPageProxy {
  getViewport: (params: { scale: number }) => PdfViewport;
  render: (params: {
    canvasContext: CanvasRenderingContext2D;
    viewport: PdfViewport;
  }) => PdfRenderTask;
}

interface PdfDocumentProxy {
  numPages: number;
  getPage: (pageNumber: number) => Promise<PdfPageProxy>;
  destroy: () => Promise<void>;
}

interface PdfLoadingTask {
  promise: Promise<PdfDocumentProxy>;
  onProgress?: (progress: { loaded: number; total: number }) => void;
  destroy: () => Promise<void>;
}

interface PdfJsModule {
  GlobalWorkerOptions: { workerSrc: string };
  getDocument: (params: {
    url: string;
    cMapUrl: string;
    cMapPacked: boolean;
    standardFontDataUrl: string;
  }) => PdfLoadingTask;
}

// Keep up to 3 loaded PDF documents cached in memory so switching lessons/reopening is instant
const DOC_CACHE_LIMIT = 3;
const docCache = new Map<string, Promise<PdfDocumentProxy>>();

let pdfJsPromise: Promise<PdfJsModule> | null = null;

async function getPdfJs(): Promise<PdfJsModule> {
  if (!pdfJsPromise) {
    pdfJsPromise = (import("pdfjs-dist") as unknown as Promise<PdfJsModule>).then(
      (mod) => {
        mod.GlobalWorkerOptions.workerSrc = `${BASE_PATH}/pdfjs/pdf.worker.min.mjs`;
        return mod;
      }
    );
  }
  return pdfJsPromise;
}

function loadCachedPdf(
  url: string,
  onProgress?: (pct: number) => void
): Promise<PdfDocumentProxy> {
  const existing = docCache.get(url);
  if (existing) {
    docCache.delete(url);
    docCache.set(url, existing);
    return existing;
  }

  const promise = (async () => {
    const pdfjs = await getPdfJs();
    const loadingTask = pdfjs.getDocument({
      url,
      cMapUrl: `${BASE_PATH}/pdfjs/cmaps/`,
      cMapPacked: true,
      standardFontDataUrl: `${BASE_PATH}/pdfjs/standard_fonts/`,
    });

    loadingTask.onProgress = ({ loaded, total }) => {
      if (total > 0 && onProgress) {
        onProgress(Math.min(99, Math.round((loaded / total) * 100)));
      }
    };

    try {
      const doc = await loadingTask.promise;
      return doc;
    } catch (err) {
      docCache.delete(url);
      throw err;
    }
  })();

  docCache.set(url, promise);

  if (docCache.size > DOC_CACHE_LIMIT) {
    const oldestKey = docCache.keys().next().value;
    if (oldestKey && oldestKey !== url) {
      const oldestPromise = docCache.get(oldestKey);
      docCache.delete(oldestKey);
      oldestPromise
        ?.then((d) => d.destroy().catch(() => {}))
        .catch(() => {});
    }
  }

  return promise;
}

interface LazyPdfPageProps {
  doc: PdfDocumentProxy;
  pageNumber: number;
  displayWidth: number;
  renderWidth: number;
  defaultAspectRatio: number;
  isNearViewport: boolean;
  registerEl: (pageNumber: number, el: HTMLDivElement | null) => void;
}

const LazyPdfPage = React.memo(function LazyPdfPage({
  doc,
  pageNumber,
  displayWidth,
  renderWidth,
  defaultAspectRatio,
  isNearViewport,
  registerEl,
}: LazyPdfPageProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [aspectRatio, setAspectRatio] = useState(defaultAspectRatio);
  const [hasRendered, setHasRendered] = useState(false);

  useEffect(() => {
    setAspectRatio(defaultAspectRatio);
  }, [defaultAspectRatio]);

  useEffect(() => {
    if (!isNearViewport) {
      setHasRendered(false);
      return;
    }
    if (!doc || pageNumber < 1 || pageNumber > doc.numPages || renderWidth < 80) {
      return;
    }

    let cancelled = false;
    let renderTask: PdfRenderTask | null = null;

    (async () => {
      try {
        const page = await doc.getPage(pageNumber);
        if (cancelled) return;

        const baseViewport = page.getViewport({ scale: 1 });
        const ratio = baseViewport.height / baseViewport.width;
        setAspectRatio(ratio);

        const cssScale = renderWidth / baseViewport.width;
        const dpr = Math.min(window.devicePixelRatio || 1, 2.25);
        const renderViewport = page.getViewport({ scale: cssScale * dpr });

        const canvas = canvasRef.current;
        if (!canvas || cancelled) return;

        const ctx = canvas.getContext("2d", { alpha: false });
        if (!ctx) return;

        canvas.width = Math.floor(renderViewport.width);
        canvas.height = Math.floor(renderViewport.height);

        // Critical: PDF.js always positions glyphs in LTR canvas space; inheriting
        // document dir="rtl" causes Chromium canvas fillText to scramble kerning!
        ctx.direction = "ltr";
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        renderTask = page.render({
          canvasContext: ctx,
          viewport: renderViewport,
        });

        await renderTask.promise;
        if (!cancelled) {
          setHasRendered(true);
        }
      } catch (err: unknown) {
        const name = (err as { name?: string })?.name;
        if (name !== "RenderingCancelledException" && !cancelled) {
          // ignore render abort
        }
      }
    })();

    return () => {
      cancelled = true;
      if (renderTask) {
        try {
          renderTask.cancel();
        } catch {
          // ignore
        }
      }
    };
  }, [doc, pageNumber, renderWidth, isNearViewport]);

  const widthPx = Math.max(160, Math.floor(displayWidth));
  const heightPx = Math.max(200, Math.floor(widthPx * aspectRatio));

  return (
    <div
      ref={(el) => registerEl(pageNumber, el)}
      dir="ltr"
      data-page-number={pageNumber}
      className="relative overflow-hidden rounded-lg border border-black/12 bg-white shadow-[0_6px_22px_rgba(15,23,42,0.14)]"
      style={{
        width: `${widthPx}px`,
        height: `${heightPx}px`,
      }}
    >
      {isNearViewport ? (
        <canvas
          ref={canvasRef}
          dir="ltr"
          className="block h-full w-full select-none"
        />
      ) : null}

      {(!isNearViewport || !hasRendered) && (
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2 bg-white/90 text-[var(--text-muted)]">
          {isNearViewport && (
            <Loader2 className="h-5 w-5 animate-spin text-[var(--accent)]" />
          )}
          <span className="font-mono text-xs">ص {pageNumber}</span>
        </div>
      )}

      {/* Subtle page number watermark pill in bottom corner */}
      <span className="pointer-events-none absolute bottom-2 left-2 rounded-md bg-black/55 px-1.5 py-0.5 font-mono text-[10px] font-medium text-white backdrop-blur-sm">
        {pageNumber}
      </span>
    </div>
  );
});

export interface PdfBookReaderProps {
  url: string;
  title: string;
  page: number;
  totalPagesHint?: number;
  isArabicBook?: boolean;
  onPageChange: (page: number) => void;
  onClose?: () => void;
  initialFullscreen?: boolean;
  downloadUrl?: string;
}

export function PdfBookReader({
  url,
  title,
  page,
  totalPagesHint = 1,
  isArabicBook = false,
  onPageChange,
  onClose,
  initialFullscreen = false,
  downloadUrl,
}: PdfBookReaderProps) {
  const [pdfDoc, setPdfDoc] = useState<PdfDocumentProxy | null>(null);
  const [numPages, setNumPages] = useState(totalPagesHint);
  const [defaultAspectRatio, setDefaultAspectRatio] = useState(1.414);
  const [loading, setLoading] = useState(true);
  const [loadProgress, setLoadProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const [zoom, setZoom] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(initialFullscreen);
  const [mounted, setMounted] = useState(false);
  const [stageWidth, setStageWidth] = useState(520);

  useEffect(() => {
    setMounted(true);
  }, []);
  // Debounced width used for crisp HiDPI re-renders after pane drag/resize finishes
  const [settledStageWidth, setSettledStageWidth] = useState(520);
  const [pageInput, setPageInput] = useState(String(page));
  const [nearPages, setNearPages] = useState<Set<number>>(
    () => new Set([page, Math.max(1, page - 1), page + 1])
  );

  const stageRef = useRef<HTMLDivElement | null>(null);
  const pageElsRef = useRef<Map<number, HTMLDivElement>>(new Map());
  const observerRef = useRef<IntersectionObserver | null>(null);
  const lastReportedPageRef = useRef<number>(page);
  const initialJumpDoneRef = useRef<boolean>(false);
  const isProgrammaticScrollRef = useRef<boolean>(false);
  const scrollTimerRef = useRef<number | null>(null);
  const scrollRafRef = useRef<number | null>(null);

  // Sync page input field with prop
  useEffect(() => {
    setPageInput(String(page));
  }, [page]);

  // Load PDF document via pdf.js
  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    setLoadProgress(10);
    initialJumpDoneRef.current = false;

    loadCachedPdf(url, (pct) => {
      if (active) setLoadProgress(pct);
    })
      .then(async (doc) => {
        if (!active) return;
        try {
          const p1 = await doc.getPage(1);
          const vp = p1.getViewport({ scale: 1 });
          if (active && vp.width > 0) {
            setDefaultAspectRatio(vp.height / vp.width);
          }
        } catch {
          // fallback 1.414
        }
        if (!active) return;
        setPdfDoc(doc);
        setNumPages(doc.numPages);
        setLoading(false);
        setLoadProgress(100);
        if (page > doc.numPages) {
          onPageChange(doc.numPages);
        }
      })
      .catch((err) => {
        if (!active) return;
        console.error("PDF load error:", err);
        setError("تعذر تحميل صفحات الكتاب. تأكد من اتصالك بالإنترنت وجرب تاني.");
        setLoading(false);
      });

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url]);

  // Measure available stage width dynamically (live CSS width + debounced canvas re-render width)
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    let debounceId: number | null = null;
    const update = () => {
      const w = el.clientWidth;
      if (w > 0) {
        setStageWidth(w);
        if (debounceId) window.clearTimeout(debounceId);
        debounceId = window.setTimeout(() => {
          setSettledStageWidth(w);
        }, 120);
      }
    };

    const initialW = el.clientWidth;
    if (initialW > 0) {
      setStageWidth(initialW);
      setSettledStageWidth(initialW);
    }

    const ro = new ResizeObserver(() => update());
    ro.observe(el);
    return () => {
      ro.disconnect();
      if (debounceId) window.clearTimeout(debounceId);
    };
  }, [isFullscreen]);

  // Lock body scroll while in fullscreen overlay
  useEffect(() => {
    if (!isFullscreen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isFullscreen]);

  // Set up IntersectionObserver on scroll stage to lazily render only near-viewport pages
  useEffect(() => {
    const root = stageRef.current;
    if (!root || !pdfDoc) return;

    const io = new IntersectionObserver(
      (entries) => {
        setNearPages((prev) => {
          let changed = false;
          const next = new Set(prev);
          for (const entry of entries) {
            const p = Number(
              (entry.target as HTMLElement).dataset.pageNumber || 0
            );
            if (!p) continue;
            if (entry.isIntersecting) {
              if (!next.has(p)) {
                next.add(p);
                changed = true;
              }
            } else if (next.has(p)) {
              next.delete(p);
              changed = true;
            }
          }
          return changed ? next : prev;
        });
      },
      {
        root,
        rootMargin: "900px 0px",
        threshold: 0.01,
      }
    );

    observerRef.current = io;
    pageElsRef.current.forEach((el) => io.observe(el));

    return () => {
      io.disconnect();
      observerRef.current = null;
    };
  }, [pdfDoc, numPages, isFullscreen]);

  const registerPageEl = useCallback(
    (pageNumber: number, el: HTMLDivElement | null) => {
      const map = pageElsRef.current;
      const prev = map.get(pageNumber);
      if (prev && prev !== el) {
        observerRef.current?.unobserve(prev);
      }
      if (el) {
        map.set(pageNumber, el);
        observerRef.current?.observe(el);
      } else {
        map.delete(pageNumber);
      }
    },
    []
  );

  const scrollToPage = useCallback(
    (targetPage: number, smooth = true) => {
      const stage = stageRef.current;
      const el = pageElsRef.current.get(targetPage);
      if (!stage || !el) return;

      isProgrammaticScrollRef.current = true;
      lastReportedPageRef.current = targetPage;

      // Ensure target and adjacent pages start rendering immediately
      setNearPages((prev) => {
        const next = new Set(prev);
        for (let p = Math.max(1, targetPage - 1); p <= Math.min(numPages, targetPage + 1); p++) {
          next.add(p);
        }
        return next;
      });

      const top = Math.max(0, el.offsetTop - 16);
      stage.scrollTo({
        top,
        behavior: smooth ? "smooth" : "auto",
      });

      if (scrollTimerRef.current) window.clearTimeout(scrollTimerRef.current);
      scrollTimerRef.current = window.setTimeout(() => {
        isProgrammaticScrollRef.current = false;
      }, smooth ? 550 : 80);
    },
    [numPages]
  );

  // Jump straight to initial page once PDF pages mount
  useEffect(() => {
    if (!pdfDoc || loading || initialJumpDoneRef.current) return;
    const raf = requestAnimationFrame(() => {
      scrollToPage(page, false);
      initialJumpDoneRef.current = true;
    });
    return () => cancelAnimationFrame(raf);
  }, [pdfDoc, loading, page, scrollToPage]);

  // Scroll whenever external prop `page` changes (e.g., clicking Page X in the lesson)
  useEffect(() => {
    if (!pdfDoc || loading || !initialJumpDoneRef.current) return;
    if (page !== lastReportedPageRef.current) {
      scrollToPage(page, true);
    }
  }, [page, pdfDoc, loading, scrollToPage]);

  // Preserve current page scroll position when toggling fullscreen portal
  useEffect(() => {
    if (!pdfDoc || loading || !initialJumpDoneRef.current) return;
    const raf = requestAnimationFrame(() => {
      scrollToPage(lastReportedPageRef.current, false);
    });
    return () => cancelAnimationFrame(raf);
  }, [isFullscreen, pdfDoc, loading, scrollToPage]);

  // Track which page is currently visible as the user scrolls down naturally
  const handleStageScroll = useCallback(() => {
    if (isProgrammaticScrollRef.current) return;
    if (scrollRafRef.current) return;

    scrollRafRef.current = requestAnimationFrame(() => {
      scrollRafRef.current = null;
      const stage = stageRef.current;
      if (!stage || isProgrammaticScrollRef.current) return;

      const probeY = stage.scrollTop + stage.clientHeight * 0.28;
      let bestPage = lastReportedPageRef.current;
      let bestDist = Infinity;

      pageElsRef.current.forEach((el, pNum) => {
        const top = el.offsetTop;
        const bottom = top + el.offsetHeight;
        if (probeY >= top && probeY <= bottom) {
          bestPage = pNum;
          bestDist = 0;
        } else if (bestDist > 0) {
          const dist = Math.min(Math.abs(probeY - top), Math.abs(probeY - bottom));
          if (dist < bestDist) {
            bestDist = dist;
            bestPage = pNum;
          }
        }
      });

      if (bestPage !== lastReportedPageRef.current) {
        lastReportedPageRef.current = bestPage;
        setPageInput(String(bestPage));
        onPageChange(bestPage);
      }
    });
  }, [onPageChange]);

  const clampPage = useCallback(
    (p: number) => Math.max(1, Math.min(numPages || totalPagesHint || 1, p)),
    [numPages, totalPagesHint]
  );

  const jumpToPage = useCallback(
    (target: number, smooth = true) => {
      const clamped = clampPage(target);
      onPageChange(clamped);
      scrollToPage(clamped, smooth);
    },
    [clampPage, onPageChange, scrollToPage]
  );

  // Escape exits fullscreen; +/- zoom when focused
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key === "Escape" && isFullscreen) {
        if (initialFullscreen && onClose) {
          onClose();
        } else {
          setIsFullscreen(false);
        }
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [initialFullscreen, isFullscreen, onClose]);

  function handlePageInputSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = parseInt(pageInput, 10);
    if (!Number.isNaN(parsed)) {
      const target = clampPage(parsed);
      setPageInput(String(target));
      jumpToPage(target);
    } else {
      setPageInput(String(page));
    }
  }

  // Compute crisp fit-width page dimensions (live CSS width + debounced HiDPI render width)
  const horizontalPadding = 44;
  const maxLiveWidth = Math.max(220, stageWidth - horizontalPadding);
  const maxRenderWidth = Math.max(220, settledStageWidth - horizontalPadding);

  const baseLiveWidth = isFullscreen ? Math.min(maxLiveWidth, 920) : maxLiveWidth;
  const baseRenderWidth = isFullscreen
    ? Math.min(maxRenderWidth, 920)
    : maxRenderWidth;

  const displayPageWidth = Math.floor(baseLiveWidth * zoom);
  const renderPageWidth = Math.floor(baseRenderWidth * zoom);

  const containerClass = isFullscreen
    ? "fixed inset-0 z-[100] flex flex-col bg-[var(--bg-page)]"
    : "calm-card flex h-[calc(100vh-6rem)] flex-col overflow-hidden";

  const pagesArray = Array.from({ length: numPages }, (_, i) => i + 1);

  const readerNode = (
    <aside
      data-book-reader
      dir="rtl"
      tabIndex={0}
      className={`${containerClass} outline-none`}
    >
      {/* Top Book Reader Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-soft)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-xs">
        <div className="flex min-w-0 items-center gap-2">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--bg-accent-soft)] text-[var(--accent)]">
            <BookOpen className="h-4 w-4" />
          </div>
          <span className="truncate font-bold text-[var(--text-primary)]">
            {title}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {/* Zoom Controls */}
          <div className="flex items-center rounded-lg border border-[var(--border-soft)] bg-[var(--bg-subtle)] p-0.5">
            <button
              type="button"
              onClick={() =>
                setZoom((z) => Math.max(0.65, Number((z - 0.15).toFixed(2))))
              }
              disabled={zoom <= 0.65}
              className="rounded-md p-1 text-[var(--text-secondary)] transition hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)] disabled:opacity-40"
              title="تصغير الصفحة"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => setZoom(1)}
              className="min-w-[44px] rounded-md px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--text-primary)] transition hover:bg-[var(--bg-surface)]"
              title="ملء عرض الكتاب تلقائياً"
            >
              {Math.round(zoom * 100)}%
            </button>

            <button
              type="button"
              onClick={() =>
                setZoom((z) => Math.min(2.2, Number((z + 0.15).toFixed(2))))
              }
              disabled={zoom >= 2.2}
              className="rounded-md p-1 text-[var(--text-secondary)] transition hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)] disabled:opacity-40"
              title="تكبير الصفحة"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Fullscreen Toggle */}
          {!initialFullscreen && (
            <button
              type="button"
              onClick={() => {
                setIsFullscreen((v) => !v);
                setZoom(1);
              }}
              className="btn-secondary inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-medium"
              title={isFullscreen ? "تصغير الكتاب" : "تكبير الكتاب ملء الشاشة"}
            >
              {isFullscreen ? (
                <>
                  <Minimize2 className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">تصغير</span>
                </>
              ) : (
                <>
                  <Maximize2 className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">توسيع</span>
                </>
              )}
            </button>
          )}

          {/* Download Button */}
          <a
            href={downloadUrl || url}
            download
            className="btn-secondary rounded-lg p-1.5"
            title="تحميل نسخة PDF على جهازك"
          >
            <Download className="h-3.5 w-3.5 text-[var(--accent)]" />
          </a>

          {/* Close Button */}
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary rounded-lg p-1.5"
              title="إغلاق الكتاب"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Continuous Vertical Scroll Book Stage */}
      <div
        ref={stageRef}
        onScroll={handleStageScroll}
        className="relative flex-1 overflow-auto bg-[var(--bg-subtle)] px-4 py-4"
      >
        {loading && (
          <div className="flex h-full min-h-[320px] flex-col items-center justify-center gap-3 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--bg-surface)] shadow-sm">
              <Loader2 className="h-6 w-6 animate-spin text-[var(--accent)]" />
            </div>
            <div className="space-y-1.5">
              <p className="text-sm font-bold text-[var(--text-primary)]">
                جاري فتح صفحات الكتاب...
              </p>
              <div className="mx-auto h-1.5 w-48 overflow-hidden rounded-full bg-[var(--border-soft)]">
                <div
                  className="h-full rounded-full bg-[var(--accent)] transition-all duration-200"
                  style={{ width: `${Math.max(12, loadProgress)}%` }}
                />
              </div>
              <p className="font-mono text-xs text-[var(--text-muted)]">
                {loadProgress}%
              </p>
            </div>
          </div>
        )}

        {error && !loading && (
          <div className="flex h-full min-h-[320px] flex-col items-center justify-center gap-3 p-6 text-center">
            <AlertCircle className="h-8 w-8 text-[var(--danger)]" />
            <p className="max-w-sm text-sm font-medium text-[var(--text-primary)]">
              {error}
            </p>
            <button
              type="button"
              onClick={() => {
                docCache.delete(url);
                setError(null);
                setLoading(true);
                loadCachedPdf(url, setLoadProgress)
                  .then((doc) => {
                    setPdfDoc(doc);
                    setNumPages(doc.numPages);
                    setLoading(false);
                  })
                  .catch(() => {
                    setError("تعذر فتح الكتاب حالياً.");
                    setLoading(false);
                  });
              }}
              className="btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>إعادة المحاولة</span>
            </button>
          </div>
        )}

        {!loading && !error && pdfDoc && (
          <div className="flex min-w-fit flex-col items-center gap-4 pb-6">
            {pagesArray.map((pNum) => (
              <LazyPdfPage
                key={pNum}
                doc={pdfDoc}
                pageNumber={pNum}
                displayWidth={displayPageWidth}
                renderWidth={renderPageWidth}
                defaultAspectRatio={defaultAspectRatio}
                isNearViewport={nearPages.has(pNum)}
                registerEl={registerPageEl}
              />
            ))}
          </div>
        )}
      </div>

      {/* Compact Bottom Page Jump & Progress Bar */}
      <div className="border-t border-[var(--border-soft)] bg-[var(--bg-surface)] px-3.5 py-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => jumpToPage(page - 1)}
              disabled={page <= 1}
              className="btn-secondary inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold disabled:cursor-not-allowed disabled:opacity-40"
              title="الصفحة السابقة"
            >
              <ChevronUp className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">أعلى</span>
            </button>
            <button
              type="button"
              onClick={() => jumpToPage(page + 1)}
              disabled={page >= numPages}
              className="btn-secondary inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold disabled:cursor-not-allowed disabled:opacity-40"
              title="الصفحة التالية"
            >
              <ChevronDown className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">أسفل</span>
            </button>
          </div>

          {numPages > 1 && (
            <input
              type="range"
              min={1}
              max={numPages}
              value={page}
              dir={isArabicBook ? "rtl" : "ltr"}
              onChange={(e) => jumpToPage(Number(e.target.value), false)}
              aria-label="الانتقال السريع بين صفحات الكتاب"
              className="h-1.5 max-w-[200px] flex-1 cursor-pointer accent-[var(--accent)]"
            />
          )}

          <form
            onSubmit={handlePageInputSubmit}
            className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)]"
          >
            <span>صفحة</span>
            <input
              type="text"
              inputMode="numeric"
              value={pageInput}
              onChange={(e) => setPageInput(e.target.value.replace(/[^\d]/g, ""))}
              onBlur={handlePageInputSubmit}
              aria-label="رقم الصفحة"
              className="w-11 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-subtle)] px-1.5 py-0.5 text-center font-mono text-xs font-bold text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
            />
            <span className="font-mono text-xs text-[var(--text-muted)]">
              / {numPages}
            </span>
          </form>
        </div>
      </div>
    </aside>
  );

  if (isFullscreen && mounted) {
    return createPortal(readerNode, document.body);
  }

  return readerNode;
}
