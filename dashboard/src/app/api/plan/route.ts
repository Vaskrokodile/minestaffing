import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireRole } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const tenantId = req.nextUrl.searchParams.get('tenantId');
  if (!tenantId) return NextResponse.json({ error: 'tenantId required' }, { status: 400 });

  try {
    const { role } = await requireRole(tenantId, 'VIEWER');

    const tenant = await prisma.tenant.findUnique({
      where: { id: tenantId },
      select: { plan: true, name: true, slug: true },
    });

    const [serverCount, playerCount, staffCount] = await Promise.all([
      prisma.server.count({ where: { tenantId } }),
      prisma.player.count({ where: { tenantId } }),
      prisma.staffMember.count({ where: { tenantId } }),
    ]);

    return NextResponse.json({
      plan: tenant?.plan || 'FREE',
      name: tenant?.name,
      slug: tenant?.slug,
      usage: { servers: serverCount, players: playerCount, staff: staffCount },
      limits: { servers: 5, discordGuilds: 2, dataRetentionDays: 90 },
      role,
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Unknown error';
    return NextResponse.json({ error: msg }, { status: 403 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { tenantId, plan } = body;
    if (!tenantId || !plan) return NextResponse.json({ error: 'Missing fields' }, { status: 400 });

    await requireRole(tenantId, 'ADMIN');

    const tenant = await prisma.tenant.update({
      where: { id: tenantId },
      data: { plan },
    });

    return NextResponse.json({ plan: tenant.plan });
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Unknown error';
    return NextResponse.json({ error: msg }, { status: 403 });
  }
}
