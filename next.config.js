/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  images: {
    unoptimized: true,
    remotePatterns: [{ protocol: 'https', hostname: 'avatars.githubusercontent.com', pathname: '/**' }],
  },
  // Server-only packages that should not be bundled.
  serverExternalPackages: ['mongodb', 'googleapis', 'google-auth-library', 'cheerio'],
  experimental: {
    // Only bundle the parts of these libraries a page actually uses.
    optimizePackageImports: ['lucide-react', 'recharts', 'framer-motion', 'date-fns', 'lodash'],
  },
  // (Removed: file-polling every 2s and disposing compiled pages after 50s —
  //  both made `npm run dev` much slower, especially on Windows.)
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Frame-Options', value: 'ALLOWALL' },
          { key: 'Content-Security-Policy', value: 'frame-ancestors *;' },
        ],
      },
    ]
  },
}

module.exports = nextConfig
