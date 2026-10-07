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
      {
        source: "/new-arrival",
        destination: "/rugs",
        permanent: false,
      },
      {
        source: "/new-arrivals",
        destination: "/rugs",
        permanent: false,
      },
      {
        source: "/sale",
        destination: "/rugs",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
