import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    inlineCss: true,
    optimizePackageImports: [
      "lucide-react",
      "@tabler/icons-react",
      "date-fns",
      "framer-motion",
    ],
  },
  /* config options here */
  images: {
    unoptimized: true,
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
      { source: "/policies/refund-policy", destination: "/returns", permanent: true },
      { source: "/policies/privacy-policy", destination: "/privacy", permanent: true },
      { source: "/policies/terms-of-service", destination: "/terms", permanent: true },
      { source: "/privacy-policy", destination: "/privacy", permanent: true },
      { source: "/cookie-policy", destination: "/cookies", permanent: true },
    ];
  },
  poweredByHeader: false,
  async headers() {
    return [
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
          {
            key: "Content-Security-Policy-Report-Only",
            value: [
              "default-src 'self'",
              "img-src 'self' data: blob: https://res.cloudinary.com https://images.unsplash.com https://images.pexels.com https://www.google-analytics.com",
              "media-src 'self' https://res.cloudinary.com",
              "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.googletagmanager.com https://www.google-analytics.com https://www.clarity.ms https://*.clarity.ms https://checkout.razorpay.com https://js.stripe.com",
              "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
              "font-src 'self' data: https://fonts.gstatic.com",
              "connect-src 'self' https://www.google-analytics.com https://*.clarity.ms https://api.razorpay.com https://api.stripe.com https://res.cloudinary.com",
              "frame-src 'self' https://checkout.razorpay.com https://js.stripe.com",
              "frame-ancestors 'self'",
              "base-uri 'self'",
              "form-action 'self'",
              "object-src 'none'",
            ].join("; "),
          },
        ],
      },
    ];
  },
};

export default nextConfig;
