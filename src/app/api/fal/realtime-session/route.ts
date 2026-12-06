import { NextRequest, NextResponse } from 'next/server';
import { verifyTvRequest } from '@/lib/auth/display';
import { resolveRequestClientId, incrementMaharajaUsage, logMaharajaActivity } from '@/lib/maharaja/server';
import { bindClient } from '@/lib/maharaja/client-context';
import { recordAiCost } from '@/lib/maharaja/usage-ledger';
import { guardRoute } from '@/lib/http/guard';

export const dynamic = 'force-dynamic';

/** Counts one Live AI Mirror credit once the AI stream is actually playing on the paired TV. */
async function postHandler(req: NextRequest) {
  bindClient(await resolveRequestClientId(req));
  if (!await verifyTvRequest(req)) return NextResponse.json({ success: false, error: 'Sign in or pair this display first.' }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  // A live session that could not start: recorded in the store's activity (no credit), so the reason is traceable.
  if (typeof body?.failed === 'string') {
    await logMaharajaActivity('live-failed', 'Live Try-On could not start', {
      reason: body.failed.slice(0, 300),
      model: typeof body.app === 'string' ? body.app.slice(0, 60) : null,
      attempt: Number(body.attempt) || 1,
    }).catch(() => undefined);
    return NextResponse.json({ success: true });
  }
  // Live Try-On (Decart Lucy 2) runs through fal.ai.
  await Promise.all([incrementMaharajaUsage('liveSessions'), recordAiCost('live-session', undefined, 'fal')]);
  return NextResponse.json({ success: true });
}

export const POST = guardRoute(postHandler, 'fal/realtime-session POST');
