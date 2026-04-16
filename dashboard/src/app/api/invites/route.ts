import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireRole } from '@/lib/auth';
import { v4 as uuidv4 } from 'uuid';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { tenantId, email, role } = body;
    if (!tenantId || !email || !role) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    await requireRole(tenantId, 'ADMIN');

    const token = uuidv4();
    const expiresAt = new Date(Date.now() + 7 * 86400000); // 7 days

    const invite = await prisma.invite.create({
      data: { tenantId, email, role, token, expiresAt },
    });

    return NextResponse.json({ invite: { id: invite.id, email, role, token, expiresAt } });
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Unknown error';
    return NextResponse.json({ error: msg }, { status: 403 });
  }
}

export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get('token');
  if (!token) return NextResponse.json({ error: 'Token required' }, { status: 400 });

  const invite = await prisma.invite.findUnique({
    where: { token },
    include: { tenant: { select: { name: true } } },
  });

  if (!invite || invite.used || invite.expiresAt < new Date()) {
    return NextResponse.json({ error: 'Invalid or expired invite' }, { status: 400 });
  }

  return NextResponse.json({ invite: { email: invite.email, role: invite.role, tenant: invite.tenant.name } });
}
