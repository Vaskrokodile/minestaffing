import { PrismaClient } from './src/generated/prisma/client';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';
import bcrypt from 'bcryptjs';

const adapter = new PrismaBetterSqlite3({ url: 'file:./prisma/dev.db' });
const prisma = new PrismaClient({ adapter });

async function main() {
  // Create test user (change password before deploying)
  const passwordHash = await bcrypt.hash('changeme', 12);
  const user = await prisma.user.create({
    data: { email: 'admin@example.com', name: 'Admin', passwordHash },
  });

  // Create tenant
  const tenant = await prisma.tenant.create({
    data: {
      name: 'Minetox Demo Server',
      slug: 'minetox-demo',
      plan: 'PRO',
      members: { create: { userId: user.id, role: 'ADMIN' } },
    },
  });

  // Create API key
  await prisma.apiKey.create({
    data: { tenantId: tenant.id, key: 'mtx_demo_key_1234567890abcdef', name: 'Demo API Key' },
  });

  // Create status page
  await prisma.statusPage.create({
    data: { tenantId: tenant.id, slug: 'minetox-demo' },
  });

  // Create servers
  const survival = await prisma.server.create({
    data: { tenantId: tenant.id, name: 'Survival', identifier: 'srv-survival', serverType: 'PAPER', isOnline: true, lastHeartbeat: new Date() },
  });
  const skyblock = await prisma.server.create({
    data: { tenantId: tenant.id, name: 'Skyblock', identifier: 'srv-skyblock', serverType: 'PAPER', isOnline: true, lastHeartbeat: new Date() },
  });
  const lobby = await prisma.server.create({
    data: { tenantId: tenant.id, name: 'Lobby', identifier: 'srv-lobby', serverType: 'PURPUR', isOnline: false },
  });

  // Create staff
  const staff1 = await prisma.staffMember.create({
    data: { tenantId: tenant.id, uuid: '11111111-1111-1111-1111-111111111111', username: 'Notch', isOnline: true, luckPermsGroup: 'admin', performanceScore: 85 },
  });
  const staff2 = await prisma.staffMember.create({
    data: { tenantId: tenant.id, uuid: '22222222-2222-2222-2222-222222222222', username: 'jeb_', isOnline: true, isAfk: true, luckPermsGroup: 'moderator', performanceScore: 72 },
  });
  const staff3 = await prisma.staffMember.create({
    data: { tenantId: tenant.id, uuid: '33333333-3333-3333-3333-333333333333', username: 'Dinnerbone', isOnline: false, luckPermsGroup: 'helper', performanceScore: 60 },
  });

  // Create duty sessions
  await prisma.staffDutySession.create({
    data: { staffId: staff1.id, serverId: survival.id, loginAt: new Date(Date.now() - 3600000) },
  });

  // Create players
  const playerNames = ['Steve', 'Alex', 'Herobrine', 'Dream', 'Sapnap', 'GeorgeNotFound', 'Technoblade', 'Philza', 'WilburSoot', 'TommyInnit', 'Tubbo', 'Ranboo', 'BadBoyHalo', 'Skeppy', 'a6d'];
  const players = [];
  for (const name of playerNames) {
    const uuid = name.toLowerCase().padEnd(8, '0') + '-0000-4000-0000-' + name.toLowerCase().padEnd(12, '0');
    const isOnline = Math.random() > 0.4;
    const p = await prisma.player.create({
      data: {
        tenantId: tenant.id, uuid: uuid.slice(0, 36), username: name, isOnline,
        lastSeen: new Date(Date.now() - Math.random() * 86400000 * 7),
        firstSeen: new Date(Date.now() - Math.random() * 86400000 * 90),
      },
    });
    players.push(p);
  }

  // Create punishments
  const punTypes = ['BAN', 'TEMPBAN', 'MUTE', 'KICK', 'WARNING'];
  for (let i = 0; i < 12; i++) {
    const player = players[Math.floor(Math.random() * players.length)];
    const server = [survival, skyblock, lobby][Math.floor(Math.random() * 3)];
    const type = punTypes[Math.floor(Math.random() * punTypes.length)];
    await prisma.punishment.create({
      data: {
        tenantId: tenant.id, serverId: server.id, playerId: player.id,
        staffId: Math.random() > 0.3 ? staff1.id : null,
        type, reason: ['Cheating', 'Spam', 'Toxicity', 'X-ray', 'Griefing', 'Exploiting', 'Harrassment'][Math.floor(Math.random() * 7)],
        duration: type === 'BAN' ? null : Math.floor(Math.random() * 86400 * 7),
        issuedAt: new Date(Date.now() - Math.random() * 86400000 * 30),
        expiresAt: type === 'BAN' ? null : new Date(Date.now() + Math.random() * 86400000 * 7),
        source: ['litebans', 'advancedban', 'dashboard'][Math.floor(Math.random() * 3)],
      },
    });
  }

  // Create anti-cheat flags
  const engines = ['Grim', 'Vulcan', 'Matrix', 'Spartan'];
  const checks = ['Speed', 'Fly', 'KillAura', 'Reach', 'FastEat', 'NoFall', 'Scaffold', 'AutoClicker'];
  for (let i = 0; i < 25; i++) {
    const player = players[Math.floor(Math.random() * players.length)];
    const server = [survival, skyblock][Math.floor(Math.random() * 2)];
    await prisma.antiCheatFlag.create({
      data: {
        tenantId: tenant.id, serverId: server.id, playerId: player.id,
        engine: engines[Math.floor(Math.random() * engines.length)],
        checkName: checks[Math.floor(Math.random() * checks.length)] + (Math.random() > 0.5 ? 'A' : 'B'),
        violationLevel: Math.floor(Math.random() * 20) + 1,
        details: Math.random() > 0.5 ? 'Suspicious movement pattern detected' : null,
        createdAt: new Date(Date.now() - Math.random() * 86400000),
      },
    });
  }

  // Create chat logs
  const messages = ['gg', 'hello everyone!', 'anyone want to trade?', 'where is the shop?', 'nice base!', 'lol', 'can someone help me?', 'brb', 'this server is awesome', 'how do I get diamonds?'];
  for (let i = 0; i < 30; i++) {
    const player = players[Math.floor(Math.random() * players.length)];
    const server = [survival, skyblock][Math.floor(Math.random() * 2)];
    await prisma.chatLog.create({
      data: {
        tenantId: tenant.id, serverId: server.id, playerId: player.id,
        message: messages[Math.floor(Math.random() * messages.length)],
        createdAt: new Date(Date.now() - Math.random() * 86400000),
      },
    });
  }

  // Create command logs
  const commands = ['/spawn', '/home', '/tpa Steve', '/bal', '/kit starter', '/msg Alex hey', '/warp shop', '/vote'];
  for (let i = 0; i < 15; i++) {
    const player = players[Math.floor(Math.random() * players.length)];
    const server = [survival, skyblock][Math.floor(Math.random() * 2)];
    await prisma.commandLog.create({
      data: {
        tenantId: tenant.id, serverId: server.id, playerId: player.id,
        command: commands[Math.floor(Math.random() * commands.length)],
        createdAt: new Date(Date.now() - Math.random() * 86400000),
      },
    });
  }

  // Create server health data (24h for each server)
  for (const server of [survival, skyblock]) {
    for (let i = 0; i < 24; i++) {
      await prisma.serverHealth.create({
        data: {
          tenantId: tenant.id, serverId: server.id,
          tps: 18 + Math.random() * 4,
          memoryUsed: 2000 + Math.floor(Math.random() * 4000),
          memoryMax: 8192,
          playerCount: Math.floor(Math.random() * 50) + 5,
          recordedAt: new Date(Date.now() - i * 3600000),
        },
      });
    }
  }

  // Create alerts
  const alertData = [
    { type: 'TPS_DROP', message: 'TPS dropped below 15 on Survival', serverId: survival.id },
    { type: 'SERVER_OFFLINE', message: 'Skyblock server went offline', serverId: skyblock.id },
    { type: 'SERVER_ONLINE', message: 'Survival is back online', serverId: survival.id },
    { type: 'HIGH_FLAG_VOLUME', message: 'High anti-cheat flag volume detected', serverId: survival.id },
    { type: 'CUSTOM', message: 'New player spike detected', serverId: skyblock.id },
    { type: 'TPS_DROP', message: 'TPS dropped on Skyblock', serverId: skyblock.id },
    { type: 'SERVER_OFFLINE', message: 'Lobby server offline', serverId: lobby.id },
    { type: 'HIGH_FLAG_VOLUME', message: 'Suspicious activity cluster detected', serverId: survival.id },
  ];
  for (const a of alertData) {
    await prisma.alert.create({
      data: {
        tenantId: tenant.id, serverId: a.serverId, type: a.type, message: a.message,
        isRead: Math.random() > 0.6,
        createdAt: new Date(Date.now() - Math.random() * 86400000 * 3),
      },
    });
  }

  // Create player sessions
  for (const player of players.slice(0, 8)) {
    const server = [survival, skyblock][Math.floor(Math.random() * 2)];
    await prisma.playerSession.create({
      data: {
        tenantId: tenant.id, serverId: server.id, playerId: player.id,
        loginAt: new Date(Date.now() - Math.random() * 86400000),
        logoutAt: player.isOnline ? null : new Date(Date.now() - Math.random() * 3600000),
        duration: Math.floor(Math.random() * 7200),
      },
    });
  }

  // Create block activity
  const blocks = ['STONE', 'DIAMOND_ORE', 'OBSIDIAN', 'CHEST', 'TNT', 'BEDROCK'];
  const actions = ['PLACE', 'BREAK', 'INTERACT'];
  for (let i = 0; i < 20; i++) {
    const player = players[Math.floor(Math.random() * players.length)];
    const server = [survival, skyblock][Math.floor(Math.random() * 2)];
    await prisma.blockActivity.create({
      data: {
        tenantId: tenant.id, serverId: server.id, playerId: player.id,
        action: actions[Math.floor(Math.random() * actions.length)],
        blockType: blocks[Math.floor(Math.random() * blocks.length)],
        x: Math.floor(Math.random() * 1000) - 500,
        y: Math.floor(Math.random() * 64),
        z: Math.floor(Math.random() * 1000) - 500,
        world: 'world',
        createdAt: new Date(Date.now() - Math.random() * 86400000),
      },
    });
  }

  console.log('\n=== Seed complete! ===');
  console.log('  Login: admin@example.com / changeme');
  console.log('  Tenant:', tenant.name, '(' + tenant.id + ')');
  console.log('  IMPORTANT: Change the admin password before deploying!');
  console.log('  Servers: 3 | Players:', players.length, '| Staff: 3');
  console.log('  Punishments: 12 | AntiCheat flags: 25 | Chat: 30 | Commands: 15');
  console.log('  Health records: 48 | Alerts: 8\n');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
