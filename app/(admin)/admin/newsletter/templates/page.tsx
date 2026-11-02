import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/require-admin";
import NewsletterTemplatesClient, {
  TemplateRow,
} from "@/components/admin/newsletter/NewsletterTemplatesClient";

export const dynamic = "force-dynamic";

export default async function AdminNewsletterTemplatesPage() {
  await requireAdmin();

  let templates = await db.newsletterTemplate.findMany({
    orderBy: { createdAt: "desc" },
  });

  // Seed default system templates if table is empty
  if (templates.length === 0) {
    await db.newsletterTemplate.createMany({
      data: [
        {
          name: "Welcome Series #1: Heritage Loom Introduction",
          slug: "welcome-series-1",
          category: "WELCOME",
          isSystem: true,
          contentHtml: `<div style="text-align: center; margin-bottom: 24px;">\n  <p style="font-size: 11px; text-transform: uppercase; letter-spacing: 2px; color: #A88A4E; font-weight: 600;">THE ATELIER DISPATCH</p>\n  <h1 style="font-family: serif; font-size: 28px; color: #1F1B16; margin: 8px 0 14px;">Welcome to Knotiq Rugs</h1>\n  <p style="font-size: 14px; line-height: 1.7; color: #5F574D;">From our family looms in Bhadohi, India, we weave generational art with pure New Zealand wool and mulberry silk.</p>\n</div>`,
        },
        {
          name: "Double Opt-In Verification",
          slug: "double-opt-in-verification",
          category: "SYSTEM",
          isSystem: true,
          contentHtml: `<div style="text-align: center; margin-bottom: 24px;">\n  <h1 style="font-family: serif; font-size: 26px; color: #1F1B16;">Confirm your subscription</h1>\n  <p style="font-size: 14px; color: #5F574D;">Click the button below to verify your email and complete your subscription.</p>\n  <div style="margin: 28px 0;"><a href="{{CONFIRM_URL}}" style="background-color: #1B2A41; color: white; padding: 12px 30px; text-decoration: none; border-radius: 4px; font-size: 12px; font-weight: 600; text-transform: uppercase;">Confirm Subscription</a></div>\n</div>`,
        },
        {
          name: "Seasonal Lookbook Showcase",
          slug: "seasonal-lookbook-showcase",
          category: "LOOKBOOK",
          isSystem: false,
          contentHtml: `<div style="text-align: center; margin-bottom: 24px;">\n  <h1 style="font-family: serif; font-size: 30px; color: #1F1B16;">The Heritage Loom Collection</h1>\n  <p style="font-size: 14px; color: #5F574D;">Architectural hand-knotted wool rugs, knot-by-knot in Bhadohi.</p>\n</div>`,
        },
      ],
    });

    templates = await db.newsletterTemplate.findMany({
      orderBy: { createdAt: "desc" },
    });
  }

  const formatted: TemplateRow[] = templates.map((tpl) => ({
    id: tpl.id,
    name: tpl.name,
    slug: tpl.slug,
    category: tpl.category,
    isSystem: tpl.isSystem,
    contentHtml: tpl.contentHtml,
    createdAt: new Date(tpl.createdAt).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }),
  }));

  return <NewsletterTemplatesClient templates={formatted} />;
}

