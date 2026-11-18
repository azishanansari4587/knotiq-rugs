import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { renderQuotationDocumentHtml } from "@/lib/quotations/document-html";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  try {
    const { token } = await params;

    const quote = await (db as any).quote.findFirst({
      where: {
        OR: [
          { publicToken: token },
          { id: token },
          { quoteNumber: token },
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
      return new NextResponse("Quotation link has expired or is invalid.", { status: 404 });
    }

    // Increment view count and mark VIEWED if in SENT status
    try {
      const updateData: any = {
        viewCount: { increment: 1 },
        viewedAt: quote.viewedAt || new Date(),
      };
      if (quote.status === "SENT") {
        updateData.status = "VIEWED";
      }
      await (db as any).quote.update({
        where: { id: quote.id },
        data: updateData,
      });

      // Log activity
      await (db as any).quoteActivity?.create?.({
        data: {
          quoteId: quote.id,
          action: "VIEWED",
          actorName: quote.buyerName || "Buyer",
          note: "Viewed or printed quotation document via secure public link",
        },
      });
    } catch (e) {
      console.warn("Failed to update quotation view status:", e);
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
    console.error("Error generating public quotation PDF view:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}

