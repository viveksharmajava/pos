import { NextResponse } from 'next/server';
import { catalogBase, proxyJson } from '@/lib/backend';

/** BFF → Catalog POS search (same env mapping as ecart). */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get('q') ?? '';
  const limit = searchParams.get('limit') ?? '20';
  const authHeader = request.headers.get('x-user');

  const upstream = `${catalogBase()}/catalog/pos/search?${new URLSearchParams({ q, limit })}`;
  try {
    const res = await proxyJson(upstream, { method: 'GET', authHeader });
    const text = await res.text();
    return new NextResponse(text, {
      status: res.status,
      headers: { 'Content-Type': res.headers.get('Content-Type') || 'application/json' },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Catalog search failed';
    return NextResponse.json(
      { error: message, upstream: catalogBase() },
      { status: 502 },
    );
  }
}
