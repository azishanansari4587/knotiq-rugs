import { NextRequest, NextResponse } from "next/server";
import { pingIndexNow, getIndexNowConfig } from "@/lib/seo/indexnow";

export const dynamic = "force-dynamic";

/**
 * Validates request authorization (supports optional bearer token, x-indexnow-secret, or query param).
 * If neither INDEXNOW_SECRET nor CRON_SECRET is configured, ping is permitted.
 */
function isAuthorized(req: NextRequest): boolean {
  const expectedSecret = process.env.INDEXNOW_SECRET || process.env.CRON_SECRET;
  if (!expectedSecret) return true; // Open if no secret is set

  const authHeader = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  const customHeader = req.headers.get("x-indexnow-secret");
  const querySecret = req.nextUrl.searchParams.get("secret");

  return (
    authHeader === expectedSecret ||
    customHeader === expectedSecret ||
    querySecret === expectedSecret
  );
}

/**
 * GET /api/indexnow
 * - If '?url=...' is passed, pings that URL.
 * - Otherwise, returns the active IndexNow status and key verification info.
 */
export async function GET(req: NextRequest) {
  const config = getIndexNowConfig();
  const urlParam = req.nextUrl.searchParams.get("url");

  // Health / Configuration check
  if (!urlParam) {
    return NextResponse.json({
      success: true,
      service: "IndexNow Auto-Ping Service",
      engines: ["Microsoft Bing", "Yandex", "Seznam.cz", "Naver"],
      host: config.host,
      keyLocation: config.keyLocation,
      key: config.key,
      usage: {
        post: "POST /api/indexnow with JSON body { urls: ['/product/xyz'] } or { url: '/product/xyz' }",
        get_single: "GET /api/indexnow?url=/product/xyz",
      },
    });
  }

  // Authorization check for active ping
  if (!isAuthorized(req)) {
    return NextResponse.json(
      { success: false, error: "Unauthorized. Provide valid secret." },
      { status: 401 }
    );
  }

  const result = await pingIndexNow([urlParam]);
  return NextResponse.json(result, { status: result.success ? 200 : result.status });
}

/**
 * POST /api/indexnow
 * Accepts:
 * {
 *   "url": "/product/persian-heritage"
 * }
 * or
 * {
 *   "urls": ["/product/persian-heritage", "/rugs", "/blog/hand-knotted-rugs"]
 * }
 * or
 * {
 *   "slug": "persian-heritage",
 *   "type": "product" | "blog" | "category"
 * }
 */
export async function POST(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json(
      { success: false, error: "Unauthorized. Provide valid secret." },
      { status: 401 }
    );
  }

  try {
    const body = await req.json().catch(() => ({}));
    let urlsToPing: string[] = [];

    if (Array.isArray(body.urls)) {
      urlsToPing = body.urls;
    } else if (typeof body.url === "string") {
      urlsToPing = [body.url];
    } else if (body.slug) {
      const type = body.type || "product";
      const prefix = type === "product" ? "/product" : type === "blog" ? "/blog" : type === "category" ? "/category" : "";
      urlsToPing = [`${prefix}/${body.slug}`];
    }

    if (urlsToPing.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: "No URLs specified. Provide 'url' (string) or 'urls' (array of strings).",
        },
        { status: 400 }
      );
    }

    const result = await pingIndexNow(urlsToPing, {
      key: body.key,
      host: body.host,
    });

    return NextResponse.json(result, {
      status: result.success ? 200 : result.status >= 400 ? result.status : 500,
    });
  } catch (error: any) {
    console.error("[IndexNow API] Request error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error?.message || "Failed to process IndexNow ping",
      },
      { status: 500 }
    );
  }
}
