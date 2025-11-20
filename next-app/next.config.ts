import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'img.clerk.com'
      },
      {
        protocol: 'https',
        hostname: 'ucarecdn.com' 
      },
      {
        protocol: 'https',
        hostname: "imgs.search.brave.com",
      }
    ]
  }
};

export default nextConfig;
