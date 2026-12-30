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
    unoptimized: false,
  },
};

export default nextConfig;
