import { NextResponse } from "next/server";
import { getPublishedFeedPosts, buildJsonFeed, FeedContentMode, DEFAULT_FEED_MODE } from "@/lib/blog-feed";

export const revalidate = 86400; // 24h cache

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const modeParam = searchParams.get("mode") as FeedContentMode | null;
  const mode = modeParam === "full" || modeParam === "summary" ? modeParam : DEFAULT_FEED_MODE;

  const posts = await getPublishedFeedPosts(50);
  const jsonFeed = buildJsonFeed(posts, mode);

  return NextResponse.json(jsonFeed, {
    status: 200,
    headers: {
      "Content-Type": "application/feed+json; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
