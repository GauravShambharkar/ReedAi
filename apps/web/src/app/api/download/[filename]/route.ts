import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";

const ALLOWED_EXTENSIONS = new Set([".exe"]);

export async function GET(
  _request: Request,
  context: { params: Promise<{ filename: string }> }
) {
  const { filename } = await context.params;
  const safeName = path.basename(decodeURIComponent(filename));
  if (!ALLOWED_EXTENSIONS.has(path.extname(safeName).toLowerCase())) {
    return NextResponse.json({ error: "Invalid file" }, { status: 400 });
  }

  const setupDir = path.join(process.cwd(), "setup");
  const filePath = path.join(setupDir, safeName);
  if (!fs.existsSync(filePath)) {
    return NextResponse.json({ error: "Installer not found" }, { status: 404 });
  }

  const buffer = fs.readFileSync(filePath);
  return new NextResponse(buffer, {
    status: 200,
    headers: {
      "Content-Type": "application/octet-stream",
      "Content-Disposition": `attachment; filename="${safeName}"`,
      "Content-Length": String(buffer.byteLength),
    },
  });
}
