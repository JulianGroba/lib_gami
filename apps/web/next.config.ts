import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@gami/core", "@gami/ui"],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**.supabase.co",
      },
    ],
  },
};

export default nextConfig;
