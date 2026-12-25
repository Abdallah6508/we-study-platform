import { NextRequest, NextResponse } from "next/server";
import fs from "node:fs";
import path from "node:path";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ subjectId: string; filename: string }> }
) {
  const { subjectId, filename } = await params;
  const safeSubject = subjectId.replace(/[^a-zA-Z0-9_-]/g, "");
  const safeFile = path.basename(filename).replace(/[^a-zA-Z0-9_.-]/g, "");

  if (!safeFile.toLowerCase().endsWith(".pdf")) {
    return new NextResponse("Only PDF files are served here", { status: 400 });
  }

  const filePath = path.join(
    process.cwd(),
    "public",
    "books",
    safeSubject,
    safeFile
  );

  if (!fs.existsSync(filePath)) {
    return new NextResponse("PDF not found", { status: 404 });
  }

  const stat = fs.statSync(filePath);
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
      "Cache-Control": "public, max-age=3600",
    },
  });
}
