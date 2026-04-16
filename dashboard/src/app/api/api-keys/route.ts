import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireRole } from '@/lib/auth';
import { v4 as uuidv4 } from 'uuid';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { tenantId, name } = body;
    if (!tenantId || !name) return NextResponse.json({ error: 'Missing fields' }, { status: 400 });

    await requireRole(tenantId, 'ADMIN');

    const key = await prisma.apiKey.create({
      data: {
        tenantId,
        key: `mtx_${uuidv4().replace(/-/g, '')}`,
        name,
      },
    });

    return NextResponse.json({ apiKey: key });
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Unknown error';
    return NextResponse.json({ error: msg }, { status: 403 });
  }
}

export async function GET(req: NextRequest) {
  const tenantId = req.nextUrl.searchParams.get('tenantId');
  if (!tenantId) return NextResponse.json({ error: 'tenantId required' }, { status: 400 });

  try {
    await requireRole(tenantId, 'ADMIN');

    const keys = await prisma.apiKey.findMany({
      where: { tenantId },
      select: { id: true, name: true, key: true, createdAt: true, lastUsed: true },
    });

    return NextResponse.json({ keys });
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Unknown error';
    return NextResponse.json({ error: msg }, { status: 403 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const body = await req.json();
    const { tenantId, keyId } = body;
    if (!tenantId || !keyId) return NextResponse.json({ error: 'Missing fields' }, { status: 400 });

    await requireRole(tenantId, 'ADMIN');

    await prisma.apiKey.delete({ where: { id: keyId } });
    return NextResponse.json({ success: true });
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Unknown error';
    return NextResponse.json({ error: msg }, { status: 403 });
  }
}
