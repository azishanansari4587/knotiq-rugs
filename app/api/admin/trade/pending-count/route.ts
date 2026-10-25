import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth-session";
import { db, getTradeDb } from "@/lib/db";

export async function GET() {
  try {
    const session = await getCurrentSession();
    if (!session || session.role !== "ADMIN") {
      return NextResponse.json({ pendingCount: 0 }, { status: 401 });
    }

    const prisma = getTradeDb() || db;
    const pendingCount = await prisma.tradeApplication.count({
      where: {
        status: "PENDING",
      },
    });

    return NextResponse.json({ success: true, pendingCount });
  } catch (error) {
    return NextResponse.json({ success: false, pendingCount: 0 }, { status: 500 });
  }
}
