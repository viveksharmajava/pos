import { NextResponse } from 'next/server';
import { facilityBase, proxyJson } from '@/lib/backend';

export async function POST(request: Request) {
  const authHeader = request.headers.get('x-user');
  const body = await request.text();
  try {
    const res = await proxyJson(`${facilityBase()}/facility/inventory/summaries`, {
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
    const message = error instanceof Error ? error.message : 'Inventory failed';
    return NextResponse.json({ error: message, upstream: facilityBase() }, { status: 502 });
  }
}
