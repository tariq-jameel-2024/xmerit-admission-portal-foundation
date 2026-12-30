import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allow LAN mobile devices on the local Wi-Fi network to load Next.js dev assets & HMR.
  allowedDevOrigins: ["192.168.1.60", "192.168.1.*"],
};

export default nextConfig;
