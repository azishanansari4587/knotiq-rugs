"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth-session";
import { headers } from "next/headers";
import { z } from "zod";
import {
  requestSubscription,
  confirmSubscription,
  unsubscribeSubscriber,
  updatePreferences,
  eraseSubscriberData,
  exportSubscriberData,
  SubscribeResponse,
} from "@/lib/newsletter/service";

const subscribeInputSchema = z.object({
  email: z.string().email(),
  name: z.string().optional(),
  source: z.string().optional(),
  locale: z.string().optional(),
  country: z.string().optional(),
  interests: z.array(z.string()).optional(),
  honeypot: z.string().optional(),
  formLoadedAt: z.number().optional(),
  type: z.enum(["RETAIL", "TRADE", "DESIGNER"]).optional(),
});

/**
 * Public Server Action for newsletter subscription.
 * Handles bot protection, rate limiting, and double opt-in dispatch.
 */
export async function subscribeToNewsletter(formData: FormData): Promise<SubscribeResponse> {
  const headerList = await headers();
  const forwardedFor = headerList.get("x-forwarded-for");
  const realIp = headerList.get("x-real-ip");
  const ip = forwardedFor ? forwardedFor.split(",")[0].trim() : realIp || "127.0.0.1";
  const userAgent = headerList.get("user-agent") || undefined;

  const rawInterests = formData.get("interests");
  let interests: string[] | undefined;
  if (typeof rawInterests === "string" && rawInterests.trim().length > 0) {
    try {
      interests = JSON.parse(rawInterests);
    } catch {
      interests = rawInterests.split(",").map((s) => s.trim());
    }
  }

  const rawFormLoadedAt = formData.get("formLoadedAt");
  const formLoadedAt = rawFormLoadedAt ? Number(rawFormLoadedAt) : undefined;

  const parsed = subscribeInputSchema.safeParse({
    email: (formData.get("email") as string || "").trim(),
    name: (formData.get("name") as string || "").trim() || undefined,
    source: (formData.get("source") as string || "").trim() || undefined,
    locale: (formData.get("locale") as string || "").trim() || undefined,
    country: (formData.get("country") as string || "").trim() || undefined,
    interests,
    honeypot: (formData.get("website_url") as string || "").trim() || undefined,
    formLoadedAt,
    type: (formData.get("type") as "RETAIL" | "TRADE" | "DESIGNER") || undefined,
  });

  if (!parsed.success) {
    return {
      success: false,
      message: "Please provide a valid email address.",
    };
  }

  return await requestSubscription({
    ...parsed.data,
    ip,
    userAgent,
  });
}

/**
 * Public Server Action to confirm double opt-in subscription.
 */
export async function confirmNewsletterAction(token: string) {
  return await confirmSubscription(token);
}

/**
 * Public Server Action to process unsubscribe requests.
 */
export async function unsubscribeAction(formData: FormData) {
  const token = (formData.get("token") as string) || undefined;
  const email = (formData.get("email") as string) || undefined;
  const reason = (formData.get("reason") as string) || undefined;

  return await unsubscribeSubscriber({ token, email, reason });
}

/**
 * Public Server Action to update subscriber preferences via token.
 */
export async function updatePreferencesAction(input: {
  token: string;
  name?: string;
  country?: string;
  locale?: string;
  interests?: string[];
  frequency?: "WEEKLY" | "BIWEEKLY" | "MONTHLY";
}) {
  return await updatePreferences(input);
}

/**
 * Public Server Action for GDPR Right to Erasure.
 */
export async function eraseMyDataAction(token: string) {
  return await eraseSubscriberData(token);
}

/**
 * Public Server Action for GDPR Data Portability Download.
 */
export async function exportMyDataAction(token: string) {
  return await exportSubscriberData(token);
}

/**
 * Admin Server Action to delete a single subscriber.
 */
export async function deleteSubscriber(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = formData.get("id") as string;

  if (id) {
    await db.subscriber.delete({
      where: { id },
    });
    revalidatePath("/admin/subscribers");
    revalidatePath("/admin/newsletter/subscribers");
  }
}

/**
 * Admin Server Action to delete multiple subscribers.
 */
export async function deleteSubscribers(ids: string[]): Promise<{ success: boolean; message?: string }> {
  await requireAdmin();
  if (!ids || ids.length === 0) return { success: false, message: "No subscribers selected" };

  try {
    await db.subscriber.deleteMany({
      where: { id: { in: ids } },
    });
    revalidatePath("/admin/subscribers");
    revalidatePath("/admin/newsletter/subscribers");
    return { success: true };
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Failed to delete subscribers";
    return { success: false, message: msg };
  }
}