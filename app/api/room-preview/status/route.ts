import { NextRequest, NextResponse } from "next/server";
import { getRoomPreviewStatus } from "@/lib/room-preview/service";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const publicId = searchParams.get("publicId");
    const token = searchParams.get("token");

    if (!publicId || !token) {
      return NextResponse.json(
        { error: "Public ID and access token are required" },
        { status: 400 }
      );
    }

    const status = await getRoomPreviewStatus({
      publicId,
      accessToken: token,
    });

    if (!status) {
      return NextResponse.json(
        { error: "Room Preview request not found or unauthorized" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: status,
    });
  } catch (err: any) {
    console.error("[RoomPreview Status Error]:", err);
    return NextResponse.json(
      { error: err.message || "Failed to retrieve status" },
      { status: 500 }
    );
  }
}

