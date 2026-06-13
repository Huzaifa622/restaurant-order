import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
  // Baileys is ESM-only; sharp is a native binary — keep both server-side
  serverExternalPackages: ["pino", "pino-pretty", "@whiskeysockets/baileys", "sharp"],
};

export default nextConfig;
