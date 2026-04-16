import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireRole } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const tenantId = req.nextUrl.searchParams.get('tenantId');
  if (!tenantId) return NextResponse.json({ error: 'tenantId required' }, { status: 400 });

  try {
    await requireRole(tenantId, 'ADMIN');

    const [
      servers,
      staff,
      players,
      punishments,
      antiCheatFlags,
      chatLogs,
      commandLogs,
      sessions,
      blockActivity,
      healthData,
      alerts,
      discordLinks,
    ] = await Promise.all([
      prisma.server.findMany({ where: { tenantId } }),
      prisma.staffMember.findMany({ where: { tenantId } }),
      prisma.player.findMany({ where: { tenantId } }),
      prisma.punishment.findMany({ where: { tenantId }, include: { player: true, staff: true, server: true } }),
      prisma.antiCheatFlag.findMany({ where: { tenantId }, include: { player: true, server: true } }),
      prisma.chatLog.findMany({ where: { tenantId }, include: { player: true, server: true } }),
      prisma.commandLog.findMany({ where: { tenantId }, include: { player: true, server: true } }),
      prisma.playerSession.findMany({ where: { tenantId }, include: { player: true, server: true } }),
      prisma.blockActivity.findMany({ where: { tenantId }, include: { player: true, server: true } }),
      prisma.serverHealth.findMany({ where: { tenantId }, include: { server: true } }),
      prisma.alert.findMany({ where: { tenantId } }),
      prisma.discordLink.findMany({ where: { tenantId }, include: { player: true } }),
    ]);

    const exportData = {
      exportedAt: new Date().toISOString(),
      servers,
      staff,
      players,
      punishments,
      antiCheatFlags,
      chatLogs,
      commandLogs,
      sessions,
      blockActivity,
      healthData,
      alerts,
      discordLinks,
    };

    return new NextResponse(JSON.stringify(exportData), {
      headers: {
        'Content-Type': 'application/json',
        'Content-Disposition': `attachment; filename="minetox-export-${tenantId}-${Date.now()}.json"`,
      },
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Unknown error';
    return NextResponse.json({ error: msg }, { status: 403 });
  }
}
