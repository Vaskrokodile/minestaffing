import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireRole } from '@/lib/auth';

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { tenantId, revokeReason } = body;

    if (!tenantId) return NextResponse.json({ error: 'tenantId required' }, { status: 400 });

    const { userId } = await requireRole(tenantId, 'MODERATOR');

    const punishment = await prisma.punishment.update({
      where: { id },
      data: {
        revokedAt: new Date(),
        revokedBy: userId,
        revokeReason,
      },
    });

    return NextResponse.json({ punishment });
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Unknown error';
    return NextResponse.json({ error: msg }, { status: 403 });
  }
}
