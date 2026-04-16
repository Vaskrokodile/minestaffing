import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireRole, canWrite } from '@/lib/auth';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const tenantId = req.nextUrl.searchParams.get('tenantId');

  if (!tenantId) return NextResponse.json({ error: 'tenantId required' }, { status: 400 });

  try {
    const { role } = await requireRole(tenantId, 'VIEWER');

    const player = await prisma.player.findFirst({
      where: { id, tenantId },
      include: {
        punishments: {
          orderBy: { issuedAt: 'desc' },
          take: 50,
          include: {
            staff: { select: { uuid: true, username: true } },
            server: { select: { name: true } },
          },
        },
        antiCheatFlags: {
          orderBy: { createdAt: 'desc' },
          take: 50,
          include: { server: { select: { name: true } } },
        },
        chatLogs: {
          orderBy: { createdAt: 'desc' },
          take: 50,
          include: { server: { select: { name: true } } },
        },
        commandLogs: {
          orderBy: { createdAt: 'desc' },
          take: 50,
          include: { server: { select: { name: true } } },
        },
        sessions: {
          orderBy: { loginAt: 'desc' },
          take: 30,
          include: { server: { select: { name: true } } },
        },
        blockActivity: {
          orderBy: { createdAt: 'desc' },
          take: 50,
        },
        discordLinks: true,
      },
    });

    if (!player) return NextResponse.json({ error: 'Player not found' }, { status: 404 });

    // Find which staff were on duty when player was last seen
    const staffOnDuty = await prisma.staffDutySession.findMany({
      where: {
        server: { tenantId },
        loginAt: { lte: player.lastSeen },
        OR: [
          { logoutAt: null },
          { logoutAt: { gte: player.lastSeen } },
        ],
      },
      include: {
        staff: { select: { uuid: true, username: true } },
        server: { select: { name: true } },
      },
      take: 20,
    });

    return NextResponse.json({
      player,
      staffOnDuty,
      canWrite: canWrite(role),
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Unknown error';
    return NextResponse.json({ error: msg }, { status: 403 });
  }
}
