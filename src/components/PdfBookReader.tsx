"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Columns2,
  Download,
  FileText,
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
    disableAutoFetch?: boolean;
    disableStream?: boolean;
  }) => PdfLoadingTask;
}

// Keep up to 3 loaded PDF documents cached in memory so flipping lessons/reopening is instant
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
    // Refresh LRU position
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

  // Evict oldest if over limit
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

interface PageCanvasProps {
  doc: PdfDocumentProxy;
  pageNumber: number;
  targetWidth: number;
  className?: string;
}

function PdfPageCanvas({
  doc,
  pageNumber,
  targetWidth,
  className = "",
}: PageCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [rendering, setRendering] = useState(true);
  const [aspectRatio, setAspectRatio] = useState(1.414);

  useEffect(() => {
    if (!doc || pageNumber < 1 || pageNumber > doc.numPages || targetWidth < 80) {
      return;
    }

    let cancelled = false;
    let renderTask: PdfRenderTask | null = null;

    setRendering(true);

    (async () => {
      try {
        const page = await doc.getPage(pageNumber);
        if (cancelled) return;

        const baseViewport = page.getViewport({ scale: 1 });
        setAspectRatio(baseViewport.height / baseViewport.width);

        const cssScale = targetWidth / baseViewport.width;
        const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
        const renderViewport = page.getViewport({ scale: cssScale * dpr });
        const cssViewport = page.getViewport({ scale: cssScale });

        const canvas = canvasRef.current;
        if (!canvas || cancelled) return;

        const ctx = canvas.getContext("2d", { alpha: false });
        if (!ctx) return;

        canvas.width = Math.floor(renderViewport.width);
        canvas.height = Math.floor(renderViewport.height);
        canvas.style.width = `${Math.floor(cssViewport.width)}px`;
        canvas.style.height = `${Math.floor(cssViewport.height)}px`;

        // Fill crisp white paper background before rendering
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        renderTask = page.render({
          canvasContext: ctx,
          viewport: renderViewport,
        });

        await renderTask.promise;
        if (!cancelled) {
          setRendering(false);
        }
      } catch (err: unknown) {
        const name = (err as { name?: string })?.name;
        if (name !== "RenderingCancelledException" && !cancelled) {
          setRendering(false);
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
  }, [doc, pageNumber, targetWidth]);

  return (
    <div
      className={`relative overflow-hidden bg-white ${className}`}
      style={{
        width: `${Math.floor(targetWidth)}px`,
        minHeight: `${Math.floor(targetWidth * aspectRatio)}px`,
      }}
    >
      <canvas ref={canvasRef} className="block select-none" />
      {rendering && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-white/40 backdrop-blur-[1px]">
          <Loader2 className="h-5 w-5 animate-spin text-[var(--accent)]" />
        </div>
      )}
    </div>
  );
}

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
  const [loading, setLoading] = useState(true);
  const [loadProgress, setLoadProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const [zoom, setZoom] = useState(1); // 1 = Fit container width
  const [spreadMode, setSpreadMode] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(initialFullscreen);
  const [stageWidth, setStageWidth] = useState(520);
  const [pageInput, setPageInput] = useState(String(page));
  const [flipAnim, setFlipAnim] = useState<"next" | "prev" | null>(null);
  const [flipKey, setFlipKey] = useState(0);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const touchStartX = useRef<number | null>(null);
  const prevPageRef = useRef(page);

  // Sync page input field with prop
  useEffect(() => {
    setPageInput(String(page));
    if (page !== prevPageRef.current) {
      setFlipAnim(page > prevPageRef.current ? "next" : "prev");
      setFlipKey((k) => k + 1);
      prevPageRef.current = page;
      // Scroll stage smoothly back to top of the newly turned page
      stageRef.current?.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [page]);

  // Load PDF document via pdf.js
  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    setLoadProgress(10);

    loadCachedPdf(url, (pct) => {
      if (active) setLoadProgress(pct);
    })
      .then((doc) => {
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

  // Measure available stage width dynamically
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const update = () => {
      const w = el.clientWidth;
      if (w > 0) setStageWidth(w);
    };
    update();

    const ro = new ResizeObserver(() => update());
    ro.observe(el);
    return () => ro.disconnect();
  }, [isFullscreen]);

  // Lock body scroll while in fullscreen book overlay
  useEffect(() => {
    if (!isFullscreen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isFullscreen]);

  const effectiveSpread = spreadMode && stageWidth >= 760;
  const pageStep = effectiveSpread ? 2 : 1;

  const clampPage = useCallback(
    (p: number) => Math.max(1, Math.min(numPages || totalPagesHint || 1, p)),
    [numPages, totalPagesHint]
  );

  const goNext = useCallback(() => {
    const next = clampPage(page + pageStep);
    if (next !== page) onPageChange(next);
  }, [clampPage, onPageChange, page, pageStep]);

  const goPrev = useCallback(() => {
    const prev = clampPage(page - pageStep);
    if (prev !== page) onPageChange(prev);
  }, [clampPage, onPageChange, page, pageStep]);

  // Keyboard shortcuts when fullscreen or focused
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
        return;
      }

      // Only capture arrow keys when fullscreen or pointer is inside reader
      const readerEl = stageRef.current?.closest("[data-book-reader]");
      const isFocusedInside =
        isFullscreen ||
        (readerEl &&
          (readerEl.contains(document.activeElement) ||
            readerEl.matches(":hover")));
      if (!isFocusedInside) return;

      if (e.key === "ArrowRight" || e.key === "PageUp") {
        e.preventDefault();
        if (isArabicBook) {
          goPrev();
        } else {
          goNext();
        }
      } else if (e.key === "ArrowLeft" || e.key === "PageDown") {
        e.preventDefault();
        if (isArabicBook) {
          goNext();
        } else {
          goPrev();
        }
      } else if (e.key === "+" || e.key === "=") {
        e.preventDefault();
        setZoom((z) => Math.min(2.2, Number((z + 0.15).toFixed(2))));
      } else if (e.key === "-") {
        e.preventDefault();
        setZoom((z) => Math.max(0.65, Number((z - 0.15).toFixed(2))));
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [goNext, goPrev, initialFullscreen, isArabicBook, isFullscreen, onClose]);

  function handlePageInputSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = parseInt(pageInput, 10);
    if (!Number.isNaN(parsed)) {
      const target = clampPage(parsed);
      onPageChange(target);
      setPageInput(String(target));
    } else {
      setPageInput(String(page));
    }
  }

  function handleTouchStart(e: React.TouchEvent) {
    if (e.touches.length === 1) {
      touchStartX.current = e.touches[0].clientX;
    }
  }

  function handleTouchEnd(e: React.TouchEvent) {
    if (touchStartX.current === null || e.changedTouches.length !== 1) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(dx) < 48) return;
    // Swiping left reveals next page for LTR, prev page for RTL
    if (dx < 0) {
      if (isArabicBook) goPrev();
      else goNext();
    } else {
      if (isArabicBook) goNext();
      else goPrev();
    }
  }

  // Compute crisp page render width inside stage padding (accounting for scrollbar so 100% fits cleanly without horizontal scroll)
  const horizontalPadding = effectiveSpread ? 68 : 52;
  const maxFitWidth = Math.max(240, stageWidth - horizontalPadding);
  const singlePageBaseWidth = isFullscreen
    ? Math.min(maxFitWidth, 880)
    : maxFitWidth;
  const targetPageWidth = effectiveSpread
    ? Math.floor(((Math.min(maxFitWidth, 1280) - 8) / 2) * zoom)
    : Math.floor(singlePageBaseWidth * zoom);

  const secondPage = effectiveSpread && page + 1 <= numPages ? page + 1 : null;

  const containerClass = isFullscreen
    ? "fixed inset-0 z-50 flex flex-col bg-[var(--bg-page)]"
    : "calm-card flex h-[calc(100vh-6rem)] flex-col overflow-hidden";

  const canGoPrev = page > 1;
  const canGoNext = secondPage ? secondPage < numPages : page < numPages;

  return (
    <aside
      data-book-reader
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
              title="إعادة ضبط العرض لملء الشاشة"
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

          {/* 1-Page / 2-Page Open Book Spread Toggle (shown when wide or fullscreen) */}
          {(isFullscreen || stageWidth >= 760) && (
            <button
              type="button"
              onClick={() => {
                setSpreadMode((v) => !v);
                setZoom(1);
              }}
              className={`inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-semibold transition ${
                effectiveSpread ? "btn-primary" : "btn-secondary"
              }`}
              title={
                effectiveSpread
                  ? "عرض صفحة واحدة"
                  : "عرض صفحتين (كتاب مفتوح)"
              }
            >
              {effectiveSpread ? (
                <>
                  <FileText className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">صفحة واحدة</span>
                </>
              ) : (
                <>
                  <Columns2 className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">صفحتين</span>
                </>
              )}
            </button>
          )}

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

      {/* Book Reading Stage */}
      <div className="relative flex-1 overflow-hidden bg-[var(--bg-subtle)]">
        <div
          ref={stageRef}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="h-full w-full overflow-auto px-4 py-5"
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
            <div className="flex min-h-full items-start justify-center">
              {/* Rendered Book Paper Frame */}
              <div
                key={flipKey}
                dir={isArabicBook ? "rtl" : "ltr"}
                className={`relative inline-flex items-start justify-center ${
                  flipAnim === "next"
                    ? "book-flip-next"
                    : flipAnim === "prev"
                    ? "book-flip-prev"
                    : ""
                }`}
              >
                {effectiveSpread && secondPage ? (
                  /* Open 2-Page Physical Book Spread */
                  <div className="relative flex overflow-hidden rounded-lg border border-black/15 bg-white shadow-[0_14px_38px_rgba(15,23,42,0.22)]">
                    <PdfPageCanvas
                      doc={pdfDoc}
                      pageNumber={page}
                      targetWidth={targetPageWidth}
                    />
                    {/* Center Book Spine Shadow */}
                    <div className="pointer-events-none relative w-[2px] shrink-0 bg-black/15">
                      <div className="absolute inset-y-0 -left-4 w-4 bg-gradient-to-r from-transparent to-black/10" />
                      <div className="absolute inset-y-0 -right-4 w-4 bg-gradient-to-l from-transparent to-black/10" />
                    </div>
                    <PdfPageCanvas
                      doc={pdfDoc}
                      pageNumber={secondPage}
                      targetWidth={targetPageWidth}
                    />
                  </div>
                ) : (
                  /* Crisp Single Book Page with Realistic Paper Depth */
                  <div className="relative overflow-hidden rounded-lg border border-black/12 bg-white shadow-[0_12px_32px_rgba(15,23,42,0.18)]">
                    <PdfPageCanvas
                      doc={pdfDoc}
                      pageNumber={page}
                      targetWidth={targetPageWidth}
                    />
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Floating Edge Page-Flip Arrows — Always Vertically Centered */}
        {!loading && !error && pdfDoc && (
          <>
            {canGoPrev && (
              <button
                type="button"
                onClick={goPrev}
                aria-label="الصفحة السابقة"
                title="الصفحة السابقة"
                className="absolute right-2.5 top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[var(--border-soft)] bg-[var(--bg-surface)]/75 text-[var(--text-primary)] opacity-55 shadow-md backdrop-blur transition hover:scale-105 hover:border-[var(--accent)] hover:bg-[var(--bg-surface)] hover:text-[var(--accent)] hover:opacity-100 sm:inline-flex"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            )}
            {canGoNext && (
              <button
                type="button"
                onClick={goNext}
                aria-label="الصفحة التالية"
                title="الصفحة التالية"
                className="absolute left-2.5 top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[var(--border-soft)] bg-[var(--bg-surface)]/75 text-[var(--text-primary)] opacity-55 shadow-md backdrop-blur transition hover:scale-105 hover:border-[var(--accent)] hover:bg-[var(--bg-surface)] hover:text-[var(--accent)] hover:opacity-100 sm:inline-flex"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
            )}
          </>
        )}
      </div>

      {/* Bottom Book Page-Flip Control Bar */}
      <div className="border-t border-[var(--border-soft)] bg-[var(--bg-surface)] px-3.5 py-2.5">
        {/* Fast Page Scrubber Slider */}
        {numPages > 1 && (
          <div className="mb-2 flex items-center gap-2.5">
            <span className="font-mono text-[10px] text-[var(--text-muted)]">
              1
            </span>
            <input
              type="range"
              min={1}
              max={numPages}
              value={page}
              dir={isArabicBook ? "rtl" : "ltr"}
              onChange={(e) => onPageChange(Number(e.target.value))}
              aria-label="تصفح صفحات الكتاب"
              className="h-1.5 flex-1 cursor-pointer accent-[var(--accent)]"
            />
            <span className="font-mono text-[10px] text-[var(--text-muted)]">
              {numPages}
            </span>
          </div>
        )}

        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={goPrev}
            disabled={!canGoPrev}
            className="btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronRight className="h-4 w-4" />
            <span>السابقة</span>
          </button>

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
              className="w-12 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-subtle)] px-2 py-1 text-center font-mono text-xs font-bold text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
            />
            <span className="font-mono text-xs text-[var(--text-muted)]">
              {secondPage ? `–${secondPage}` : ""} / {numPages}
            </span>
          </form>

          <button
            type="button"
            onClick={goNext}
            disabled={!canGoNext}
            className="btn-primary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-40"
          >
            <span>التالية</span>
            <ChevronLeft className="h-4 w-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
