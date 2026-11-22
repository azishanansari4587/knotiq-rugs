import fs from "fs";
import path from "path";
import { NextResponse } from "next/server";

export const LLMS_HEADERS = {
  "Content-Type": "text/plain; charset=utf-8",
  "Cache-Control": "public, max-age=86400, s-maxage=86400, stale-while-revalidate=604800",
} as const;

export function getLlmsContent(): string {
  const filePath = path.join(process.cwd(), "public", "llms.txt");
  try {
    return fs.readFileSync(filePath, "utf8");
  } catch {
    return "# Knotiq Rugs\n\n> Handcrafted luxury wool and silk rugs woven by master Indian artisans.\n";
  }
}

export function createLlmsResponse(): NextResponse {
  const content = getLlmsContent();
  return new NextResponse(content, {
    status: 200,
    headers: LLMS_HEADERS,
  });
}
