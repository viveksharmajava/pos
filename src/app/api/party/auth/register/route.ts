import { NextResponse } from 'next/server';
import { partyBase, proxyJson } from '@/lib/backend';

export async function POST(request: Request) {
  const authHeader = request.headers.get('x-user');
  const body = await request.text();
  try {
    const res = await proxyJson(`${partyBase()}/party/auth/register`, {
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
    const message = error instanceof Error ? error.message : 'Register failed';
    return NextResponse.json({ error: message, upstream: partyBase() }, { status: 502 });
  }
}
