import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireRole, canWrite } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const tenantId = req.nextUrl.searchParams.get('tenantId');
  const search = req.nextUrl.searchParams.get('search');
  const page = parseInt(req.nextUrl.searchParams.get('page') || '1');
  const limit = parseInt(req.nextUrl.searchParams.get('limit') || '50');

  if (!tenantId) return NextResponse.json({ error: 'tenantId required' }, { status: 400 });

  try {
    const { role } = await requireRole(tenantId, 'VIEWER');

    const where: Record<string, unknown> = { tenantId };
    if (search) {
      where.OR = [
        { username: { contains: search, mode: 'insensitive' } },
        { uuid: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [players, total] = await Promise.all([
      prisma.player.findMany({
        where,
        orderBy: { lastSeen: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        include: {
          _count: {
            select: {
              punishments: true,
              antiCheatFlags: true,
            },
          },
        },
      }),
      prisma.player.count({ where }),
    ]);

    const result = players.map((p) => ({
      id: p.id,
      uuid: p.uuid,
      username: p.username,
      isOnline: p.isOnline,
      lastSeen: p.lastSeen,
      firstSeen: p.firstSeen,
      ip: p.ip,
      punishmentCount: p._count.punishments,
      flagCount: p._count.antiCheatFlags,
    }));

    return NextResponse.json({
      players: result,
      total,
      page,
      totalPages: Math.ceil(total / limit),
      canWrite: canWrite(role),
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Unknown error';
    return NextResponse.json({ error: msg }, { status: 403 });
  }
}
