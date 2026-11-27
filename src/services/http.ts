export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public body?: unknown,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

type HttpOptions = Omit<RequestInit, 'body'> & {
  authHeader?: string | null;
  body?: unknown;
  signal?: AbortSignal;
  baseUrl?: string;
};

function stripTrailingSlash(url: string): string {
  return url.replace(/\/$/, '');
}

/**
 * Same pattern as ecart `http.client.ts`:
 * - Browser: relative paths (Next rewrites / same-origin BFF)
 * - Server (Route Handlers): absolute microservice URLs
 */
function resolveServerServiceOrigin(path: string): string {
  if (path.startsWith('/catalog')) {
    return stripTrailingSlash(
      process.env.CATALOG_API_BASE ?? process.env.CATALOG_PROXY_TARGET ?? 'http://localhost:8085',
    );
  }
  if (path.startsWith('/pricing')) {
    return stripTrailingSlash(
      process.env.PRICING_API_BASE ?? process.env.PRICING_PROXY_TARGET ?? 'http://localhost:8081',
    );
  }
  if (path.startsWith('/party')) {
    return stripTrailingSlash(
      process.env.PARTY_API_BASE ?? process.env.PARTY_PROXY_TARGET ?? 'http://localhost:8082',
    );
  }
  if (path.startsWith('/orders')) {
    return stripTrailingSlash(
      process.env.ORDERS_API_BASE ?? process.env.ORDERS_PROXY_TARGET ?? 'http://localhost:8083',
    );
  }
  if (path.startsWith('/facility')) {
    return stripTrailingSlash(
      process.env.FACILITY_API_BASE ?? process.env.FACILITY_PROXY_TARGET ?? 'http://localhost:8084',
    );
  }
  return stripTrailingSlash(process.env.NEXT_PUBLIC_APP_URL?.trim() || 'http://localhost:3001');
}

function resolveRequestUrl(path: string, override?: string): string {
  if (path.startsWith('http://') || path.startsWith('https://')) {
    return path;
  }
  if (override) {
    return `${stripTrailingSlash(override)}${path}`;
  }
  // Browser: relative — proxied by next.config rewrites or handled by /api BFF routes
  if (typeof window !== 'undefined') {
    return path;
  }
  // Server: call microservices directly (rewrites do not apply to server fetch)
  if (path.startsWith('/api/')) {
    return path;
  }
  return `${resolveServerServiceOrigin(path)}${path}`;
}

export async function http<T>(path: string, options: HttpOptions = {}): Promise<T> {
  const { authHeader, body, headers: customHeaders, signal, baseUrl, ...rest } = options;
  const url = resolveRequestUrl(path, baseUrl);
  const headers: Record<string, string> = {
    Accept: 'application/json',
    ...(customHeaders as Record<string, string>),
  };
  if (authHeader) {
    headers['X-User'] = authHeader;
  }
  let payload: BodyInit | undefined;
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }

  const res = await fetch(url, { ...rest, headers, body: payload, signal, cache: 'no-store' });
  const text = await res.text();
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }
  if (!res.ok) {
    const message =
      typeof data === 'object' && data && 'message' in data && (data as { message: unknown }).message
        ? String((data as { message: unknown }).message)
        : typeof data === 'object' && data && 'error' in data && (data as { error: unknown }).error
          ? String((data as { error: unknown }).error)
          : `Request failed (${res.status})`;
    throw new ApiError(message, res.status, data);
  }
  return data as T;
}
