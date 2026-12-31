import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allow LAN mobile devices on the local Wi-Fi network to load Next.js dev assets & HMR.
  allowedDevOrigins: ["192.168.1.60", "192.168.1.*"],
  experimental: {
    // Avoid Next.js 16.4.6 Turbopack persistent dev cache GC crashes (TaskId no longer exists).
    turbopackFileSystemCacheForDev: false,
  },
};

export default nextConfig;
