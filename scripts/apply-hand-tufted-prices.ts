/**
 * Apply the size/price (INR) list to every EXISTING hand-tufted, hand-knotted AND hand-woven product (each gets its own list).
 *   Dry run (default): npx tsx scripts/apply-hand-tufted-prices.ts
 *   Write changes:     npx tsx scripts/apply-hand-tufted-prices.ts --apply
 * Per product and per colour: a variant with the same size+shape gets the list price;
 * a missing size is created, for the shapes the product offers. Nothing is deleted, other sizes (sample, custom) are untouched.
 */
import { db } from "../lib/db";
import { PRICE_LISTS, priceKindOf } from "../lib/hand-tufted-price-list";
import { normalizeAvailableShapes, sizePair } from "../lib/rug-sizes";

const APPLY = process.argv.includes("--apply");
const NEW_STOCK = 2; // same default as the admin form's price-list fill

// Same shape and same dimensions within 0.2 ft (cm rows like "90 × 150 cm" are 30 vs 30.48 cm per ft).
// Square and Rectangle are one family: a square saved earlier as Rectangle is updated, not duplicated.
const fam = (sh: string) => (/^squa/i.test(sh) ? "rect" : sh.toLowerCase().slice(0, 4));
const findVariant = (variants: any[], color: string, size: string, shape: string) => {
  const want = sizePair(size)!;
  return variants.find((v) => {
    const have = sizePair(v.size);
    return v.color === color && have && Math.abs(have[0] - want[0]) < 0.2 && Math.abs(have[1] - want[1]) < 0.2
      && fam(v.shape || "rectangle") === fam(shape);
  });
};

const seg = (v: string) => v.trim().toUpperCase().replace(/\s+/g, "-").replace(/[^A-Z0-9-]/g, "").replace(/-+/g, "-").replace(/^-|-$/g, "");
const makeSku = (slug: string, color: string, size: string, shape: string) =>
  [seg(slug).slice(0, 6) || "PROD", seg(color) || "DEFAULT", seg(shape) || "STD", seg(size) || "SIZE"].join("-");

async function main() {
  console.log(APPLY ? "APPLY mode: writing to DB" : "DRY RUN: nothing is written (add --apply to write)");
  const products = await db.product.findMany({ include: { variants: true, category: true } });
  const kindOf = (p: any) => priceKindOf(p.construction) || priceKindOf(p.category?.name) || priceKindOf(p.category?.slug);
  const targets = products.filter((p: any) => kindOf(p));
  console.log(`${targets.length} hand-tufted / hand-knotted products of ${products.length}`);

  const usedSkus = new Set<string>(products.flatMap((p: any) => p.variants.map((v: any) => String(v.sku).toUpperCase())));
  let updated = 0, created = 0, same = 0;

  for (const p of targets as any[]) {
    const list = PRICE_LISTS[kindOf(p)!].list;
    console.log(`FOUND ${p.name} [${kindOf(p)}] (category: ${p.category?.name}, construction: ${p.construction || "-"}, ${p.variants.length} variants)`);
    const colors: { color: string; colorCode: string | null }[] = [];
    for (const v of p.variants) if (!colors.some((c) => c.color === v.color)) colors.push({ color: v.color, colorCode: v.colorCode });
    if (!colors.length) { console.log(`SKIP ${p.name}: no colour variants yet (add one colour in the admin first)`); continue; }

    const shapes: string[] = normalizeAvailableShapes(p.availableShapes); // only the shapes this product offers
    for (const { color, colorCode } of colors) {
      for (const r of list.filter((x) => shapes.includes(x.shape))) {
        const hit = findVariant(p.variants, color, r.size, r.shape);
        if (hit) {
          const daysChange = !!r.deliveryProcess && hit.deliveryProcess !== r.deliveryProcess;
          if (Number(hit.price) === r.price && !daysChange) { same++; continue; }
          console.log(`UPDATE ${p.name} | ${color} | ${hit.size}: ${hit.price} -> ${r.price}${daysChange ? ` | delivery ${hit.deliveryProcess || "-"} -> ${r.deliveryProcess}` : ""}`);
          if (APPLY) await db.productVariant.update({ where: { id: hit.id }, data: { price: r.price, ...(r.deliveryProcess ? { deliveryProcess: r.deliveryProcess } : {}) } });
          updated++;
        } else {
          let sku = makeSku(p.slug, color, r.size, r.shape);
          for (let n = 2; usedSkus.has(sku.toUpperCase()); n++) sku = `${makeSku(p.slug, color, r.size, r.shape)}-${n}`;
          usedSkus.add(sku.toUpperCase());
          console.log(`CREATE ${p.name} | ${color} | ${r.shape} ${r.size}: ${r.price}`);
          if (APPLY) await db.productVariant.create({ data: { productId: p.id, sku, size: r.size, shape: r.shape, color, colorCode, price: r.price, stock: NEW_STOCK, fulfillmentType: p.fulfillmentType, ...(r.deliveryProcess ? { deliveryProcess: r.deliveryProcess } : {}) } });
          created++;
        }
      }
    }
  }
  console.log(`${APPLY ? "Done" : "Would do"}: ${updated} price updates, ${created} new sizes, ${same} already correct`);
}

main().catch((e) => { console.error(e); process.exitCode = 1; }).finally(() => db.$disconnect());
