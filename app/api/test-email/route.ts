import { NextResponse } from "next/server";
import { testSmtpAction } from "@/actions/test-smtp";

export async function GET() {
  const result = await testSmtpAction();
  return NextResponse.json(result);
}
