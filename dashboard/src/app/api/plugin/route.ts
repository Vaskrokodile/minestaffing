import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { authenticatePlugin, getOrCreateServer, getOrCreatePlayer } from '@/lib/plugin-auth';
import { v4 as uuidv4 } from 'uuid';

// Plugin heartbeat
export async function POST(req: NextRequest) {
  const auth = await authenticatePlugin(req);
  if (!auth) return NextResponse.json({ error: 'Invalid API key' }, { status: 401 });

  try {
    const body = await req.json();
    const { serverName, serverType, tps, memoryUsed, memoryMax, playerCount, players, staff } = body;

    const server = await getOrCreateServer(auth.tenantId, serverName, serverType);

    // Record health data point
    if (tps !== undefined) {
      await prisma.serverHealth.create({
        data: {
          tenantId: auth.tenantId,
          serverId: server.id,
          tps: parseFloat(String(tps)),
          memoryUsed: parseInt(String(memoryUsed)) || 0,
          memoryMax: parseInt(String(memoryMax)) || 0,
          playerCount: parseInt(String(playerCount)) || 0,
        },
      });

      // TPS drop alert
      if (parseFloat(String(tps)) < 15) {
        await prisma.alert.create({
          data: {
            tenantId: auth.tenantId,
            serverId: server.id,
            type: 'TPS_DROP',
            message: `TPS dropped to ${tps} on ${serverName}`,
          },
        });
      }

      // Clean up old health data (keep last 24h)
      const cutoff = new Date(Date.now() - 86400000);
      await prisma.serverHealth.deleteMany({
        where: { serverId: server.id, recordedAt: { lt: cutoff } },
      });
    }

    // Process online players
    if (Array.isArray(players)) {
      for (const p of players) {
        await getOrCreatePlayer(auth.tenantId, p.uuid, p.username, p.ip);
      }
    }

    // Process online staff
    if (Array.isArray(staff)) {
      for (const s of staff) {
        await prisma.staffMember.upsert({
          where: { tenantId_uuid: { tenantId: auth.tenantId, uuid: s.uuid } },
          create: {
            tenantId: auth.tenantId,
            uuid: s.uuid,
            username: s.username,
            isOnline: true,
            isAfk: s.isAfk || false,
            luckPermsGroup: s.luckPermsGroup,
            lastSeen: new Date(),
          },
          update: {
            username: s.username,
            isOnline: true,
            isAfk: s.isAfk || false,
            luckPermsGroup: s.luckPermsGroup,
            lastSeen: new Date(),
          },
        });
      }
    }

    return NextResponse.json({ success: true, serverId: server.id });
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Unknown error';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

// Plugin sends events (punishments, chat, commands, flags, sessions, block activity)
export async function PUT(req: NextRequest) {
  const auth = await authenticatePlugin(req);
  if (!auth) return NextResponse.json({ error: 'Invalid API key' }, { status: 401 });

  try {
    const body = await req.json();
    const { events } = body as { events: Array<{ type: string; data: Record<string, unknown> }> };

    for (const event of events) {
      switch (event.type) {
        case 'PUNISHMENT': {
          const d = event.data;
          const player = await getOrCreatePlayer(auth.tenantId, String(d.playerUuid), String(d.playerUsername));
          const server = await prisma.server.findFirst({ where: { tenantId: auth.tenantId, name: String(d.serverName) } });

          if (server) {
            await prisma.punishment.create({
              data: {
                tenantId: auth.tenantId,
                serverId: server.id,
                playerId: player.id,
                staffId: d.staffUuid ? (await prisma.staffMember.findUnique({ where: { tenantId_uuid: { tenantId: auth.tenantId, uuid: String(d.staffUuid) } } }))?.id : null,
                type: String(d.punishmentType) as 'BAN' | 'TEMPBAN' | 'MUTE' | 'TEMPMUTE' | 'KICK' | 'WARNING' | 'IP_BAN',
                reason: String(d.reason || ''),
                duration: d.duration ? parseInt(String(d.duration)) : null,
                source: String(d.source || 'plugin'),
                sourceId: d.sourceId ? String(d.sourceId) : null,
              },
            });

            await prisma.alert.create({
              data: {
                tenantId: auth.tenantId,
                serverId: server.id,
                type: 'CUSTOM',
                message: `${d.punishmentType} issued: ${d.playerUsername} by ${d.staffUsername || 'console'}${d.reason ? ` - ${d.reason}` : ''}`,
              },
            });
          }
          break;
        }

        case 'CHAT': {
          const d = event.data;
          const player = await getOrCreatePlayer(auth.tenantId, String(d.playerUuid), String(d.playerUsername));
          const server = await prisma.server.findFirst({ where: { tenantId: auth.tenantId, name: String(d.serverName) } });
          if (server) {
            await prisma.chatLog.create({
              data: {
                tenantId: auth.tenantId,
                serverId: server.id,
                playerId: player.id,
                message: String(d.message),
                isCancelled: Boolean(d.isCancelled),
              },
            });
          }
          break;
        }

        case 'COMMAND': {
          const d = event.data;
          const player = await getOrCreatePlayer(auth.tenantId, String(d.playerUuid), String(d.playerUsername));
          const server = await prisma.server.findFirst({ where: { tenantId: auth.tenantId, name: String(d.serverName) } });
          if (server) {
            await prisma.commandLog.create({
              data: {
                tenantId: auth.tenantId,
                serverId: server.id,
                playerId: player.id,
                command: String(d.command),
                isCancelled: Boolean(d.isCancelled),
              },
            });
          }
          break;
        }

        case 'ANTICHEAT_FLAG': {
          const d = event.data;
          const player = await getOrCreatePlayer(auth.tenantId, String(d.playerUuid), String(d.playerUsername));
          const server = await prisma.server.findFirst({ where: { tenantId: auth.tenantId, name: String(d.serverName) } });
          if (server) {
            await prisma.antiCheatFlag.create({
              data: {
                tenantId: auth.tenantId,
                serverId: server.id,
                playerId: player.id,
                engine: String(d.engine),
                checkName: String(d.checkName),
                violationLevel: parseFloat(String(d.violationLevel)),
                details: d.details ? String(d.details) : null,
              },
            });
          }
          break;
        }

        case 'SESSION_LOGIN': {
          const d = event.data;
          const player = await getOrCreatePlayer(auth.tenantId, String(d.playerUuid), String(d.playerUsername), String(d.ip || ''));
          const server = await prisma.server.findFirst({ where: { tenantId: auth.tenantId, name: String(d.serverName) } });
          if (server) {
            await prisma.playerSession.create({
              data: {
                tenantId: auth.tenantId,
                serverId: server.id,
                playerId: player.id,
                loginAt: new Date(),
                ip: String(d.ip || ''),
              },
            });
          }
          break;
        }

        case 'SESSION_LOGOUT': {
          const d = event.data;
          const session = await prisma.playerSession.findFirst({
            where: {
              player: { tenantId: auth.tenantId, uuid: String(d.playerUuid) },
              logoutAt: null,
            },
            orderBy: { loginAt: 'desc' },
          });
          if (session) {
            const now = new Date();
            const duration = Math.floor((now.getTime() - session.loginAt.getTime()) / 1000);
            await prisma.playerSession.update({
              where: { id: session.id },
              data: { logoutAt: now, duration },
            });
          }
          await prisma.player.updateMany({
            where: { tenantId: auth.tenantId, uuid: String(d.playerUuid) },
            data: { isOnline: false, lastSeen: new Date() },
          });
          break;
        }

        case 'STAFF_LOGIN': {
          const d = event.data;
          const server = await prisma.server.findFirst({ where: { tenantId: auth.tenantId, name: String(d.serverName) } });
          if (server) {
            const staff = await prisma.staffMember.upsert({
              where: { tenantId_uuid: { tenantId: auth.tenantId, uuid: String(d.staffUuid) } },
              create: { tenantId: auth.tenantId, uuid: String(d.staffUuid), username: String(d.staffUsername), isOnline: true, lastSeen: new Date() },
              update: { username: String(d.staffUsername), isOnline: true, lastSeen: new Date() },
            });
            await prisma.staffDutySession.create({
              data: { staffId: staff.id, serverId: server.id, loginAt: new Date() },
            });
          }
          break;
        }

        case 'STAFF_LOGOUT': {
          const d = event.data;
          const staffSession = await prisma.staffDutySession.findFirst({
            where: {
              staff: { tenantId: auth.tenantId, uuid: String(d.staffUuid) },
              logoutAt: null,
            },
            orderBy: { loginAt: 'desc' },
          });
          if (staffSession) {
            const now = new Date();
            const duration = Math.floor((now.getTime() - staffSession.loginAt.getTime()) / 1000);
            await prisma.staffDutySession.update({
              where: { id: staffSession.id },
              data: { logoutAt: now, duration },
            });
          }
          await prisma.staffMember.updateMany({
            where: { tenantId: auth.tenantId, uuid: String(d.staffUuid) },
            data: { isOnline: false, lastSeen: new Date() },
          });
          break;
        }

        case 'BLOCK_ACTIVITY': {
          const d = event.data;
          const player = await getOrCreatePlayer(auth.tenantId, String(d.playerUuid), String(d.playerUsername));
          const server = await prisma.server.findFirst({ where: { tenantId: auth.tenantId, name: String(d.serverName) } });
          if (server) {
            await prisma.blockActivity.create({
              data: {
                tenantId: auth.tenantId,
                serverId: server.id,
                playerId: player.id,
                action: String(d.action) as 'PLACE' | 'BREAK' | 'INTERACT',
                blockType: String(d.blockType),
                x: parseInt(String(d.x)),
                y: parseInt(String(d.y)),
                z: parseInt(String(d.z)),
                world: String(d.world),
              },
            });
          }
          break;
        }
      }
    }

    return NextResponse.json({ success: true, processed: events.length });
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Unknown error';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

// Generate API key for a tenant
export async function GET(req: NextRequest) {
  // Not a plugin endpoint, just for key generation
  return NextResponse.json({ info: 'Use POST for heartbeats and PUT for events' });
}
