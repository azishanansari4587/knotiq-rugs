import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

/**
 * /llms.txt route handler
 * Serves the authoritative, factual llms.txt content for AI search engines and agents.
 */
export async function GET() {
  const filePath = path.join(process.cwd(), "public", "llms.txt");
  let content = "";
  try {
    content = fs.readFileSync(filePath, "utf8");
  } catch {
    content = "# Knotiq Rugs\n\n> Handcrafted luxury wool and silk rugs woven by master Indian artisans.\n";
  }

  return new NextResponse(content, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=86400, s-maxage=86400, stale-while-revalidate=604800",
    },
  });
}
