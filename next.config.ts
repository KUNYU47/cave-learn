import type { NextConfig } from 'next'

const basePath = process.env.NODE_ENV === 'production' ? '/cave-learn' : ''

const nextConfig: NextConfig = {
  // GitHub Pages only serves static files: `next build` writes the whole
  // site as plain files into ./out (see .github/workflows/deploy.yml).
  output: 'export',
  ...(basePath ? { basePath } : {}),
  images: {
    unoptimized: true,
  },
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
  },
}

export default nextConfig
