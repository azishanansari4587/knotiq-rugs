const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

function truncateAtWordBoundary(text, maxLength) {
  if (!text) return "";
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (cleaned.length <= maxLength) return cleaned;
  const slice = cleaned.slice(0, maxLength);
  const lastSpace = slice.lastIndexOf(" ");
  if (lastSpace > 0) {
    return slice.slice(0, lastSpace).replace(/[.,;:!?]+$/, "").trim();
  }
  return slice.trim();
}

function resolveSpecs(product) {
  const specs = Array.isArray(product.specs) ? product.specs : [];
  const findSpec = (re) => specs.find((s) => re.test(s.name || ""))?.value;

  const material = product.material || findSpec(/material/i) || "100% New Zealand Wool";
  const construction =
    product.construction ||
    findSpec(/construction|technique|weave/i) ||
    product.category?.name?.replace(/ Rugs?$/i, "") ||
    "Hand-Knotted";
  const pileHeight = product.pileHeight || findSpec(/pile\s*height|thickness/i) || "Standard";
  const backing = product.backing || findSpec(/backing/i) || null;

  return {
    material: material.trim(),
    construction: construction.trim(),
    pileHeight: pileHeight.trim(),
    backing: backing ? backing.trim() : null,
  };
}

function generateMetaTitle(product) {
  if (product.metaTitle && product.metaTitle.trim().length > 0) {
    return truncateAtWordBoundary(product.metaTitle.trim(), 60);
  }
  const title = (product.name || "Luxury Carpet").trim();
  const { construction, material } = resolveSpecs(product);
  const shortMaterial = material
    .replace(/100%\s*/i, "")
    .replace(/New Zealand\s*/i, "")
    .replace(/Pure\s*/i, "")
    .trim() || "Wool";

  const brand = "Knotiq Rugs";
  const fullCandidate = `${title} | ${construction} ${shortMaterial} Rug | ${brand}`;
  if (fullCandidate.length <= 60) return fullCandidate;

  const shortCandidate = `${title} | ${construction} Rug | ${brand}`;
  if (shortCandidate.length <= 60) return shortCandidate;

  const maxTitleLen = 60 - ` | ${brand}`.length;
  return `${truncateAtWordBoundary(title, maxTitleLen)} | ${brand}`;
}

function generateMetaDescription(product) {
  if (product.metaDesc && product.metaDesc.trim().length > 0) {
    return truncateAtWordBoundary(product.metaDesc.trim(), 155);
  }
  const { construction, material } = resolveSpecs(product);
  const firstSentence = (product.shortDesc || product.description || "Authentic luxury handcrafted carpet")
    .split("\n")[0]
    .split(".")[0]
    .trim();

  const combined = `${firstSentence}. ${construction} ${material}, made in Bhadohi, India. Custom sizes, worldwide delivery.`;
  if (combined.length <= 155) return combined;

  const compact = `${firstSentence}. ${construction} ${material}, handmade in India. Custom sizes & free shipping.`;
  if (compact.length <= 155) return compact;

  return truncateAtWordBoundary(combined, 155);
}

async function runBackfill() {
  const products = await prisma.product.findMany({
    include: {
      specs: true,
      category: true,
      collection: true,
    },
  });

  console.log(`Found ${products.length} products to audit & backfill...`);
  let updatedCount = 0;

  for (const p of products) {
    const specs = resolveSpecs(p);
    const metaTitle = p.metaTitle || generateMetaTitle(p);
    const metaDesc = p.metaDesc || generateMetaDescription(p);

    // Extract tags from specs + category
    const tagSet = new Set();
    if (p.category?.name) tagSet.add(p.category.name.toLowerCase());
    if (p.collection?.name) tagSet.add(p.collection.name.toLowerCase());
    specs.construction.split(/[\s,/-]+/).forEach((w) => w && tagSet.add(w.toLowerCase()));
    specs.material.split(/[\s,/-]+/).forEach((w) => w && tagSet.add(w.toLowerCase()));
    tagSet.add("luxury rugs");
    tagSet.add("handcrafted");

    const defaultFaq = [
      {
        question: "Can I customize the size and colors of this rug?",
        answer: "Yes, Knotiq Rugs provides bespoke custom sizing and custom weave color matching tailored to your interior architecture.",
      },
      {
        question: "Is worldwide insured shipping included?",
        answer: "Yes, every rug includes 100% free door-to-door express delivery with transit insurance via DHL / FedEx.",
      },
    ];

    const defaultShipping = {
      handlingDays: 2,
      shippingDays: 6,
      shipsTo: ["IN", "AE", "US", "GB", "CA", "AU"],
      freeShipping: true,
      returnWindowDays: 7,
      returnFees: "FreeReturn",
      returnPolicyText: "7-day doorstep trial on all standard catalog sizes.",
    };

    await prisma.product.update({
      where: { id: p.id },
      data: {
        metaTitle,
        metaDesc,
        material: specs.material,
        construction: specs.construction,
        pileHeight: specs.pileHeight,
        backing: specs.backing,
        tags: Array.from(tagSet),
        faq: p.faq || defaultFaq,
        shippingReturnsDetails: p.shippingReturnsDetails || defaultShipping,
        slugHistory: p.slugHistory || [],
      },
    });

    updatedCount++;
  }

  console.log(`Successfully backfilled SEO fields for ${updatedCount} products.`);
}

runBackfill()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
