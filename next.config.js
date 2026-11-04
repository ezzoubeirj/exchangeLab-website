// next.config.js
const createNextIntlPlugin = require('next-intl/plugin');

// 👉 Point this to your actual request.js location
const withNextIntl = createNextIntlPlugin('./src/i18n/request.js'); 
// If your file is at the project root, use: './request.js'

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  swcMinify: true,

  // sitemap.js reads the filesystem (route folders + content/posts) to build
  // the URL list. Make sure those files are bundled so sitemap generation /
  // revalidation works in the serverless runtime, not just at build time.
  outputFileTracingIncludes: {
    '/sitemap.xml': ['./src/app/[locale]/**/*', './content/posts/**/*'],
  },

  // Keep your original ESLint setting
  eslint: {
    ignoreDuringBuilds: true,
  },

  async redirects() {
    return [
      {
        source: '/kids',
        destination: '/',
        permanent: true,
      },
    ];
  },

  // 👇 Good default caching:
  async headers() {
    return [
      // Versioned JS/CSS from Next are safe to cache long-term
      {
        source: '/:all*(js|css)',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
        ],
      },
      // Keep JSON (e.g., translations) always fresh
      {
        source: '/:all*(json)',
        headers: [
          { key: 'Cache-Control', value: 'no-store, must-revalidate' },
        ],
      },
      // Public pages must remain eligible for search and AI crawlers. Private
      // pages opt out explicitly through their route metadata.
      {
        source: '/:path*',
        headers: [
          { key: 'X-Robots-Tag', value: 'index, follow' },
        ],
      },
      // Keep intentionally private registration routes out of search.
      {
        source: '/:locale/registration',
        headers: [
          { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
        ],
      },
      {
        source: '/:locale/cours-particuliers/inscription',
        headers: [
          { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
        ],
      },
    ];
  },
};

module.exports = withNextIntl(nextConfig);
