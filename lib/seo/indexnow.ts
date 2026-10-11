import { SITE_URL } from "@/lib/seo";

/**
 * Pings Bing & Yandex via the IndexNow protocol whenever a product, blog post, or offer is published/updated.
 * Safely skips silently if INDEXNOW_KEY is not configured in the environment.
 */
export async function pingIndexNow(urls: string[]): Promise<{ success: boolean; skipped?: boolean }> {
  const indexNowKey = process.env.INDEXNOW_KEY;

  if (!indexNowKey || !indexNowKey.trim()) {
    return { success: true, skipped: true };
  }

  try {
    const host = new URL(SITE_URL).host;
    const body = {
      host,
      key: indexNowKey.trim(),
      keyLocation: `${SITE_URL}/${indexNowKey.trim()}.txt`,
      urlList: urls.map((u) => (u.startsWith("http") ? u : `${SITE_URL}${u.startsWith("/") ? "" : "/"}${u}`)),
    };

    const res = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: {
        "Content-Type": "application/json; charset=utf-8",
      },
      body: JSON.stringify(body),
    });

    return { success: res.ok };
  } catch (error) {
    if (process.env.NODE_ENV !== "production") {
      console.warn("[IndexNow] Ping failed silently:", error);
    }
    return { success: false };
  }
}
