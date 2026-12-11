import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(__filename)

const nextConfig: NextConfig = {
  /*
   * Emit a self-contained server bundle, so the Docker image carries only the
   * dependencies actually used instead of the whole node_modules tree.
   *
   * Not on Vercel. Vercel runs its own output tracing after next build and
   * expects .next/next-server.js.nft.json, which standalone mode does not
   * produce; the build then fails with ENOENT on that file. Vercel sets VERCEL
   * in the build environment, so this switches itself off there.
   */
  output: process.env.VERCEL ? undefined : 'standalone',
  images: {
    localPatterns: [
      {
        pathname: '/api/media/file/**',
      },
    ],
    /*
     * Uploads are served from Cloudflare R2, not from this application, so
     * next/image has to be told the host is allowed or every CMS image renders
     * as a broken link.
     *
     * Both forms are listed: the r2.dev address a bucket gets when public
     * access is switched on, and whatever custom domain is configured in
     * R2_PUBLIC_URL. The second is read at build time, so changing the domain
     * needs a rebuild, not just a new environment variable.
     */
    remotePatterns: [
      { protocol: 'https', hostname: '**.r2.dev' },
      ...(process.env.R2_PUBLIC_URL?.startsWith('https://')
        ? [
            {
              protocol: 'https' as const,
              hostname: new URL(process.env.R2_PUBLIC_URL).hostname,
            },
          ]
        : []),
    ],
  },
  /*
   * Addresses that moved. The student housing plan was dropped from the
   * beleidsplan in November 2026 and its project became "Ruimten voor
   * bezinning en gebed"; links to the old address land on the new one.
   */
  async redirects() {
    return [
      {
        source: '/projecten/studentenhuisvesting-en-ruimten-voor-bezinning',
        destination: '/projecten/ruimten-voor-bezinning-en-gebed',
        permanent: true,
      },
    ]
  },
  webpack: (webpackConfig) => {
    webpackConfig.resolve.extensionAlias = {
      '.cjs': ['.cts', '.cjs'],
      '.js': ['.ts', '.tsx', '.js', '.jsx'],
      '.mjs': ['.mts', '.mjs'],
    }

    return webpackConfig
  },
  turbopack: {
    root: path.resolve(dirname),
  },
}

export default withPayload(nextConfig, { devBundleServerPackages: false })
