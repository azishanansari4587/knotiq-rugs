import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/require-admin";
import NewsletterAutomationsClient, {
  AutomationFlow,
} from "@/components/admin/newsletter/NewsletterAutomationsClient";

export const dynamic = "force-dynamic";

export default async function AdminNewsletterAutomationsPage() {
  await requireAdmin();

  let automations = await db.newsletterAutomation.findMany({
    include: {
      steps: { orderBy: { stepOrder: "asc" } },
      _count: { select: { runs: true } },
    },
  });

  // Seed default Welcome Series if none exist
  if (automations.length === 0) {
    const welcome = await db.newsletterAutomation.create({
      data: {
        name: "Welcome Series: The Loom Journey",
        triggerType: "WELCOME_SERIES",
        description: "Engages new subscribers across 7 days with craft stories, natural dyeing techniques, and architectural sizing guides.",
        isActive: true,
        steps: {
          create: [
            {
              stepOrder: 1,
              delayHours: 0,
              subject: "Welcome to Knotiq Rugs — Generations of Handcrafted Loom Art",
              contentHtml: `<p>Welcome to our atelier family...</p>`,
            },
            {
              stepOrder: 2,
              delayHours: 72,
              subject: "The Weaver's Hand: How Bhadohi's Natural Dyes Breathe",
              contentHtml: `<p>In our second dispatch, discover our plant dyes...</p>`,
            },
            {
              stepOrder: 3,
              delayHours: 168,
              subject: "The Architectural Room Sizing Guide & Custom Loom Atelier",
              contentHtml: `<p>Selecting the ideal rug proportion for your space...</p>`,
            },
          ],
        },
      },
      include: {
        steps: { orderBy: { stepOrder: "asc" } },
        _count: { select: { runs: true } },
      },
    });

    automations = [welcome];
  }

  const formatted: AutomationFlow[] = automations.map((a) => ({
    id: a.id,
    name: a.name,
    triggerType: a.triggerType,
    description: a.description || "",
    isActive: a.isActive,
    stepsCount: a.steps.length,
    activeRunsCount: 0,
    completedRunsCount: a._count.runs,
    steps: a.steps.map((s) => ({
      stepOrder: s.stepOrder,
      delayHours: s.delayHours,
      subject: s.subject,
    })),
  }));

  return <NewsletterAutomationsClient automations={formatted} />;
}

