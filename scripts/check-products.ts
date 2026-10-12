import { db } from "../lib/db";

async function main() {
  const count = await db.product.count();
  console.log("Total products:", count);
  const sample = await db.product.findFirst({
    include: { variants: true, specs: true }
  });
  console.log("Sample product:", sample?.name, "variants count:", sample?.variants.length);
  if (sample?.variants.length) {
    console.log("Sample variant:", sample.variants[0]);
  }
  if (sample?.specs.length) {
    console.log("Sample specs:", sample.specs);
  }
}

main().catch(console.error).finally(() => process.exit(0));
