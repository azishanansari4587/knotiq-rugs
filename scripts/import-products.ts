import fs from "fs";
import path from "path";
import { db } from "../lib/db";

interface QueueVariant {
  size: string;
  shape?: string;
  color: string;
  price: number;
  stock?: number;
  sku?: string;
  fulfillmentType?: string;
  deliveryProcess?: string;
}

interface QueueImage {
  url: string;
  altText?: string;
  isMain?: boolean;
  color?: string;
}

interface QueueSpec {
  name: string;
  value: string;
}

export interface QueueProduct {
  id?: string;
  name: string;
  slug: string;
  shortDesc: string;
  description: string;
  categorySlug?: string;
  categoryId?: string;
  collectionSlug?: string;
  collectionId?: string;
  basePrice: number;
  construction?: string;
  material?: string;
  pileHeight?: string;
  backing?: string;
  careInstructions?: string;
  shippingReturns?: string;
  metaTitle?: string;
  metaDesc?: string;
  tags?: string[];
  availableShapes?: string[];
  images: Array<string | QueueImage>;
  variants: QueueVariant[];
  specs?: QueueSpec[];
}

function normalizeSkuSegment(value: string | null | undefined, fallback = ""): string {
  const cleaned = (value || "")
    .trim()
    .toUpperCase()
    .replace(/\s+/g, "-")
    .replace(/[^A-Z0-9-]/g, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  return cleaned || fallback;
}

function makeSku(slug: string, color: string, size: string, shape?: string | null): string {
  return [
    normalizeSkuSegment(slug, "PROD").slice(0, 6),
    normalizeSkuSegment(color, "DEFAULT"),
    normalizeSkuSegment(shape || "STD", "STD"),
    normalizeSkuSegment(size, "SIZE"),
  ]
    .filter(Boolean)
    .join("-");
}

function parseArgs(argv: string[]) {
  const dryRun = argv.includes("--dry-run");
  const limitIdx = argv.indexOf("--limit");
  const limit =
    limitIdx !== -1 && argv[limitIdx + 1] ? Math.max(1, parseInt(argv[limitIdx + 1], 10) || 0) : Infinity;
  return { dryRun, limit };
}

function readProgress(): { done: string[]; failed: string[] } {
  if (!fs.existsSync("PRODUCT_PROGRESS.md")) return { done: [], failed: [] };
  const text = fs.readFileSync("PRODUCT_PROGRESS.md", "utf8");
  const doneMatch = text.match(/^- Done:\s*\[([^\]]*)\]/m);
  const failedMatch = text.match(/^- Failed:\s*\[([^\]]*)\]/m);
  const parseList = (m: RegExpMatchArray | null) =>
    m && m[1].trim()
      ? m[1]
          .split(",")
          .map((s) => s.trim().replace(/^["']|["']$/g, ""))
          .filter(Boolean)
      : [];
  return { done: parseList(doneMatch), failed: parseList(failedMatch) };
}

function writeProgress(done: string[], inProgress: string, failed: string[]) {
  const existing = fs.existsSync("PRODUCT_PROGRESS.md")
    ? fs.readFileSync("PRODUCT_PROGRESS.md", "utf8")
    : "";
  const notesIdx = existing.indexOf("- Notes:");
  const notesBlock =
    notesIdx !== -1
      ? existing.slice(notesIdx)
      : "- Notes:\n  - DB models: Product, ProductVariant, ProductImage, ProductSpec\n";

  const content = [
    "# Product Import Progress",
    "",
    "- Queue source: products-queue.json",
    `- Done: [${done.join(", ")}]`,
    `- In progress: ${inProgress}`,
    `- Failed: [${failed.join(", ")}]`,
    notesBlock.trimEnd(),
    "",
  ].join("\n");
  fs.writeFileSync("PRODUCT_PROGRESS.md", content, "utf8");
}

function validateProduct(p: QueueProduct): string | null {
  if (!p.name?.trim()) return "Missing name";
  if (!p.slug?.trim()) return "Missing slug";
  if (!p.description?.trim()) return "Missing description";
  if (!p.categoryId && !p.categorySlug) return "Missing categoryId or categorySlug";
  if (typeof p.basePrice !== "number" || p.basePrice <= 0) return "Invalid basePrice";
  if (!Array.isArray(p.images) || p.images.length === 0) return "Missing images";
  if (!Array.isArray(p.variants) || p.variants.length === 0) return "Missing variants";

  for (const img of p.images) {
    const url = typeof img === "string" ? img : img?.url;
    if (!url) return "Empty image url";
    if (url.startsWith("/")) {
      const localPath = path.join(process.cwd(), "public", url.slice(1));
      if (!fs.existsSync(localPath)) return `Local image not found: ${url}`;
    } else if (!/^https?:\/\//i.test(url)) {
      return `Invalid image url: ${url}`;
    }
  }

  const seenSkus = new Set<string>();
  for (const v of p.variants) {
    if (!v.size?.trim() || !v.color?.trim()) return "Variant missing size or color";
    const sku = v.sku?.trim() || makeSku(p.slug, v.color, v.size, v.shape);
    if (seenSkus.has(sku.toUpperCase())) return `Duplicate SKU inside product: ${sku}`;
    seenSkus.add(sku.toUpperCase());
  }
  return null;
}

async function main() {
  const { dryRun, limit } = parseArgs(process.argv.slice(2));
  const queuePath = path.resolve("products-queue.json");
  if (!fs.existsSync(queuePath)) {
    throw new Error("products-queue.json not found");
  }

  const queue: QueueProduct[] = JSON.parse(fs.readFileSync(queuePath, "utf8"));
  const progress = readProgress();
  const doneSet = new Set(progress.done);
  const failedList = [...progress.failed];

  const pending = queue.filter((p) => !doneSet.has(p.id || p.slug)).slice(0, limit);
  console.log(`Queue: ${queue.length} total, ${pending.length} to process (dryRun=${dryRun}, limit=${limit})`);

  for (const item of pending) {
    const key = item.id || item.slug;
    const validationError = validateProduct(item);
    if (validationError) {
      failedList.push(`${key}: ${validationError}`);
      if (!dryRun) writeProgress(Array.from(doneSet), "none", failedList);
      console.error(`FAIL ${key}: ${validationError}`);
      continue;
    }

    if (dryRun) {
      console.log(`DRY-RUN OK: ${item.slug} (${item.variants.length} variants, ${item.images.length} images)`);
      continue;
    }

    writeProgress(Array.from(doneSet), `${key} (upserting)`, failedList);
    try {
      let categoryId = item.categoryId;
      if (!categoryId && item.categorySlug) {
        const cat = await db.category.findUnique({ where: { slug: item.categorySlug }, select: { id: true } });
        if (!cat) throw new Error(`Category not found: ${item.categorySlug}`);
        categoryId = cat.id;
      }

      let collectionId = item.collectionId ?? null;
      if (!collectionId && item.collectionSlug) {
        const col = await db.collection.findUnique({ where: { slug: item.collectionSlug }, select: { id: true } });
        if (!col) throw new Error(`Collection not found: ${item.collectionSlug}`);
        collectionId = col.id;
      }

      const existing = await db.product.findUnique({
        where: { slug: item.slug },
        include: { variants: { select: { sku: true, color: true, size: true, shape: true } } },
      });

      const oldSkuMap = new Map<string, string>();
      for (const ev of existing?.variants || []) {
        oldSkuMap.set(`${ev.color.toLowerCase()}||${ev.size.toLowerCase()}||${(ev.shape || "").toLowerCase()}`, ev.sku);
      }

      const flatVariants = item.variants.map((v) => {
        const oldSku = oldSkuMap.get(`${v.color.toLowerCase()}||${v.size.toLowerCase()}||${(v.shape || "").toLowerCase()}`);
        return {
          size: v.size,
          shape: v.shape || null,
          color: v.color,
          price: v.price,
          stock: v.stock ?? 0,
          fulfillmentType: v.fulfillmentType || "Ready to ship",
          deliveryProcess: v.deliveryProcess || null,
          sku: v.sku?.trim() || oldSku || makeSku(item.slug, v.color, v.size, v.shape),
        };
      });

      const flatImages = item.images.map((img, idx) =>
        typeof img === "string"
          ? { url: img, color: item.variants[0]?.color || "Default", isMain: idx === 0, altText: item.name }
          : { url: img.url, color: img.color || item.variants[0]?.color || "Default", isMain: img.isMain ?? idx === 0, altText: img.altText || item.name }
      );

      const optionsJson = {
        colors: Array.from(new Set(flatVariants.map((v) => v.color))),
        sizes: Array.from(new Set(flatVariants.map((v) => v.size))),
      };

      await db.product.upsert({
        where: { slug: item.slug },
        create: {
          name: item.name,
          slug: item.slug,
          shortDesc: item.shortDesc,
          description: item.description,
          basePrice: item.basePrice,
          categoryId: categoryId!,
          collectionId,
          construction: item.construction || "Hand-Tufted",
          material: item.material || null,
          pileHeight: item.pileHeight || null,
          backing: item.backing || null,
          careInstructions: item.careInstructions || null,
          shippingReturns: item.shippingReturns || null,
          metaTitle: item.metaTitle || null,
          metaDesc: item.metaDesc || null,
          tags: item.tags || [],
          availableShapes: item.availableShapes || ["Rectangle"],
          options: optionsJson,
          images: { createMany: { data: flatImages } },
          variants: { createMany: { data: flatVariants } },
          specs: { createMany: { data: item.specs || [] } },
        },
        update: {
          name: item.name,
          shortDesc: item.shortDesc,
          description: item.description,
          basePrice: item.basePrice,
          categoryId: categoryId!,
          collectionId,
          construction: item.construction || "Hand-Tufted",
          material: item.material || null,
          pileHeight: item.pileHeight || null,
          backing: item.backing || null,
          careInstructions: item.careInstructions || null,
          shippingReturns: item.shippingReturns || null,
          metaTitle: item.metaTitle || null,
          metaDesc: item.metaDesc || null,
          tags: item.tags || [],
          availableShapes: item.availableShapes || ["Rectangle"],
          options: optionsJson,
          images: { deleteMany: {}, createMany: { data: flatImages } },
          variants: { deleteMany: {}, createMany: { data: flatVariants } },
          specs: { deleteMany: {}, createMany: { data: item.specs || [] } },
        },
      });

      doneSet.add(key);
      writeProgress(Array.from(doneSet), "none", failedList);
      console.log(`UPSERTED: ${item.slug}`);
    } catch (err: any) {
      const msg = err?.message?.split("\n")[0] || "Unknown error";
      failedList.push(`${key}: ${msg}`);
      writeProgress(Array.from(doneSet), "none", failedList);
      console.error(`FAIL ${key}: ${msg}`);
    }
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
