import { NextRequest, NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/admin/auth';
import { isHighwayCodeNotMigratedError } from '@/lib/highway-code/errors';
import { getHighwayCodeRepository } from '@/lib/highway-code/repository';
import type { HighwayRuleStatus } from '@/lib/highway-code/types';

export const dynamic = 'force-dynamic';

function failureStatus(error: unknown, fallback: number): number {
  if (isHighwayCodeNotMigratedError(error)) return 503;
  const message = error instanceof Error ? error.message : '';
  if (message.startsWith('Missing NEXT_PUBLIC_SUPABASE')) return 503;
  return fallback;
}

export async function GET() {
  const user = await requireAdminApi();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const repository = await getHighwayCodeRepository({ mode: 'admin' });
    return NextResponse.json(await repository.adminPayload());
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Could not load Highway Code references.';
    return NextResponse.json({ error: message }, { status: failureStatus(error, 500) });
  }
}

export async function PATCH(request: NextRequest) {
  const user = await requireAdminApi();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const body = await request.json();
    const status = body.status as HighwayRuleStatus | undefined;
    if (status !== undefined && status !== 'draft' && status !== 'published') {
      return NextResponse.json({ error: 'Unknown publish status.' }, { status: 400 });
    }
    const repository = await getHighwayCodeRepository({ mode: 'admin' });
    const rule = await repository.updateRule(
      {
        id: String(body.id || ''),
        translation_ar: body.translation_ar === undefined ? undefined : String(body.translation_ar),
        source_url: body.source_url === undefined ? undefined : String(body.source_url),
        status,
      },
      user.id
    );
    return NextResponse.json({ rule });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Could not save the Highway Code reference.';
    return NextResponse.json({ error: message }, { status: failureStatus(error, 400) });
  }
}
