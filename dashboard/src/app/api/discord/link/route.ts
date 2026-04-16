import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { authenticatePlugin } from '@/lib/plugin-auth';

export async function POST(req: NextRequest) {
  const auth = await authenticatePlugin(req);
  if (!auth) {
    // Also allow authenticated dashboard users
    const { requireRole } = await import('@/lib/auth');
    try {
      await requireRole('', 'MODERATOR');
    } catch {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
  }

  try {
    const body = await req.json();
    const { tenantId, playerId, discordId, discordUsername } = body;

    if (!tenantId || !playerId || !discordId) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Remove any existing link for this Discord ID
    await prisma.discordLink.deleteMany({
      where: { tenantId, discordId },
    });

    const link = await prisma.discordLink.create({
      data: { tenantId, playerId, discordId, discordUsername: discordUsername || '' },
    });

    return NextResponse.json({ success: true, link });
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Unknown error';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
