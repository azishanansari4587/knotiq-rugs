import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  images: {
    formats: ["image/avif", "image/webp"],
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
    ];
  },
};

export default nextConfig;
