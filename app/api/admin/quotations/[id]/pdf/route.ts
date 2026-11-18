import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/require-admin";
import { renderQuotationDocumentHtml } from "@/lib/quotations/document-html";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await params;

    const quote = await (db as any).quote.findFirst({
      where: {
        OR: [
          { id },
          { quoteNumber: id },
          { publicToken: id },
        ],
      },
      include: {
        items: {
          orderBy: { sortOrder: "asc" },
        },
        versions: {
          orderBy: { versionNumber: "desc" },
        },
      },
    });

    if (!quote) {
      return new NextResponse("Quotation not found", { status: 404 });
    }

    const url = req.nextUrl;
    const autoDownload =
      url.searchParams.get("download") === "true" ||
      url.searchParams.get("download") === "1";
    const autoPrint =
      url.searchParams.get("print") === "true" ||
      url.searchParams.get("print") === "1" ||
      url.searchParams.get("auto") === "true" ||
      url.searchParams.get("auto") === "1";

    const html = renderQuotationDocumentHtml(quote, {
      autoDownload,
      autoPrint,
    });

    return new NextResponse(html, {
      status: 200,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store, max-age=0",
        "Content-Security-Policy": "default-src 'self' 'unsafe-inline' 'unsafe-eval' https: data: blob:;",
      },
    });
  } catch (error: any) {
    console.error("Error generating quotation PDF view:", error);
    return new NextResponse("Unauthorized or Internal Error", { status: 401 });
  }
}

