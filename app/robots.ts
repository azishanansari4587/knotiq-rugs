import { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  const privateDisallow = [
    "/admin/",
    "/api/",
    "/checkout/",
    "/profile/",
    "/orders/",
    "/account/",
    "/cart",
    "/cart/",
    "/wishlist",
    "/wishlist/",
    "/login",
    "/login/",
    "/register",
    "/register/",
    "/trade/portal",
    "/trade/portal/",
  ];

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: privateDisallow,
      },
      {
        userAgent: "Googlebot",
        allow: "/",
        disallow: privateDisallow,
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
