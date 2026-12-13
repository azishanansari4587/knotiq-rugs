import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  const country =
    request.headers.get("x-vercel-ip-country") ||
    request.headers.get("cf-ipcountry") ||
    null; // null lets the client fall back to browser locale/timezone instead of assuming India

  const response = NextResponse.json(
    { country },
    {
      headers: {
        "Cache-Control": "no-store, max-age=0, must-revalidate",
      },
    }
  );

  if (country) {
    response.cookies.set("user-country", country, {
      path: "/",
      maxAge: 604800, // 7 days (as requested)
      sameSite: "lax",
    });
  }

  return response;
}
