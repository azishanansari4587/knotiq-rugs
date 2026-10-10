import { NextResponse } from "next/server";
import { testSmtpAction } from "@/actions/test-smtp";
import { getCurrentSession } from "@/lib/auth-session";

export async function GET() {
  const session = await getCurrentSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json(
      { success: false, message: "Forbidden: Admin access required." },
      { status: 403 }
    );
  }

  const result = await testSmtpAction();
  return NextResponse.json(result);
}
