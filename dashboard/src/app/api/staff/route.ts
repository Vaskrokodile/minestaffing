import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireRole, canWrite } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const tenantId = req.nextUrl.searchParams.get('tenantId');
  if (!tenantId) return NextResponse.json({ error: 'tenantId required' }, { status: 400 });

  try {
    const { role } = await requireRole(tenantId, 'VIEWER');

    const staff = await prisma.staffMember.findMany({
      where: { tenantId },
      orderBy: { performanceScore: 'desc' },
      include: {
        dutySessions: {
          orderBy: { loginAt: 'desc' },
          take: 1,
        },
      },
    });

    const result = staff.map((s) => ({
      id: s.id,
      uuid: s.uuid,
      username: s.username,
      isOnline: s.isOnline,
      isAfk: s.isAfk,
      lastSeen: s.lastSeen,
      luckPermsGroup: s.luckPermsGroup,
      performanceScore: s.performanceScore,
      currentSessionDuration: s.isOnline && s.dutySessions[0]?.loginAt
        ? Math.floor((Date.now() - new Date(s.dutySessions[0].loginAt).getTime()) / 1000)
        : null,
    }));

    return NextResponse.json({ staff: result, canWrite: canWrite(role) });
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Unknown error';
    return NextResponse.json({ error: msg }, { status: 403 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { tenantId, uuid, username, luckPermsGroup } = body;
    if (!tenantId || !uuid || !username) {
      return NextResponse.json({ error: 'tenantId, uuid, and username required' }, { status: 400 });
    }

    await requireRole(tenantId, 'ADMIN');

    const staff = await prisma.staffMember.upsert({
      where: { tenantId_uuid: { tenantId, uuid } },
      create: { tenantId, uuid, username, luckPermsGroup },
      update: { username, luckPermsGroup },
    });

    return NextResponse.json({ staff });
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Unknown error';
    return NextResponse.json({ error: msg }, { status: 403 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const body = await req.json();
    const { tenantId, staffId } = body;
    if (!tenantId || !staffId) return NextResponse.json({ error: 'tenantId and staffId required' }, { status: 400 });

    await requireRole(tenantId, 'ADMIN');

    await prisma.staffMember.delete({ where: { id: staffId } });
    return NextResponse.json({ success: true });
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Unknown error';
    return NextResponse.json({ error: msg }, { status: 403 });
  }
}
