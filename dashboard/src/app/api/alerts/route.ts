import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireRole } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const tenantId = req.nextUrl.searchParams.get('tenantId');
  if (!tenantId) return NextResponse.json({ error: 'tenantId required' }, { status: 400 });

  try {
    const { role } = await requireRole(tenantId, 'VIEWER');

    const alerts = await prisma.alert.findMany({
      where: { tenantId },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });

    return NextResponse.json({ alerts });
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Unknown error';
    return NextResponse.json({ error: msg }, { status: 403 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { tenantId, alertIds } = body;
    if (!tenantId) return NextResponse.json({ error: 'tenantId required' }, { status: 400 });

    await requireRole(tenantId, 'VIEWER');

    if (alertIds && Array.isArray(alertIds)) {
      await prisma.alert.updateMany({
        where: { id: { in: alertIds }, tenantId },
        data: { isRead: true },
      });
    } else {
      await prisma.alert.updateMany({
        where: { tenantId, isRead: false },
        data: { isRead: true },
      });
    }

    return NextResponse.json({ success: true });
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Unknown error';
    return NextResponse.json({ error: msg }, { status: 403 });
  }
}
