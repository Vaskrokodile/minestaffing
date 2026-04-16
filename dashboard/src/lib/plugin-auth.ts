import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

const VALID_TYPES = ['PAPER', 'SPIGOT', 'BUKKIT', 'FOLIA', 'PURPUR', 'BUNGEECORD', 'WATERFALL', 'VELOCITY'];

export async function authenticatePlugin(req: NextRequest) {
  const apiKey = req.headers.get('X-API-Key');
  if (!apiKey) return null;

  const key = await prisma.apiKey.findUnique({
    where: { key: apiKey },
    include: { tenant: true },
  });

  if (!key) return null;

  await prisma.apiKey.update({
    where: { id: key.id },
    data: { lastUsed: new Date() },
  });

  return { tenant: key.tenant, tenantId: key.tenantId };
}

export async function getOrCreateServer(tenantId: string, serverName: string, serverType: string) {
  const type = VALID_TYPES.includes(serverType) ? serverType : 'PAPER';

  return prisma.server.upsert({
    where: { identifier: `${tenantId}-${serverName}` },
    create: {
      tenantId,
      name: serverName,
      identifier: `${tenantId}-${serverName}`,
      serverType: type as 'PAPER' | 'SPIGOT' | 'BUKKIT' | 'FOLIA' | 'PURPUR' | 'BUNGEECORD' | 'WATERFALL' | 'VELOCITY',
      isOnline: true,
      lastHeartbeat: new Date(),
    },
    update: {
      isOnline: true,
      lastHeartbeat: new Date(),
    },
  });
}

export async function getOrCreatePlayer(tenantId: string, uuid: string, username: string, ip?: string) {
  return prisma.player.upsert({
    where: { tenantId_uuid: { tenantId, uuid } },
    create: {
      tenantId,
      uuid,
      username,
      ip,
      isOnline: true,
      lastSeen: new Date(),
    },
    update: {
      username,
      ip: ip ?? undefined,
      isOnline: true,
      lastSeen: new Date(),
    },
  });
}
