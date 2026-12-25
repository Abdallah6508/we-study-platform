import type { Metadata } from "next";
import "./globals.css";
import { AppShell } from "@/components/AppShell";

export const metadata: Metadata = {
  title: "منصة المذاكرة الذكية | مدارس WE للتكنولوجيا التطبيقية",
  description:
    "منصة تعليمية هادئة ومتكاملة ملتزمة 100% بكتب المنهج: شروحات مبسّطة، فيديوهات لكل درس، تقسيم الشاشة مع الكتاب الأصلي، اختبارات شاملة، وبوت مذاكرة مجاني.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen antialiased">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
