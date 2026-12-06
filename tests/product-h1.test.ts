import { test, describe } from "node:test";
import assert from "node:assert/strict";
import fs from "fs";
import path from "path";

describe("Product Page SEO & H1 Tag Assurance", () => {
  test("ProductView source does not call top-level useSearchParams", () => {
    const productViewSrc = fs.readFileSync(
      path.join(__dirname, "../components/frontend/ProductView.tsx"),
      "utf8"
    );
    assert.strictEqual(
      productViewSrc.includes("useSearchParams("),
      false,
      "ProductView must not call useSearchParams directly to prevent SSR bailout"
    );
  });

  test("ProductView conditionally renders { ssr: false } modals", () => {
    const productViewSrc = fs.readFileSync(
      path.join(__dirname, "../components/frontend/ProductView.tsx"),
      "utf8"
    );
    // CustomSizeModal must not be dynamically loaded if unused
    assert.strictEqual(
      productViewSrc.includes("CustomSizeModal"),
      false,
      "Unused CustomSizeModal should be removed"
    );

    // RugCustomizer must be guarded
    assert.match(
      productViewSrc,
      /\{isCustomizerOpen\s*&&\s*\(?\s*<RugCustomizer/,
      "RugCustomizer must be guarded by isCustomizerOpen to prevent SSR bailout"
    );

    // OrderSwatchModal must be guarded
    assert.match(
      productViewSrc,
      /\{isSwatchModalOpen\s*&&\s*\(?\s*<OrderSwatchModal/,
      "OrderSwatchModal must be guarded by isSwatchModalOpen to prevent SSR bailout"
    );
  });

  test("ProductView contains primary visible h1 tag with product name", () => {
    const productViewSrc = fs.readFileSync(
      path.join(__dirname, "../components/frontend/ProductView.tsx"),
      "utf8"
    );
    assert.match(
      productViewSrc,
      /<h1[^>]*>[\s\S]*?\{product\.name\}[\s\S]*?<\/h1>/,
      "ProductView must render {product.name} inside <h1>"
    );
  });

  test("Product Page Suspense fallback contains semantic h1 tag", () => {
    const pageSrc = fs.readFileSync(
      path.join(__dirname, "../app/[store]/[locale]/(shop)/product/[slug]/page.tsx"),
      "utf8"
    );
    assert.match(
      pageSrc,
      /<h1[^>]*>\{product\.name\}<\/h1>/,
      "Suspense fallback in product/[slug]/page.tsx must contain {product.name} inside <h1>"
    );
  });

  test("Product loading skeleton contains semantic h1 tag for early crawling", () => {
    const loadingSrc = fs.readFileSync(
      path.join(__dirname, "../app/[store]/[locale]/(shop)/product/[slug]/loading.tsx"),
      "utf8"
    );
    assert.match(
      loadingSrc,
      /<h1[^>]*>[\s\S]*?<\/h1>/,
      "Product loading.tsx must contain an <h1> tag for streaming crawlers like Bingbot"
    );
  });
});
