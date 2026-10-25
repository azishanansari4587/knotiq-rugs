import { NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@/lib/rate-limiter";
import { promises as fs } from "fs";
import path from "path";
import crypto from "crypto";

import { scanUploadBuffer } from "@/lib/file-antivirus";

// Allowed MIME types for trade document verification
const ALLOWED_MIME_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
];

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB limit

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req.headers);
    const rateCheck = await checkRateLimit(`doc_upload_${ip}`, {
      maxRequests: 10,
      windowSeconds: 60,
    });
    if (!rateCheck.success) {
      return NextResponse.json(
        { success: false, message: "Too many upload attempts. Please wait." },
        { status: 429 }
      );
    }

    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const documentType = (formData.get("documentType") as string) || "BUSINESS_REGISTRATION";

    if (!file) {
      return NextResponse.json({ success: false, message: "No file provided." }, { status: 400 });
    }

    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      return NextResponse.json(
        {
          success: false,
          message: "Unsupported file type. Please upload a PDF, PNG, or JPG document.",
        },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json(
        {
          success: false,
          message: "File exceeds 10 MB limit. Please compress or select a smaller file.",
        },
        { status: 400 }
      );
    }

    // Convert file to buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Deep Antivirus & Magic-byte signature scan
    const scanResult = scanUploadBuffer(buffer, file.name, file.type);
    if (!scanResult.isSafe) {
      return NextResponse.json(
        {
          success: false,
          message: `Security validation failed: ${scanResult.threatDetails || "Disallowed file structure."}`,
        },
        { status: 400 }
      );
    }

    // Private storage directory outside public web root
    const uploadDir = path.join(process.cwd(), "private_uploads", "trade_docs");
    await fs.mkdir(uploadDir, { recursive: true });

    // Generate collision-proof randomized filename
    const safeExtension = path.extname(file.name) || (file.type === "application/pdf" ? ".pdf" : ".png");
    const storedFileName = `${Date.now()}_${crypto.randomBytes(12).toString("hex")}${safeExtension}`;
    const destinationPath = path.join(uploadDir, storedFileName);

    await fs.writeFile(destinationPath, buffer);

    return NextResponse.json({
      success: true,
      fileReference: storedFileName,
      fileName: file.name,
      fileSize: file.size,
      mimeType: file.type,
      documentType,
    });
  } catch (error: any) {
    console.error("❌ Document upload error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to upload document. Please try again." },
      { status: 500 }
    );
  }
}
