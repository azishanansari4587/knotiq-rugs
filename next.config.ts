import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    cpus: 1,
    optimizePackageImports: [
      "lucide-react",
      "date-fns",
      "framer-motion",
    ],
  },
  /* config options here */
  images: {
    loader: "custom",
    loaderFile: "./lib/image-loader.ts",
    formats: ["image/avif", "image/webp"],
    deviceSizes: [360, 414, 540, 640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    minimumCacheTTL: 31536000,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: "**",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "images.pexels.com",
      },
    ],
  },
  async redirects() {
    return [
      // 301 Permanent: Consolidate /category/rugs and variants to canonical /rugs
      {
        source: "/category/rugs",
        destination: "/rugs",
        permanent: true,
      },
      {
        source: "/category/all-rugs",
        destination: "/rugs",
        permanent: true,
      },
      {
        source: "/categories/rugs",
        destination: "/rugs",
        permanent: true,
      },
      {
        source: "/categories",
        destination: "/rugs",
        permanent: true,
      },
      {
        source: "/all-rugs",
        destination: "/rugs",
        permanent: true,
      },
      {
        source: "/carpet",
        destination: "/rugs",
        permanent: true,
      },
      {
        source: "/carpets",
        destination: "/rugs",
        permanent: true,
      },
      // 301 Permanent: Consolidate singular /collection to canonical /collections
      {
        source: "/collection",
        destination: "/collections",
        permanent: true,
      },
      {
        source: "/collection/:slug*",
        destination: "/collections/:slug*",
        permanent: true,
      },
      // 301 Permanent: Legacy campaign paths
      {
        source: "/new-arrival",
        destination: "/rugs",
        permanent: true,
      },
      {
        source: "/new-arrivals",
        destination: "/rugs",
        permanent: true,
      },
      {
        source: "/sale",
        destination: "/rugs",
        permanent: true,
      },
      // 301 Permanent: Legacy product slug redirects
      {
        source: "/product/hearth-sage-traditional-rug",
        destination: "/product/sylvan-sage-medallion-rug",
        permanent: true,
      },
      // 301 Permanent: Legacy / Shopify-style collection aliases
      { source: "/collections/all-rugs", destination: "/rugs", permanent: true },
      { source: "/collections/hand-knotted-rugs", destination: "/category/hand-knotted-rugs", permanent: true },
      { source: "/collections/hand-tufted-rugs", destination: "/category/hand-tufted-rugs", permanent: true },
      { source: "/collections/handloom-rugs", destination: "/category/hand-loom-rugs", permanent: true },
      { source: "/collections/flat-weave-rugs", destination: "/category/flat-weave-rugs", permanent: true },
      // 301 Permanent: Legacy / Shopify-style page aliases
      { source: "/pages/custom-rugs", destination: "/customize-inquiry", permanent: true },
      { source: "/pages/about-us", destination: "/about", permanent: true },
      { source: "/pages/journey-of-knotiq-rugs", destination: "/journey", permanent: true },
      { source: "/pages/company-profile", destination: "/company-profile", permanent: true },
      { source: "/pages/our-factory", destination: "/artisans", permanent: true },
      { source: "/pages/contact-us", destination: "/contact", permanent: true },
      // 301 Permanent: Legacy / Shopify-style policy aliases
      { source: "/policies/shipping-policy", destination: "/shipping", permanent: true },
      { source: "/policies/refund-policy", destination: "/refund-policy", permanent: true },
      { source: "/returns", destination: "/refund-policy", permanent: true },
      { source: "/policies/privacy-policy", destination: "/privacy", permanent: true },
      { source: "/policies/terms-of-service", destination: "/terms", permanent: true },
      { source: "/privacy-policy", destination: "/privacy", permanent: true },
      { source: "/cookie-policy", destination: "/cookies", permanent: true },
      // CRM Route Unification Redirects
      { source: "/admin/contact", destination: "/admin/leads?type=inquiry", permanent: true },
      { source: "/admin/contact/:id", destination: "/admin/leads/:id?type=inquiry", permanent: true },
      { source: "/admin/custom-inquiries", destination: "/admin/leads?type=custom_order", permanent: true },
      { source: "/admin/custom-inquiries/:id", destination: "/admin/leads/:id?type=custom_order", permanent: true },
      { source: "/admin/wholesale-inquiries", destination: "/admin/leads?type=wholesale", permanent: true },
      { source: "/admin/wholesale-inquiries/:id", destination: "/admin/leads/:id?type=wholesale", permanent: true },
      { source: "/admin/catalogues/requests", destination: "/admin/leads?type=catalogue_request", permanent: true },
      { source: "/admin/trade/applications", destination: "/admin/leads?type=trade_application", permanent: true },
      { source: "/admin/trade/applications/:id", destination: "/admin/leads/:id?type=trade_application", permanent: true },
    ];
  },
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/fonts/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/images/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/:file(favicon.ico|icon.png|apple-icon.png|logo.png|og-image.jpg)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/:path*",
        headers: [
          {
            key: "X-DNS-Prefetch-Control",
            value: "on",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
          {
            key: "X-Frame-Options",
            value: "SAMEORIGIN",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          {
            key: "Cross-Origin-Opener-Policy",
            value: "same-origin-allow-popups",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
