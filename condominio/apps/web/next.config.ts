import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  transpilePackages: ['@condoos/ui', '@condoos/supabase', '@condoos/utils'],
  turbopack: {
    root: '../../',
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**.supabase.co',
        pathname: '/storage/v1/object/public/**',
      },
    ],
  },
  experimental: {
    serverActions: {
      bodySizeLimit: '5mb',
    },
  },
}

export default nextConfig
