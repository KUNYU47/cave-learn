import type { NextConfig } from 'next'

const basePath = process.env.NODE_ENV === 'production' ? '/cave-learn' : ''

// GitHub Pages only serves static files. The Pages workflow sets
// PAGES_EXPORT=1 to build a static copy of the site into ./out.
// "Test Your Repository" needs a server, so that build swaps it for a
// notice (see .github/workflows/deploy.yml and static-pages/).
const isPagesExport = process.env.PAGES_EXPORT === '1'

const nextConfig: NextConfig = {
  ...(isPagesExport ? { output: 'export' as const } : {}),
  ...(basePath ? { basePath } : {}),
  images: {
    unoptimized: true,
  },
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
  },
}

export default nextConfig
