import { verifyRugSizes, RUG_SIZES } from "../lib/rug-sizes";

const result = verifyRugSizes();
console.log("Rug sizes verification result:", result);
if (!result.valid) {
  console.error("Verification failed with errors:", result.errors);
  process.exit(1);
} else {
  console.log("Self-check passed successfully! All", RUG_SIZES.reduce((acc, g) => acc + g.variants.length, 0), "variants verified.");
  process.exit(0);
}
