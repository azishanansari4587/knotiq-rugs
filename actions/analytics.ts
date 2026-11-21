"use server";

import { db } from "@/lib/db";
import { headers, cookies } from "next/headers";
import { UAParser } from "ua-parser-js"; // npm install ua-parser-js

export async function trackVisitor() {
  try {
    const cookieStore = await cookies();
    const headersList = await headers();

    // 1. Visitor ID nikalo ya generate karke cookie set karo (post-hydration, avoids SSR cache pollution)
    let visitorId = cookieStore.get("visitor_id")?.value;
    if (!visitorId) {
      visitorId = crypto.randomUUID();
      try {
        cookieStore.set("visitor_id", visitorId, {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: "lax",
          maxAge: 60 * 60 * 24 * 365, // 1 Year
          path: "/",
        });
      } catch {
        // Safe fallback in readonly cookie environments
      }
    }

    // 2. IP Address nikalo
    const ip = (await headersList).get("x-forwarded-for") || "Unknown";

    // 3. Device Info nikalo
    const userAgent = (await headersList).get("user-agent") || "";
    const parser = new UAParser(userAgent);
    const result = parser.getResult();

    const deviceType = result.device.model || "Desktop";
    const os = result.os.name;
    const browser = result.browser.name;

    // 4. DB mein check karo ya create karo
    const existingVisitor = await db.visitor.findUnique({
      where: { cookieId: visitorId },
    });

    if (existingVisitor) {
      // Agar pehle se hai, to visits count badhao aur lastVisit update karo
      await db.visitor.update({
        where: { cookieId: visitorId },
        data: {
          visits: { increment: 1 },
          lastVisit: new Date(),
          ipAddress: ip, // IP change ho sakta hai agar wifi badla to
        },
      });
    } else {
      // Naya banda hai!
      await db.visitor.create({
        data: {
          cookieId: visitorId,
          ipAddress: ip,
          device: `${deviceType} - ${result.device.vendor || ''}`,
          os: os,
          browser: browser,
          viewedProducts: [],
        },
      });
    }

    return { success: true };

  } catch (error) {
    console.error("Tracking Error:", error);
    return { success: false };
  }
}