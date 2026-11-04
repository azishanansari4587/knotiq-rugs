import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { markRoomPreviewPaid, getStripeClient } from "@/lib/room-preview/service";
import { ROOM_PREVIEW_STATUS } from "@/lib/room-preview/constants";

export const runtime = "nodejs";

const ConfirmRoomPreviewSchema = z.object({
  publicId: z.string().min(1, "Public ID is required"),
  accessToken: z.string().min(1, "Access token is required"),
  paymentIntentId: z.string().optional().nullable(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = ConfirmRoomPreviewSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid confirmation parameters" }, { status: 400 });
    }

    const { publicId, accessToken, paymentIntentId } = parsed.data;

    const request = await (db as any).roomPreviewRequest.findFirst({
      where: {
        publicId,
        accessToken,
      },
    });

    if (!request) {
      return NextResponse.json({ error: "Room preview request not found or unauthorized" }, { status: 404 });
    }

    if (request.status !== ROOM_PREVIEW_STATUS.PENDING_PAYMENT) {
      return NextResponse.json({
        success: true,
        publicId,
        status: request.status,
        isPaid: true,
      });
    }

    const effectivePaymentId = paymentIntentId || request.paymentId;

    if (effectivePaymentId && effectivePaymentId.startsWith("pi_")) {
      const { stripe } = await getStripeClient();
      const paymentIntent = await stripe.paymentIntents.retrieve(effectivePaymentId);

      if (paymentIntent.status !== "succeeded") {
        return NextResponse.json(
          { error: `Payment is not completed. Current status: ${paymentIntent.status}` },
          { status: 400 }
        );
      }
    }

    const updated = await markRoomPreviewPaid({
      id: request.id,
      publicId: request.publicId,
      paymentId: effectivePaymentId || "confirmed",
      paymentProvider: "stripe",
    });

    return NextResponse.json({
      success: true,
      publicId: updated.publicId,
      status: updated.status,
      isPaid: true,
    });
  } catch (err: any) {
    console.error("[RoomPreview Confirm Error]:", err);
    return NextResponse.json(
      { error: err.message || "Failed to confirm room preview payment" },
      { status: 500 }
    );
  }
}

