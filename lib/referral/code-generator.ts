import { db } from "@/lib/db";

/**
 * Generates an uppercase, unique promo code from a name and percentage.
 * Example: "Aamna Khan" with 10% -> "AAMNA10"
 * If taken, appends random alphanumeric digits (e.g. "AAMNA10X", "AAMNA10-2")
 */
export function sanitizeCodeCandidate(raw: string): string {
  return raw
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, 16);
}

export async function generateUniqueReferralCode(
  name: string,
  discountPct: number = 10
): Promise<string> {
  // Extract first name or prefix
  const cleanName = name
    .trim()
    .split(/\s+/)[0]
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "");

  const basePrefix = cleanName.length >= 2 ? cleanName.slice(0, 8) : "REF";
  const pctSuffix = Math.round(discountPct).toString();
  const primaryCandidate = `${basePrefix}${pctSuffix}`;

  // Check if primary candidate is available
  const existingPrimary = await db.referralCode.findFirst({
    where: { code: primaryCandidate },
    select: { id: true },
  });

  if (!existingPrimary) {
    // Also verify against Coupon table
    const existingCoupon = await db.coupon.findFirst({
      where: { code: primaryCandidate },
      select: { id: true },
    });
    if (!existingCoupon) {
      return primaryCandidate;
    }
  }

  // Generate numbered or random candidates until unique
  for (let attempt = 1; attempt <= 10; attempt++) {
    const candidate = `${basePrefix}${pctSuffix}-${attempt}`;
    const [c1, c2] = await Promise.all([
      db.referralCode.findFirst({ where: { code: candidate }, select: { id: true } }),
      db.coupon.findFirst({ where: { code: candidate }, select: { id: true } }),
    ]);

    if (!c1 && !c2) {
      return candidate;
    }
  }

  // Fallback to random hex suffix
  const randomSuffix = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `${basePrefix}${pctSuffix}-${randomSuffix}`;
}

