import React from "react";
import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-4 py-16 text-center">
      <div className="calm-card w-full p-8">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--bg-accent-soft)] text-[var(--accent)]">
          <BookOpen className="h-6 w-6" />
        </div>
        <p className="mt-4 font-mono text-xs font-semibold tracking-wider text-[var(--accent)]">
          404
        </p>
        <h1 className="mt-1 text-xl font-bold text-[var(--text-primary)]">
          الصفحة المطلوبة غير موجودة
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
          تأكد من رابط الدرس أو المادة، أو ارجع إلى قائمة المواد الدراسية للصف الثالث.
        </p>
        <div className="mt-6">
          <Link
            href="/"
            className="btn-primary inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold"
          >
            <ArrowRight className="h-4 w-4" />
            <span>العودة إلى المواد الدراسية</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
