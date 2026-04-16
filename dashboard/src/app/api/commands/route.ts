import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireRole } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const tenantId = req.nextUrl.searchParams.get('tenantId');
  const playerId = req.nextUrl.searchParams.get('playerId');
  const serverId = req.nextUrl.searchParams.get('serverId');
  const search = req.nextUrl.searchParams.get('search');
  const page = parseInt(req.nextUrl.searchParams.get('page') || '1');
  const limit = parseInt(req.nextUrl.searchParams.get('limit') || '100');

  if (!tenantId) return NextResponse.json({ error: 'tenantId required' }, { status: 400 });

  try {
    await requireRole(tenantId, 'VIEWER');

    const where: Record<string, unknown> = { tenantId };
    if (playerId) where.playerId = playerId;
    if (serverId) where.serverId = serverId;
    if (search) where.command = { contains: search };

    const [logs, total] = await Promise.all([
      prisma.commandLog.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        include: {
          player: { select: { uuid: true, username: true } },
          server: { select: { name: true } },
        },
      }),
      prisma.commandLog.count({ where }),
    ]);

    return NextResponse.json({ logs, total, page, totalPages: Math.ceil(total / limit) });
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Unknown error';
    return NextResponse.json({ error: msg }, { status: 403 });
  }
}
