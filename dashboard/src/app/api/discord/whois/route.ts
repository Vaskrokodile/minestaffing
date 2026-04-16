import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { authenticatePlugin } from '@/lib/plugin-auth';

export async function GET(req: NextRequest) {
  const auth = await authenticatePlugin(req);
  if (!auth) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const tenantId = req.nextUrl.searchParams.get('tenantId');
    const discordId = req.nextUrl.searchParams.get('discordId');

    if (!tenantId || !discordId) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const link = await prisma.discordLink.findFirst({
      where: { tenantId, discordId },
      include: { player: { select: { uuid: true, username: true } } },
    });

    if (!link) {
      return NextResponse.json({ linked: false });
    }

    return NextResponse.json({
      linked: true,
      uuid: link.player.uuid,
      username: link.player.username,
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Unknown error';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
