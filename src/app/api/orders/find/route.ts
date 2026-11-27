import { NextResponse } from 'next/server';
import { ordersBase, proxyJson } from '@/lib/backend';

export async function POST(request: Request) {
  const authHeader = request.headers.get('x-user');
  const body = await request.text();
  try {
    const res = await proxyJson(`${ordersBase()}/orders/find`, {
      method: 'POST',
      authHeader,
      body,
    });
    const text = await res.text();
    return new NextResponse(text, {
      status: res.status,
      headers: { 'Content-Type': res.headers.get('Content-Type') || 'application/json' },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Find orders failed';
    return NextResponse.json({ error: message, upstream: ordersBase() }, { status: 502 });
  }
}
