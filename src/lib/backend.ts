/** Shared backend base URLs — mirrors ecart env naming. */
export function catalogBase(): string {
  return (
    process.env.CATALOG_API_BASE ??
    process.env.CATALOG_PROXY_TARGET ??
    'http://localhost:8085'
  ).replace(/\/$/, '');
}

export function partyBase(): string {
  return (
    process.env.PARTY_API_BASE ??
    process.env.PARTY_PROXY_TARGET ??
    'http://localhost:8082'
  ).replace(/\/$/, '');
}

export function ordersBase(): string {
  return (
    process.env.ORDERS_API_BASE ??
    process.env.ORDERS_PROXY_TARGET ??
    'http://localhost:8083'
  ).replace(/\/$/, '');
}

export function facilityBase(): string {
  return (
    process.env.FACILITY_API_BASE ??
    process.env.FACILITY_PROXY_TARGET ??
    'http://localhost:8084'
  ).replace(/\/$/, '');
}

export function pricingBase(): string {
  return (
    process.env.PRICING_API_BASE ??
    process.env.PRICING_PROXY_TARGET ??
    'http://localhost:8081'
  ).replace(/\/$/, '');
}

export async function proxyJson(
  url: string,
  init: RequestInit & { authHeader?: string | null } = {},
): Promise<Response> {
  const { authHeader, headers: custom, ...rest } = init;
  const headers = new Headers(custom);
  headers.set('Accept', 'application/json');
  if (authHeader) {
    headers.set('X-User', authHeader);
  }
  if (rest.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  return fetch(url, { ...rest, headers, cache: 'no-store' });
}
