import { SITE_URL } from "@/lib/seo";

export const DEFAULT_INDEXNOW_KEY = "c1ad6607310e4ee29646201a0025256d";

export interface IndexNowPayload {
  host: string;
  key: string;
  keyLocation: string;
  urlList: string[];
}

export interface IndexNowResult {
  success: boolean;
  status: number;
  message: string;
  host: string;
  keyLocation: string;
  submittedUrls: string[];
  skipped?: boolean;
}

/**
 * Returns the active IndexNow API key and metadata.
 */
export function getIndexNowConfig() {
  const cleanSiteUrl = (SITE_URL || "https://www.knotiqrugs.com").replace(/\/+$/, "");
  const key = process.env.INDEXNOW_KEY?.trim() || DEFAULT_INDEXNOW_KEY;
  let host = "www.knotiqrugs.com";

  try {
    host = new URL(cleanSiteUrl).host;
  } catch {
    // fallback
  }

  return {
    key,
    host,
    siteUrl: cleanSiteUrl,
    keyLocation: `${cleanSiteUrl}/${key}.txt`,
  };
}

/**
 * Normalizes input URLs to absolute URLs on the site's domain.
 */
export function normalizeUrls(rawUrls: string | string[], siteUrl: string): string[] {
  const list = Array.isArray(rawUrls) ? rawUrls : [rawUrls];
  const normalized = list
    .filter((u): u is string => typeof u === "string" && u.trim().length > 0)
    .map((u) => {
      const trimmed = u.trim();
      if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
        return trimmed;
      }
      return `${siteUrl}${trimmed.startsWith("/") ? "" : "/"}${trimmed}`;
    });

  return Array.from(new Set(normalized));
}

/**
 * Pings Bing, Yandex, and other search engines via the IndexNow protocol whenever a page/product is published or updated.
 * IndexNow automatically redistributes submissions across Microsoft Bing, Yandex, Seznam, and Naver.
 */
export async function pingIndexNow(
  urls: string | string[],
  options?: { key?: string; host?: string }
): Promise<IndexNowResult> {
  const config = getIndexNowConfig();
  const key = options?.key?.trim() || config.key;
  const host = options?.host?.trim() || config.host;
  const keyLocation = `${config.siteUrl}/${key}.txt`;

  const urlList = normalizeUrls(urls, config.siteUrl);

  if (urlList.length === 0) {
    return {
      success: true,
      status: 200,
      message: "No URLs provided to ping.",
      host,
      keyLocation,
      submittedUrls: [],
      skipped: true,
    };
  }

  const payload: IndexNowPayload = {
    host,
    key,
    keyLocation,
    urlList,
  };

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000); // 10s timeout

    const res = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "User-Agent": "KnotiqRugs-IndexNow-Bot/1.0",
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    const isSuccess = res.ok || res.status === 200 || res.status === 202;

    let responseMessage = "URLs submitted to IndexNow successfully";
    if (res.status === 200) responseMessage = "OK - URLs submitted to IndexNow";
    else if (res.status === 202) responseMessage = "Accepted - URLs received by IndexNow and queued for indexing";
    else if (res.status === 400) responseMessage = "Bad Request - Invalid payload format";
    else if (res.status === 403) responseMessage = `Forbidden - IndexNow key not valid or key file not found at ${keyLocation}`;
    else if (res.status === 422) responseMessage = "Unprocessable Entity - URLs do not belong to the host or key invalid";
    else if (res.status === 429) responseMessage = "Too Many Requests - Rate limited by IndexNow";

    if (process.env.NODE_ENV !== "production") {
      console.log(`[IndexNow] ${res.status}: ${responseMessage}`, {
        count: urlList.length,
        host,
      });
    }

    return {
      success: isSuccess,
      status: res.status,
      message: responseMessage,
      host,
      keyLocation,
      submittedUrls: urlList,
    };
  } catch (error: any) {
    const errorMsg = error?.name === "AbortError" ? "Request timed out after 10s" : error?.message || "Unknown error";
    console.warn("[IndexNow] Ping failed:", errorMsg);

    return {
      success: false,
      status: 500,
      message: `IndexNow ping failed: ${errorMsg}`,
      host,
      keyLocation,
      submittedUrls: urlList,
    };
  }
}
