import { NextRequest, NextResponse } from "next/server";
import fs from "node:fs";
import path from "node:path";

export async function GET(req: NextRequest) {
  const subjectId =
    req.nextUrl.searchParams.get("subjectId") || "networks-cybersecurity";
  const safeId = subjectId.replace(/[^a-zA-Z0-9_-]/g, "");
  const dir = path.join(process.cwd(), "public", "videos", safeId);

  if (!fs.existsSync(dir)) {
    return NextResponse.json({ subjectId: safeId, videos: [] });
  }

  const files = fs
    .readdirSync(dir)
    .filter((f) => /\.(mp4|webm|mov)$/i.test(f))
    .filter((f) => fs.statSync(path.join(dir, f)).size > 1024);

  return NextResponse.json({
    subjectId: safeId,
    videos: files.map((f) => ({
      filename: f,
      lessonId: f.replace(/\.(mp4|webm|mov)$/i, ""),
      url: `/api/videos/${safeId}/${f}`,
    })),
  });
}
