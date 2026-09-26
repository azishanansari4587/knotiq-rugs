/* eslint-disable @typescript-eslint/no-explicit-any */
"use server";

import { db } from "@/lib/db";

export interface WorkshopFeedItem {
  id: string;
  title: string;
  subtitle?: string;
  size?: string;
  location: string;
  timeAgo: string;
  imageUrl?: string;
  badgeText: string;
  productSlug?: string;
}

// Fallback curated workshop items to ensure feed is rich & dynamic
const FALLBACK_ITEMS: WorkshopFeedItem[] = [
  {
    id: "fb-1",
    title: "8x10 Hand-Knotted Wool Rug",
    subtitle: "Custom Oushak Pattern",
    size: "8' x 10'",
    location: "California, USA",
    timeAgo: "12m ago",
    badgeText: "Completed Today",
    imageUrl: "https://images.unsplash.com/photo-1600121848594-d8644e57abab?q=80&w=400&auto=format&fit=crop",
  },
  {
    id: "fb-2",
    title: "9x12 Silk & Wool Heritage Rug",
    subtitle: "Deep Indigo & Ivory",
    size: "9' x 12'",
    location: "New York, USA",
    timeAgo: "28m ago",
    badgeText: "Quality Inspected",
    imageUrl: "https://images.unsplash.com/photo-1579656592043-a20e25a4aa4b?q=80&w=400&auto=format&fit=crop",
  },
  {
    id: "fb-3",
    title: "6x9 Vintage Persian Medallion Rug",
    subtitle: "Terracotta & Gold Weave",
    size: "6' x 9'",
    location: "London, UK",
    timeAgo: "45m ago",
    badgeText: "Shipping Today",
    imageUrl: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?q=80&w=400&auto=format&fit=crop",
  },
  {
    id: "fb-4",
    title: "10x14 Modern Minimalist Area Rug",
    subtitle: "Natural Organic Wool",
    size: "10' x 14'",
    location: "Texas, USA",
    timeAgo: "1h ago",
    badgeText: "Completed Today",
    imageUrl: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?q=80&w=400&auto=format&fit=crop",
  },
  {
    id: "fb-5",
    title: "8x10 Traditional Tribal Anatolian Rug",
    subtitle: "Vegetable Dyed Loom",
    size: "8' x 10'",
    location: "Sydney, Australia",
    timeAgo: "2h ago",
    badgeText: "Workshop Finished",
    imageUrl: "https://images.unsplash.com/photo-1513694203232-719a280e022f?q=80&w=400&auto=format&fit=crop",
  },
  {
    id: "fb-6",
    title: "12x15 Custom Mansion Hallway Runner",
    subtitle: "Bespoke Cut & Bound",
    size: "12' x 15'",
    location: "Dubai, UAE",
    timeAgo: "3h ago",
    badgeText: "Ready to Dispatch",
    imageUrl: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?q=80&w=400&auto=format&fit=crop",
  },
];

// Helper to format relative time
function getTimeAgo(date: Date): string {
  const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
  if (seconds < 60) return "Just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

// Helper to parse location from address string/json
function parseLocation(addressStr: string | null | undefined): string {
  if (!addressStr) return "California, USA";
  try {
    const parsed = JSON.parse(addressStr);
    if (parsed.state && parsed.country) {
      return `${parsed.city ? parsed.city + ", " : ""}${parsed.state}, ${parsed.country}`;
    }
    if (parsed.city && parsed.country) {
      return `${parsed.city}, ${parsed.country}`;
    }
  } catch {
    // String address fallback
    const parts = addressStr.split(",").map((s) => s.trim());
    if (parts.length >= 2) {
      return `${parts[parts.length - 2]}, ${parts[parts.length - 1]}`;
    }
  }
  return "California, USA";
}

export async function getWorkshopFeed(): Promise<WorkshopFeedItem[]> {
  try {
    const realItems: WorkshopFeedItem[] = [];

    // 1. Fetch recent orders
    const recentOrders = await db.order.findMany({
      take: 6,
      orderBy: { createdAt: "desc" },
      include: {
        items: {
          take: 1,
          include: {
            product: {
              select: {
                name: true,
                slug: true,
                images: {
                  where: { isMain: true },
                  select: { url: true },
                  take: 1,
                },
              },
            },
          },
        },
      },
    });

    for (const order of recentOrders) {
      const firstItem = order.items[0];
      if (firstItem) {
        const title = firstItem.name || firstItem.product?.name || "Handcrafted Custom Rug";
        const sizeInfo = firstItem.size ? `${firstItem.size} Rug` : undefined;
        const img = firstItem.image || firstItem.product?.images?.[0]?.url;

        realItems.push({
          id: `order-${order.id}`,
          title: sizeInfo ? `${sizeInfo} - ${title}` : title,
          size: firstItem.size || undefined,
          location: parseLocation(order.shippingAddress),
          timeAgo: getTimeAgo(new Date(order.createdAt)),
          imageUrl: img || undefined,
          badgeText: order.status === "SHIPPED" ? "Shipping Today" : "Completed Today",
          productSlug: firstItem.product?.slug,
        });
      }
    }

    // 2. Fetch recent custom rug requests
    const customRequests = await db.customRugRequest.findMany({
      take: 3,
      orderBy: { createdAt: "desc" },
      include: {
        product: {
          select: {
            name: true,
            slug: true,
            images: { take: 1 },
          },
        },
      },
    });

    for (const req of customRequests) {
      const title = req.product?.name || "Bespoke Custom Rug";
      const sizeStr = req.width && req.length ? `${req.width}' x ${req.length}' ${req.unit}` : undefined;

      realItems.push({
        id: `custom-${req.id}`,
        title: sizeStr ? `${sizeStr} ${title}` : title,
        size: sizeStr,
        location: "Workshop Order",
        timeAgo: getTimeAgo(new Date(req.createdAt)),
        imageUrl: req.product?.images?.[0]?.url || undefined,
        badgeText: "Crafted in Workshop",
        productSlug: req.product?.slug,
      });
    }

    // Blend real items with fallback items if real items count < 6
    const combined = [...realItems];
    for (const fb of FALLBACK_ITEMS) {
      if (combined.length >= 8) break;
      combined.push(fb);
    }

    return combined;
  } catch (error) {
    console.error("Error fetching workshop feed:", error);
    return FALLBACK_ITEMS;
  }
}
