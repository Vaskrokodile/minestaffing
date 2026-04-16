import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireRole } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const tenantId = req.nextUrl.searchParams.get('tenantId');
  const serverId = req.nextUrl.searchParams.get('serverId');
  const hours = parseInt(req.nextUrl.searchParams.get('hours') || '24');

  if (!tenantId) return NextResponse.json({ error: 'tenantId required' }, { status: 400 });

  try {
    await requireRole(tenantId, 'VIEWER');

    const since = new Date(Date.now() - hours * 3600000);
    const where: Record<string, unknown> = {
      tenantId,
      recordedAt: { gte: since },
    };
    if (serverId) where.serverId = serverId;

    const healthData = await prisma.serverHealth.findMany({
      where,
      orderBy: { recordedAt: 'asc' },
      take: 1000,
    });

    const servers = await prisma.server.findMany({
      where: { tenantId },
      include: {
        serverHealth: { orderBy: { recordedAt: 'desc' }, take: 1 },
      },
    });

    const currentHealth = servers.map((s) => ({
      id: s.id,
      name: s.name,
      serverType: s.serverType,
      isOnline: s.isOnline,
      tps: s.serverHealth[0]?.tps ?? 0,
      memoryUsed: s.serverHealth[0]?.memoryUsed ?? 0,
      memoryMax: s.serverHealth[0]?.memoryMax ?? 0,
      playerCount: s.serverHealth[0]?.playerCount ?? 0,
    }));

    return NextResponse.json({ healthData, servers: currentHealth });
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Unknown error';
    return NextResponse.json({ error: msg }, { status: 403 });
  }
}
