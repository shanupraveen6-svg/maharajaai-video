import { NextRequest, NextResponse } from 'next/server';
import { moduleLimit, resolveRequestClientId, getMaharajaWorkspace } from '@/lib/maharaja/server';
import { enforceRateLimit } from '@/lib/security/rate-limit';
import { verifyTvRequest } from '@/lib/auth/display';
import { bindClient } from '@/lib/maharaja/client-context';
import { SPEND_CAP_MESSAGE, spendAllowed } from '@/lib/maharaja/usage-ledger';
import { customerRateLimit } from '@/lib/maharaja/config';

// Live Try-On runs on Lucy 2.1 VTON (Decart's try-on model); Lucy 2.5 is the fallback the TV switches to
// by itself when it does not connect. Each maps to its fal app name for the token.
const LUCY_APPS: Record<string, string> = {
  'decart/lucy-2-5/realtime': 'lucy-2-5',
  'decart/lucy2-vton/realtime': 'lucy2-vton',
};

export async function POST(req: NextRequest) {
  bindClient(await resolveRequestClientId(req));
  if (!await verifyTvRequest(req)) return new NextResponse('Sign in or pair this display first.', { status: 401 });
  const workspace = await getMaharajaWorkspace();
  if (!workspace.campaignEnabled) {
    return new NextResponse('Store campaign is currently paused by the administrator.', { status: 403 });
  }
  if (workspace.devices && workspace.devices.tv === false) {
    return new NextResponse('The Interactive TV / Smart Mirror surface is currently disabled for this store.', { status: 403 });
  }
  const liveLimit = moduleLimit(workspace, 'live');
  const liveUsed = Number(workspace.usage?.liveSessions || 0);
  if (liveLimit <= 0 || liveUsed >= liveLimit) {
    return new NextResponse('Live AI Mirror is paused right now. Please ask our staff for help.', { status: 403 });
  }

  if (!await spendAllowed()) return new NextResponse(SPEND_CAP_MESSAGE, { status: 503 });

  const falKey = process.env.FAL_KEY?.trim();
  if (!falKey) return new NextResponse('Live AI Mirror is not configured.', { status: 503 });
  const body = await req.json().catch(() => ({}));
  const allowedApp = typeof body?.app === 'string' ? LUCY_APPS[body.app] : undefined;
  if (!allowedApp) return new NextResponse('Unsupported realtime app.', { status: 400 });
  const forwarded = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  // A paired TV only: room for a queue of customers plus the busy-wait retries (one start can use up to 4).
  const rate = await enforceRateLimit(req, 'fal-lucy-realtime-token', customerRateLimit(40), 10 * 60 * 1000, forwarded);
  if (!rate.allowed) {
    return new NextResponse('Too many Live AI Mirror sessions. Please wait.', {
      status: 429,
      headers: { 'Retry-After': String(rate.retryAfterSeconds) },
    });
  }
  try {
    const response = await fetch('https://rest.fal.ai/tokens/', {
      method: 'POST',
      headers: {
        Authorization: `Key ${falKey}`,
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ allowed_apps: [allowedApp], token_expiration: 120 }),
      cache: 'no-store',
      signal: AbortSignal.timeout(10_000),
    });
    const token = await response.text();
    if (!response.ok || !token) return new NextResponse('Could not start Live AI Mirror.', { status: 502 });
    // The credit is counted by /api/fal/realtime-session once the AI stream plays, so failed connections are free.
    return new NextResponse(token.replace(/^"|"$/g, ''), {
      status: 200,
      headers: { 'Cache-Control': 'no-store', 'Content-Type': 'text/plain; charset=utf-8' },
    });
  } catch {
    return new NextResponse('Could not reach Live AI Mirror.', { status: 502 });
  }
}
