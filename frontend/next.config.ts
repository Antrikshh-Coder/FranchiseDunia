import type { NextConfig } from 'next';

// On the live site the browser talks only to the web app, which passes API calls on. That keeps
// the login cookie on one address. Without API_ORIGIN, as in local work, nothing changes.
const apiOrigin = process.env.API_ORIGIN?.replace(/\/+$/, '');

const nextConfig: NextConfig = {
  async rewrites() {
    return apiOrigin
      ? [{ source: '/api/v1/:path*', destination: `${apiOrigin}/api/v1/:path*` }]
      : [];
  },
  reactStrictMode: true,
  transpilePackages: ['three'],
  images: {
    // Vercel's image resizer (/_next/image) answers 404 when the website and the API share one
    // project as Services, so pictures are served as they are. Keep files in public/ small.
    unoptimized: true,
  },
};

export default nextConfig;
