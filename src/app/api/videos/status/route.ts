import { NextRequest, NextResponse } from "next/server";
import fsp from "node:fs/promises";
import path from "node:path";

export async function GET(req: NextRequest) {
  const subjectId =
    req.nextUrl.searchParams.get("subjectId") || "networks-cybersecurity";
  const safeId = subjectId.replace(/[^a-zA-Z0-9_-]/g, "");
  if (!safeId) {
    return NextResponse.json({ subjectId: "", videos: [] }, { status: 400 });
  }

  const baseDir = path.resolve(process.cwd(), "public", "videos");
  const dir = path.resolve(baseDir, safeId);
  if (!dir.startsWith(baseDir + path.sep)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const entries = await fsp.readdir(dir);
    const mediaNames = entries.filter((f) => /\.(mp4|webm|mov)$/i.test(f));
    const stats = await Promise.all(
      mediaNames.map(async (f) => {
        const st = await fsp.stat(path.join(dir, f));
        return st.isFile() && st.size > 1024 ? f : null;
      })
    );
    const files = stats.filter((f): f is string => f !== null);

    return NextResponse.json({
      subjectId: safeId,
      videos: files.map((f) => ({
        filename: f,
        lessonId: f.replace(/\.(mp4|webm|mov)$/i, ""),
        url: `/api/videos/${safeId}/${f}`,
      })),
    });
  } catch {
    return NextResponse.json({ subjectId: safeId, videos: [] });
  }
}
