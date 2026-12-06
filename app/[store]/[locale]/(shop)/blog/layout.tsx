import type { Metadata } from "next";
import { SITE_URL } from "@/lib/seo";

export const metadata: Metadata = {
  alternates: {
    types: {
      "application/rss+xml": `${SITE_URL}/blog/rss.xml`,
      "application/atom+xml": `${SITE_URL}/blog/atom.xml`,
      "application/feed+json": `${SITE_URL}/blog/feed.json`,
    },
  },
};

export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
