import { NextRequest, NextResponse } from "next/server";
import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";

export const dynamic = "force-dynamic";

const MIME_MAP: Record<string, string> = {
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".mov": "video/quicktime",
};

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ subjectId: string; filename: string }> }
) {
  const { subjectId, filename } = await params;
  const safeSubject = subjectId.replace(/[^a-zA-Z0-9_-]/g, "");
  const safeFile = path.basename(filename).replace(/[^a-zA-Z0-9_.-]/g, "");
  const ext = path.extname(safeFile).toLowerCase();

  if (!safeSubject || !safeFile || safeFile.includes("..") || !MIME_MAP[ext]) {
    return new NextResponse("Unsupported media type", { status: 400 });
  }

  const baseDir = path.resolve(process.cwd(), "public", "videos");
  const filePath = path.resolve(baseDir, safeSubject, safeFile);
  if (!filePath.startsWith(baseDir + path.sep)) {
    return new NextResponse("Forbidden", { status: 403 });
  }

  let stat: fs.Stats;
  try {
    stat = await fsp.stat(filePath);
    if (!stat.isFile()) return new NextResponse("Video not found", { status: 404 });
  } catch {
    return new NextResponse("Video not found", { status: 404 });
  }

  const fileSize = stat.size;
  const contentType = MIME_MAP[ext];
  const range = req.headers.get("range");

  if (range) {
    const match = range.match(/bytes=(\d*)-(\d*)/);
    if (!match) {
      return new NextResponse("Invalid Range", { status: 416 });
    }
    const start = match[1] ? parseInt(match[1], 10) : 0;
    const end = match[2]
      ? Math.min(parseInt(match[2], 10), fileSize - 1)
      : Math.min(start + 2 * 1024 * 1024 - 1, fileSize - 1);

    if (start >= fileSize || start > end) {
      return new NextResponse("Range Not Satisfiable", {
        status: 416,
        headers: { "Content-Range": `bytes */${fileSize}` },
      });
    }

    const chunkSize = end - start + 1;
    const nodeStream = fs.createReadStream(filePath, { start, end });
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
      status: 206,
      headers: {
        "Content-Range": `bytes ${start}-${end}/${fileSize}`,
        "Accept-Ranges": "bytes",
        "Content-Length": String(chunkSize),
        "Content-Type": contentType,
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "public, max-age=3600",
      },
    });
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
      "Accept-Ranges": "bytes",
      "Content-Length": String(fileSize),
      "Content-Type": contentType,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
