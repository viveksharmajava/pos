import { NextResponse } from 'next/server';
import { partyBase, proxyJson } from '@/lib/backend';

export async function POST(request: Request) {
  const upstreamBase = partyBase();
  const upstream = `${upstreamBase}/party/auth/login`;
  try {
    const body = await request.json();
    const username = typeof body?.username === 'string' ? body.username.trim() : '';
    const password = typeof body?.password === 'string' ? body.password : '';
    if (!username || !password) {
      return NextResponse.json({ error: 'Username and password are required' }, { status: 400 });
    }

    const res = await proxyJson(upstream, {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });

    const text = await res.text();
    let data: unknown = null;
    if (text) {
      try {
        data = JSON.parse(text);
      } catch {
        data = { error: text };
      }
    }

    if (!res.ok) {
      const message =
        typeof data === 'object' && data && 'message' in data
          ? String((data as { message: unknown }).message)
          : typeof data === 'object' && data && 'error' in data
            ? String((data as { error: unknown }).error)
            : `Login failed (${res.status})`;
      return NextResponse.json({ error: message, upstream: upstreamBase }, { status: res.status });
    }

    return NextResponse.json(data);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Login failed';
    // 502 = BFF could not reach party (misconfigured PARTY_API_BASE / network), not bad credentials
    return NextResponse.json({ error: message, upstream: upstreamBase }, { status: 502 });
  }
}
