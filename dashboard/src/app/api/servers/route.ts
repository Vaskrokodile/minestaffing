import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireRole } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const tenantId = req.nextUrl.searchParams.get('tenantId');
  if (!tenantId) return NextResponse.json({ error: 'tenantId required' }, { status: 400 });

  try {
    const { role } = await requireRole(tenantId, 'VIEWER');

    const servers = await prisma.server.findMany({
      where: { tenantId },
      orderBy: { name: 'asc' },
      include: {
        serverHealth: {
          orderBy: { recordedAt: 'desc' },
          take: 1,
        },
        _count: { select: { sessions: { where: { logoutAt: null } } } },
      },
    });

    const result = servers.map((s) => ({
      id: s.id,
      name: s.name,
      serverType: s.serverType,
      isOnline: s.isOnline,
      lastHeartbeat: s.lastHeartbeat,
      playerCount: s.serverHealth[0]?.playerCount ?? 0,
      tps: s.serverHealth[0]?.tps ?? 0,
      memoryUsed: s.serverHealth[0]?.memoryUsed ?? 0,
      memoryMax: s.serverHealth[0]?.memoryMax ?? 0,
    }));

    return NextResponse.json({ servers: result, role });
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Unknown error';
    return NextResponse.json({ error: msg }, { status: 403 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { tenantId, name, serverType } = body;
    if (!tenantId || !name) return NextResponse.json({ error: 'tenantId and name required' }, { status: 400 });

    await requireRole(tenantId, 'ADMIN');

    const server = await prisma.server.create({
      data: {
        tenantId,
        name,
        identifier: `${tenantId}-${name}`,
        serverType: serverType || 'PAPER',
      },
    });

    return NextResponse.json({ server });
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Unknown error';
    return NextResponse.json({ error: msg }, { status: 403 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const body = await req.json();
    const { tenantId, serverId } = body;
    if (!tenantId || !serverId) return NextResponse.json({ error: 'tenantId and serverId required' }, { status: 400 });

    await requireRole(tenantId, 'ADMIN');

    await prisma.server.delete({ where: { id: serverId } });
    return NextResponse.json({ success: true });
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Unknown error';
    return NextResponse.json({ error: msg }, { status: 403 });
  }
}
