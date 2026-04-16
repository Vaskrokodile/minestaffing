import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireRole } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const tenantId = req.nextUrl.searchParams.get('tenantId');
  if (!tenantId) return NextResponse.json({ error: 'tenantId required' }, { status: 400 });

  try {
    await requireRole(tenantId, 'VIEWER');

    const [
      totalPlayers,
      onlinePlayers,
      onlineStaff,
      activePunishments,
      serversOnline,
      serversTotal,
      flagsLast24h,
    ] = await Promise.all([
      prisma.player.count({ where: { tenantId } }),
      prisma.player.count({ where: { tenantId, isOnline: true } }),
      prisma.staffMember.count({ where: { tenantId, isOnline: true } }),
      prisma.punishment.count({
        where: { tenantId, revokedAt: null, OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }] },
      }),
      prisma.server.count({ where: { tenantId, isOnline: true } }),
      prisma.server.count({ where: { tenantId } }),
      prisma.antiCheatFlag.count({
        where: { tenantId, createdAt: { gte: new Date(Date.now() - 86400000) } },
      }),
    ]);

    return NextResponse.json({
      totalPlayers,
      onlinePlayers,
      onlineStaff,
      activePunishments,
      serversOnline,
      serversTotal,
      flagsLast24h,
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Unknown error';
    return NextResponse.json({ error: msg }, { status: 403 });
  }
}
