import type { NextConfig } from 'next';

// Same env keys as ecart — rewrites are a browser fallback; POS prefers /api BFF routes.
const catalogBase = process.env.CATALOG_PROXY_TARGET ?? process.env.CATALOG_API_BASE ?? 'http://localhost:8085';
const pricingBase = process.env.PRICING_PROXY_TARGET ?? process.env.PRICING_API_BASE ?? 'http://localhost:8081';
const partyBase = process.env.PARTY_PROXY_TARGET ?? process.env.PARTY_API_BASE ?? 'http://localhost:8082';
const ordersBase = process.env.ORDERS_PROXY_TARGET ?? process.env.ORDERS_API_BASE ?? 'http://localhost:8083';
const facilityBase = process.env.FACILITY_PROXY_TARGET ?? process.env.FACILITY_API_BASE ?? 'http://localhost:8084';

const nextConfig: NextConfig = {
  // Required for the slim production Docker image (copies .next/standalone).
  output: 'standalone',
  async rewrites() {
    return [
      { source: '/catalog/:path*', destination: `${catalogBase}/catalog/:path*` },
      { source: '/pricing/:path*', destination: `${pricingBase}/pricing/:path*` },
      { source: '/party/:path*', destination: `${partyBase}/party/:path*` },
      { source: '/orders/:path*', destination: `${ordersBase}/orders/:path*` },
      { source: '/facility/:path*', destination: `${facilityBase}/facility/:path*` },
    ];
  },
};

export default nextConfig;
