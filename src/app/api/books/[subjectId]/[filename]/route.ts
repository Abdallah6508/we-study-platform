import { NextRequest, NextResponse } from "next/server";
import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ subjectId: string; filename: string }> }
) {
  const { subjectId, filename } = await params;
  const safeSubject = subjectId.replace(/[^a-zA-Z0-9_-]/g, "");
  const safeFile = path.basename(filename).replace(/[^a-zA-Z0-9_.-]/g, "");

  if (!safeSubject || !safeFile || safeFile.includes("..") || !safeFile.toLowerCase().endsWith(".pdf")) {
    return new NextResponse("Invalid PDF path", { status: 400 });
  }

  const baseDir = path.resolve(process.cwd(), "public", "books");
  const filePath = path.resolve(baseDir, safeSubject, safeFile);
  if (!filePath.startsWith(baseDir + path.sep)) {
    return new NextResponse("Forbidden", { status: 403 });
  }

  let stat: fs.Stats;
  try {
    stat = await fsp.stat(filePath);
    if (!stat.isFile()) return new NextResponse("PDF not found", { status: 404 });
  } catch {
    return new NextResponse("PDF not found", { status: 404 });
  }

  const nodeStream = fs.createReadStream(filePath);
  const webStream = new ReadableStream({
    start(controller) {
      nodeStream.on("data", (chunk) => controller.enqueue(chunk));
      nodeStream.on("end", () => controller.close());
      nodeStream.on("error", (err) => controller.error(err));
    },
    cancel() {
      nodeStream.destroy();
    },
  });

  return new NextResponse(webStream, {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Length": String(stat.size),
      "Content-Disposition": `inline; filename="${safeFile}"`,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
