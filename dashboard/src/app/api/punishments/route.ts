import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireRole, canWrite } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const tenantId = req.nextUrl.searchParams.get('tenantId');
  const type = req.nextUrl.searchParams.get('type');
  const playerId = req.nextUrl.searchParams.get('playerId');
  const staffId = req.nextUrl.searchParams.get('staffId');
  const page = parseInt(req.nextUrl.searchParams.get('page') || '1');
  const limit = parseInt(req.nextUrl.searchParams.get('limit') || '50');

  if (!tenantId) return NextResponse.json({ error: 'tenantId required' }, { status: 400 });

  try {
    const { role } = await requireRole(tenantId, 'VIEWER');

    const where: Record<string, unknown> = { tenantId };
    if (type) where.type = type;
    if (playerId) where.playerId = playerId;
    if (staffId) where.staffId = staffId;

    const [punishments, total] = await Promise.all([
      prisma.punishment.findMany({
        where,
        orderBy: { issuedAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        include: {
          player: { select: { uuid: true, username: true } },
          staff: { select: { uuid: true, username: true } },
          server: { select: { name: true } },
        },
      }),
      prisma.punishment.count({ where }),
    ]);

    return NextResponse.json({
      punishments,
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

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { tenantId, serverId, playerId, staffId, type, reason, duration, source } = body;

    if (!tenantId || !serverId || !playerId || !type) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    await requireRole(tenantId, 'MODERATOR');

    const expiresAt = duration ? new Date(Date.now() + duration * 1000) : null;

    const punishment = await prisma.punishment.create({
      data: {
        tenantId,
        serverId,
        playerId,
        staffId,
        type,
        reason,
        duration,
        expiresAt,
        source: source || 'dashboard',
      },
      include: {
        player: { select: { uuid: true, username: true } },
        staff: { select: { uuid: true, username: true } },
        server: { select: { name: true } },
      },
    });

    return NextResponse.json({ punishment });
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Unknown error';
    return NextResponse.json({ error: msg }, { status: 403 });
  }
}
