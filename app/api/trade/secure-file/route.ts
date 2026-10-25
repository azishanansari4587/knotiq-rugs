import { NextRequest, NextResponse } from "next/server";
import { verifySignedFileToken } from "@/lib/signed-urls";
import { getTradeSession } from "@/lib/trade-auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limiter";
import { promises as fs } from "fs";
import path from "path";

export async function GET(req: NextRequest) {
  try {
    const ip = getClientIp(req.headers);
    const rateCheck = await checkRateLimit(`secure_file_dl_${ip}`, {
      maxRequests: 50,
      windowSeconds: 60,
    });

    if (!rateCheck.success) {
      return NextResponse.json(
        { success: false, message: "Download rate limit exceeded. Please wait." },
        { status: 429 }
      );
    }

    const { searchParams } = new URL(req.url);
    const token = searchParams.get("token");

    if (!token) {
      return NextResponse.json(
        { success: false, message: "Missing required download token." },
        { status: 400 }
      );
    }

    const verification = verifySignedFileToken(token);
    if (!verification.valid || !verification.filePath) {
      return NextResponse.json(
        { success: false, message: verification.error || "Invalid or expired token." },
        { status: 403 }
      );
    }

    // IDOR Protection: Verify caller session matches token account or is admin
    const session = await getTradeSession();
    if (session.isAuthenticated && !session.isAdmin) {
      if (session.tradeAccount && session.tradeAccount.id !== verification.tradeAccountId) {
        return NextResponse.json(
          { success: false, message: "Access forbidden: File belongs to another trade account." },
          { status: 403 }
        );
      }
    }

    // Path traversal defense
    const requestedPath = path.normalize(verification.filePath).replace(/^(\.\.(\/|\\|$))+/, "");
    if (requestedPath.includes("..")) {
      return NextResponse.json(
        { success: false, message: "Invalid file path." },
        { status: 400 }
      );
    }

    // Resolve file from private_uploads or root
    let resolvedPath = path.isAbsolute(requestedPath)
      ? requestedPath
      : path.join(/*turbopackIgnore: true*/ process.cwd(), requestedPath.startsWith("private_uploads") ? "" : "private_uploads", requestedPath);

    try {
      await fs.access(resolvedPath);
    } catch {
      // Check in private_uploads/trade_docs
      const docPath = path.join(/*turbopackIgnore: true*/ process.cwd(), "private_uploads", "trade_docs", path.basename(requestedPath));
      try {
        await fs.access(docPath);
        resolvedPath = docPath;
      } catch {
        return NextResponse.json(
          { success: false, message: "The requested trade document was not found." },
          { status: 404 }
        );
      }
    }

    const fileBuffer = await fs.readFile(/*turbopackIgnore: true*/ resolvedPath);
    const fileName = path.basename(resolvedPath);
    const ext = path.extname(fileName).toLowerCase();

    let mimeType = "application/octet-stream";
    if (ext === ".pdf") mimeType = "application/pdf";
    else if (ext === ".jpg" || ext === ".jpeg") mimeType = "image/jpeg";
    else if (ext === ".png") mimeType = "image/png";
    else if (ext === ".webp") mimeType = "image/webp";

    return new NextResponse(fileBuffer, {
      status: 200,
      headers: {
        "Content-Type": mimeType,
        "Content-Disposition": `inline; filename="${fileName}"`,
        "Cache-Control": "private, no-cache, no-store, must-revalidate",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error: any) {
    console.error("Secure file download error:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error reading secure file." },
      { status: 500 }
    );
  }
}
