import { NextRequest, NextResponse } from "next/server";
import { deleteVisitorRecords } from "@/lib/tracking/db";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    const visitorId = body?.visitorId;

    if (!visitorId || typeof visitorId !== "string" || visitorId.trim() === "") {
      return new NextResponse(
        JSON.stringify({ error: "Missing or invalid visitorId" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const cleanVisitorId = visitorId.trim();
    const result = await deleteVisitorRecords(cleanVisitorId);

    return new NextResponse(
      JSON.stringify({
        success: true,
        message: `Successfully deleted all records associated with visitor ID ${cleanVisitorId}`,
        deletedEvents: result.deletedEvents,
        deletedSessions: result.deletedSessions,
      }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Data deletion error:", error);
    return new NextResponse(
      JSON.stringify({ error: "Failed to process data deletion request" }),
      { status: 500 }
    );
  }
}
