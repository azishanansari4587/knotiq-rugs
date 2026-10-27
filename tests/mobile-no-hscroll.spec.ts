import { test, expect } from "@playwright/test";

const VIEWPORTS = [
  { name: "320px (iPhone SE 1st gen)", width: 320, height: 568 },
  { name: "360px (Galaxy S8/S9/A-series)", width: 360, height: 740 },
  { name: "375px (iPhone SE 2/3, iPhone 12 mini)", width: 375, height: 667 },
  { name: "390px (iPhone 12/13/14 Pro)", width: 390, height: 844 },
  { name: "414px (iPhone XR/XS Max/Plus)", width: 414, height: 896 },
  { name: "768px (iPad / Tablet portrait)", width: 768, height: 1024 },
];

const ROUTES = [
  { name: "home", path: "/" },
  { name: "rugs", path: "/rugs" },
  { name: "category", path: "/category/flat-weave-rugs" },
  { name: "collections-list", path: "/collections" },
  { name: "collection-detail", path: "/collections/abstract-collection" },
  { name: "product-detail", path: "/product/arch-navy-border-geometric-rug" },
  { name: "cart", path: "/cart" },
  { name: "checkout", path: "/checkout" },
  { name: "login", path: "/login" },
  { name: "register", path: "/register" },
  { name: "wishlist", path: "/wishlist" },
  { name: "orders", path: "/orders" },
  { name: "profile", path: "/profile" },
  { name: "blog-list", path: "/blog" },
  { name: "blog-post", path: "/blog/art-of-hand-knotting-carpets" },
  { name: "about", path: "/about" },
  { name: "journey", path: "/journey" },
  { name: "faq", path: "/faq" },
  { name: "contact", path: "/contact" },
  { name: "care-guide", path: "/care-guide" },
  { name: "shipping", path: "/shipping" },
  { name: "returns", path: "/returns" },
  { name: "refund-policy", path: "/refund-policy" },
  { name: "privacy", path: "/privacy" },
  { name: "terms", path: "/terms" },
  { name: "cookies", path: "/cookies" },
  { name: "offers", path: "/offers" },
  { name: "trade", path: "/trade" },
  { name: "trade-login", path: "/trade/login" },
  { name: "trade-portal", path: "/trade/portal" },
  { name: "customize-inquiry", path: "/customize-inquiry" },
  { name: "404-page", path: "/non-existent-page-404-test" },
];

test.describe("Mobile & Tablet Horizontal Scroll Audit (Regression Guard)", () => {
  for (const vp of VIEWPORTS) {
    test.describe(`Viewport ${vp.width}px (${vp.name})`, () => {
      for (const route of ROUTES) {
        test(`Route ${route.name} (${route.path}) has zero horizontal overflow`, async ({ page }) => {
          await page.setViewportSize({ width: vp.width, height: vp.height });
          
          await page.goto(route.path, {
            waitUntil: "domcontentloaded",
            timeout: 45000,
          });

          // Allow any client-side dynamic widgets (swipers, banners) to mount
          await page.waitForTimeout(400);

          const overflowInfo = await page.evaluate(() => {
            const doc = document.documentElement;
            const body = document.body;
            const scrollWidth = Math.max(doc.scrollWidth, body.scrollWidth);
            const clientWidth = doc.clientWidth;
            const offenders: Array<{ tag: string; id: string; className: string; right: number; width: number; overflow: number }> = [];

            if (scrollWidth > clientWidth + 1) {
              const allElements = document.querySelectorAll("*");
              for (const el of allElements) {
                const rect = el.getBoundingClientRect();
                if (rect.right > window.innerWidth + 1.5) {
                  offenders.push({
                    tag: el.tagName.toLowerCase(),
                    id: el.id,
                    className: typeof el.className === "string" ? el.className.slice(0, 100) : "",
                    right: Math.round(rect.right),
                    width: Math.round(rect.width),
                    overflow: Math.round(rect.right - window.innerWidth),
                  });
                }
              }
            }

            return {
              scrollWidth,
              clientWidth,
              diff: scrollWidth - clientWidth,
              offenders: offenders.slice(0, 5),
            };
          });

          if (overflowInfo.diff > 1) {
            console.error(`Horizontal overflow detected on ${route.path} at ${vp.width}px:`, overflowInfo);
          }

          expect(
            overflowInfo.scrollWidth,
            `Expected scrollWidth (${overflowInfo.scrollWidth}) <= clientWidth (${overflowInfo.clientWidth}) on ${route.path} at ${vp.width}px width. Offenders: ${JSON.stringify(overflowInfo.offenders)}`
          ).toBeLessThanOrEqual(overflowInfo.clientWidth + 1);
        });
      }
    });
  }
});
