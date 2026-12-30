import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: process.env.BUILD_STANDALONE === "true" ? "standalone" : undefined,
  transpilePackages: ["@repo/api", "@repo/api-client", "@repo/db", "@repo/shared"],
  serverExternalPackages: ["@libsql/client", "libsql"],
  experimental: {
    webpackMemoryOptimizations: true,
    optimizePackageImports: [
      "radix-ui",
      "lucide-react",
      "@tabler/icons-react",
      "@phosphor-icons/react",
      "@radix-ui/react-icons",
      "recharts",
      "motion",
      "date-fns",
      "three",
    ],
  },
  onDemandEntries: {
    maxInactiveAge: 30 * 1000,
    pagesBufferLength: 3,
  },
  // Typecheck and lint are enforced by tsgo + oxlint + steiger in `pnpm check` and CI.
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  webpack: (config, { isServer }) => {
    if (isServer) {
      config.externals = [
        ...(Array.isArray(config.externals) ? config.externals : []),
        "@libsql/client",
        "libsql",
      ];
    }
    return config;
  },
};

export default nextConfig;
