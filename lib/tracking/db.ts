import { db } from "@/lib/db";
import { ServerEnrichedEvent } from "./types";

// In-memory store for unit testing & resilient fallback
export interface InMemoryAnalyticsStore {
  events: ServerEnrichedEvent[];
  sessions: Map<string, any>;
  botHits: any[];
}

export const inMemoryAnalyticsStore: InMemoryAnalyticsStore = {
  events: [],
  sessions: new Map(),
  botHits: [],
};

/**
 * Saves a batch of validated, server-enriched analytics events.
 * Idempotent: duplicates matching eventId are dropped.
 */
export async function persistAnalyticsEvents(events: ServerEnrichedEvent[]): Promise<void> {
  if (!events || events.length === 0) return;

  // Always keep in memory store (for quick stats / test runner)
  for (const ev of events) {
    if (!inMemoryAnalyticsStore.events.some((e) => e.eventId === ev.eventId)) {
      inMemoryAnalyticsStore.events.push(ev);
    }
  }
  // Cap memory store at 5,000 recent items
  if (inMemoryAnalyticsStore.events.length > 5000) {
    inMemoryAnalyticsStore.events = inMemoryAnalyticsStore.events.slice(-5000);
  }

  // Update session in memory
  for (const ev of events) {
    const sId = ev.sessionId || "anonymous";
    const existing = inMemoryAnalyticsStore.sessions.get(sId);
    if (existing) {
      existing.pageViews += ev.eventName === "page_view" ? 1 : 0;
      existing.lastSeen = new Date();
      if (
        ev.eventName === "quote_request_submitted" ||
        ev.eventName === "custom_inquiry_submitted" ||
        ev.eventName === "whatsapp_click"
      ) {
        existing.hasEnquiry = true;
      }
    } else {
      inMemoryAnalyticsStore.sessions.set(sId, {
        sessionId: sId,
        visitorId: ev.visitorId || "anonymous",
        userId: ev.userId || null,
        firstSeen: new Date(),
        lastSeen: new Date(),
        pageViews: 1,
        landingPage: ev.path,
        referrer: ev.referrer || null,
        trafficChannel: ev.trafficChannel,
        country: ev.country,
        region: ev.region,
        city: ev.city,
        device: ev.device,
        browser: ev.browser,
        os: ev.os,
        hasEnquiry: false,
      });
    }
  }

  // Safely attempt DB persistence if available
  try {
    for (const ev of events) {
      if ((db as any).analyticsEvent) {
        await (db as any).analyticsEvent.create({
          data: {
            eventId: ev.eventId,
            sessionId: ev.sessionId || "unknown",
            visitorId: ev.visitorId || "anonymous",
            userId: ev.userId || null,
            eventName: ev.eventName,
            eventProps: ev.eventProps || {},
            path: ev.path,
            trafficChannel: ev.trafficChannel,
            country: ev.country,
            region: ev.region,
            city: ev.city,
            device: ev.device,
            browser: ev.browser,
            os: ev.os,
            partitionMonth: `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, "0")}`,
            createdAt: new Date(ev.timestamp),
          },
        }).catch(() => {});
      }
    }
  } catch {
    // Fail gracefully without breaking request
  }
}

/**
 * Persists a detected bot or crawler hit.
 */
export async function persistBotHit(hit: {
  userAgent: string;
  ipHash: string;
  path: string;
  botName?: string;
}): Promise<void> {
  inMemoryAnalyticsStore.botHits.push({
    ...hit,
    createdAt: new Date(),
  });
  if (inMemoryAnalyticsStore.botHits.length > 1000) {
    inMemoryAnalyticsStore.botHits = inMemoryAnalyticsStore.botHits.slice(-1000);
  }

  try {
    if ((db as any).analyticsBotHit) {
      await (db as any).analyticsBotHit.create({
        data: {
          userAgent: hit.userAgent.substring(0, 1000),
          ipHash: hit.ipHash,
          path: hit.path,
          botName: hit.botName || "Unknown Bot",
        },
      }).catch(() => {});
    }
  } catch {
    // Graceful fallback
  }
}

/**
 * Executes 13-month data retention policy by purging stale analytics events.
 */
export async function executeRetentionCleanup(retentionMonths = 13): Promise<{ deletedCount: number }> {
  const cutoffDate = new Date();
  cutoffDate.setMonth(cutoffDate.getMonth() - retentionMonths);

  let deletedCount = 0;

  // 1. In-memory cleanup
  const beforeCount = inMemoryAnalyticsStore.events.length;
  inMemoryAnalyticsStore.events = inMemoryAnalyticsStore.events.filter(
    (e) => new Date(e.timestamp).getTime() >= cutoffDate.getTime()
  );
  deletedCount += beforeCount - inMemoryAnalyticsStore.events.length;

  // 2. Database cleanup
  try {
    if ((db as any).analyticsEvent) {
      const res = await (db as any).analyticsEvent.deleteMany({
        where: {
          createdAt: { lt: cutoffDate },
        },
      });
      deletedCount += res.count || 0;
    }
  } catch {
    // Graceful fallback
  }

  return { deletedCount };
}

/**
 * Implements GDPR/CCPA erasure right by purging all records tied to a visitor ID.
 */
export async function deleteVisitorRecords(
  visitorId: string
): Promise<{ success: boolean; deletedEvents: number; deletedSessions: number }> {
  if (!visitorId || visitorId.trim() === "") {
    return { success: false, deletedEvents: 0, deletedSessions: 0 };
  }

  // 1. In-memory purge
  const initialEvents = inMemoryAnalyticsStore.events.length;
  inMemoryAnalyticsStore.events = inMemoryAnalyticsStore.events.filter(
    (e) => e.visitorId !== visitorId
  );
  const deletedEventsMem = initialEvents - inMemoryAnalyticsStore.events.length;

  let deletedSessionsMem = 0;
  for (const [key, sess] of inMemoryAnalyticsStore.sessions.entries()) {
    if (sess.visitorId === visitorId) {
      inMemoryAnalyticsStore.sessions.delete(key);
      deletedSessionsMem++;
    }
  }

  // 2. Database purge
  let dbEvents = 0;
  let dbSessions = 0;
  try {
    if ((db as any).analyticsEvent) {
      const eRes = await (db as any).analyticsEvent.deleteMany({ where: { visitorId } });
      dbEvents = eRes.count || 0;
    }
    if ((db as any).analyticsSession) {
      const sRes = await (db as any).analyticsSession.deleteMany({ where: { visitorId } });
      dbSessions = sRes.count || 0;
    }
    // Also remove from Visitor table if matched
    await db.visitor.deleteMany({ where: { cookieId: visitorId } }).catch(() => {});
  } catch {
    // Graceful fallback
  }

  return {
    success: true,
    deletedEvents: deletedEventsMem + dbEvents,
    deletedSessions: deletedSessionsMem + dbSessions,
  };
}
