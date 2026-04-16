import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;

  const statusPage = await prisma.statusPage.findUnique({
    where: { slug },
    include: { tenant: true },
  });

  if (!statusPage || !statusPage.isPublic) {
    return NextResponse.json({ error: 'Status page not found' }, { status: 404 });
  }

  const servers = await prisma.server.findMany({
    where: { tenantId: statusPage.tenantId },
    include: {
      serverHealth: { orderBy: { recordedAt: 'desc' }, take: 1 },
    },
  });

  const result = {
    organization: statusPage.tenant.name,
    message: statusPage.message,
    servers: servers.map((s) => ({
      name: s.name,
      type: s.serverType,
      isOnline: s.isOnline,
      playerCount: s.serverHealth[0]?.playerCount ?? 0,
      tps: s.serverHealth[0]?.tps ?? 0,
    })),
  };

  return NextResponse.json(result);
}
