// next.config.ts
// Plain JS-compatible config (TypeScript accepts valid JavaScript)

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Allow images from any hostname for the sample image
  images: {
    remotePatterns: [],
  },
}

export default nextConfig
