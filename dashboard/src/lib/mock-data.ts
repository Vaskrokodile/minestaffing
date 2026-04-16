// Mock data for local development — no database needed

export const DEMO_TENANT = {
  id: 'demo-tenant-001',
  name: 'Minetox Demo Server',
  slug: 'minetox-demo',
  plan: 'PRO',
  role: 'ADMIN' as const,
};

export const mockServers = [
  { id: 'srv-1', name: 'Survival', identifier: 'srv-survival', serverType: 'PAPER', isOnline: true, lastHeartbeat: new Date().toISOString(), host: 'play.example.com', port: 25565, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: 'srv-2', name: 'Skyblock', identifier: 'srv-skyblock', serverType: 'PAPER', isOnline: true, lastHeartbeat: new Date().toISOString(), host: 'sky.example.com', port: 25565, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: 'srv-3', name: 'Lobby', identifier: 'srv-lobby', serverType: 'PURPUR', isOnline: false, lastHeartbeat: null, host: 'lobby.example.com', port: 25565, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
];

export const mockStaff = [
  { id: 'stf-1', tenantId: DEMO_TENANT.id, uuid: '11111111-1111-1111-1111-111111111111', username: 'Notch', isOnline: true, isAfk: false, lastSeen: new Date().toISOString(), luckPermsGroup: 'admin', performanceScore: 85, addedAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: 'stf-2', tenantId: DEMO_TENANT.id, uuid: '22222222-2222-2222-2222-222222222222', username: 'jeb_', isOnline: true, isAfk: true, lastSeen: new Date().toISOString(), luckPermsGroup: 'moderator', performanceScore: 72, addedAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: 'stf-3', tenantId: DEMO_TENANT.id, uuid: '33333333-3333-3333-3333-333333333333', username: 'Dinnerbone', isOnline: false, isAfk: false, lastSeen: new Date(Date.now() - 3600000 * 5).toISOString(), luckPermsGroup: 'helper', performanceScore: 60, addedAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: 'stf-4', tenantId: DEMO_TENANT.id, uuid: '44444444-4444-4444-4444-444444444444', username: 'Grumm', isOnline: true, isAfk: false, lastSeen: new Date().toISOString(), luckPermsGroup: 'admin', performanceScore: 90, addedAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
];

const now = Date.now();
export const mockPlayers = [
  { id: 'plr-1', tenantId: DEMO_TENANT.id, uuid: 'aaaaaaaa-0000-4000-0000-000000000001', username: 'Steve', isOnline: true, lastSeen: new Date().toISOString(), firstSeen: new Date(now - 86400000 * 30).toISOString(), createdAt: new Date(now - 86400000 * 30).toISOString(), updatedAt: new Date().toISOString() },
  { id: 'plr-2', tenantId: DEMO_TENANT.id, uuid: 'aaaaaaaa-0000-4000-0000-000000000002', username: 'Alex', isOnline: true, lastSeen: new Date().toISOString(), firstSeen: new Date(now - 86400000 * 45).toISOString(), createdAt: new Date(now - 86400000 * 45).toISOString(), updatedAt: new Date().toISOString() },
  { id: 'plr-3', tenantId: DEMO_TENANT.id, uuid: 'aaaaaaaa-0000-4000-0000-000000000003', username: 'Herobrine', isOnline: false, lastSeen: new Date(now - 3600000).toISOString(), firstSeen: new Date(now - 86400000 * 60).toISOString(), createdAt: new Date(now - 86400000 * 60).toISOString(), updatedAt: new Date(now - 3600000).toISOString() },
  { id: 'plr-4', tenantId: DEMO_TENANT.id, uuid: 'aaaaaaaa-0000-4000-0000-000000000004', username: 'Dream', isOnline: true, lastSeen: new Date().toISOString(), firstSeen: new Date(now - 86400000 * 20).toISOString(), createdAt: new Date(now - 86400000 * 20).toISOString(), updatedAt: new Date().toISOString() },
  { id: 'plr-5', tenantId: DEMO_TENANT.id, uuid: 'aaaaaaaa-0000-4000-0000-000000000005', username: 'Sapnap', isOnline: false, lastSeen: new Date(now - 7200000).toISOString(), firstSeen: new Date(now - 86400000 * 25).toISOString(), createdAt: new Date(now - 86400000 * 25).toISOString(), updatedAt: new Date(now - 7200000).toISOString() },
  { id: 'plr-6', tenantId: DEMO_TENANT.id, uuid: 'aaaaaaaa-0000-4000-0000-000000000006', username: 'GeorgeNotFound', isOnline: true, lastSeen: new Date().toISOString(), firstSeen: new Date(now - 86400000 * 15).toISOString(), createdAt: new Date(now - 86400000 * 15).toISOString(), updatedAt: new Date().toISOString() },
  { id: 'plr-7', tenantId: DEMO_TENANT.id, uuid: 'aaaaaaaa-0000-4000-0000-000000000007', username: 'Technoblade', isOnline: false, lastSeen: new Date(now - 86400000 * 3).toISOString(), firstSeen: new Date(now - 86400000 * 90).toISOString(), createdAt: new Date(now - 86400000 * 90).toISOString(), updatedAt: new Date(now - 86400000 * 3).toISOString() },
  { id: 'plr-8', tenantId: DEMO_TENANT.id, uuid: 'aaaaaaaa-0000-4000-0000-000000000008', username: 'Philza', isOnline: true, lastSeen: new Date().toISOString(), firstSeen: new Date(now - 86400000 * 50).toISOString(), createdAt: new Date(now - 86400000 * 50).toISOString(), updatedAt: new Date().toISOString() },
  { id: 'plr-9', tenantId: DEMO_TENANT.id, uuid: 'aaaaaaaa-0000-4000-0000-000000000009', username: 'WilburSoot', isOnline: false, lastSeen: new Date(now - 1800000).toISOString(), firstSeen: new Date(now - 86400000 * 40).toISOString(), createdAt: new Date(now - 86400000 * 40).toISOString(), updatedAt: new Date(now - 1800000).toISOString() },
  { id: 'plr-10', tenantId: DEMO_TENANT.id, uuid: 'aaaaaaaa-0000-4000-0000-000000000010', username: 'TommyInnit', isOnline: true, lastSeen: new Date().toISOString(), firstSeen: new Date(now - 86400000 * 10).toISOString(), createdAt: new Date(now - 86400000 * 10).toISOString(), updatedAt: new Date().toISOString() },
  { id: 'plr-11', tenantId: DEMO_TENANT.id, uuid: 'aaaaaaaa-0000-4000-0000-000000000011', username: 'Tubbo', isOnline: true, lastSeen: new Date().toISOString(), firstSeen: new Date(now - 86400000 * 22).toISOString(), createdAt: new Date(now - 86400000 * 22).toISOString(), updatedAt: new Date().toISOString() },
  { id: 'plr-12', tenantId: DEMO_TENANT.id, uuid: 'aaaaaaaa-0000-4000-0000-000000000012', username: 'Ranboo', isOnline: false, lastSeen: new Date(now - 5400000).toISOString(), firstSeen: new Date(now - 86400000 * 35).toISOString(), createdAt: new Date(now - 86400000 * 35).toISOString(), updatedAt: new Date(now - 5400000).toISOString() },
  { id: 'plr-13', tenantId: DEMO_TENANT.id, uuid: 'aaaaaaaa-0000-4000-0000-000000000013', username: 'BadBoyHalo', isOnline: true, lastSeen: new Date().toISOString(), firstSeen: new Date(now - 86400000 * 55).toISOString(), createdAt: new Date(now - 86400000 * 55).toISOString(), updatedAt: new Date().toISOString() },
  { id: 'plr-14', tenantId: DEMO_TENANT.id, uuid: 'aaaaaaaa-0000-4000-0000-000000000014', username: 'Skeppy', isOnline: false, lastSeen: new Date(now - 10800000).toISOString(), firstSeen: new Date(now - 86400000 * 70).toISOString(), createdAt: new Date(now - 86400000 * 70).toISOString(), updatedAt: new Date(now - 10800000).toISOString() },
  { id: 'plr-15', tenantId: DEMO_TENANT.id, uuid: 'aaaaaaaa-0000-4000-0000-000000000015', username: 'a6d', isOnline: true, lastSeen: new Date().toISOString(), firstSeen: new Date(now - 86400000 * 5).toISOString(), createdAt: new Date(now - 86400000 * 5).toISOString(), updatedAt: new Date().toISOString() },
];

export const mockPunishments = [
  { id: 'pun-1', tenantId: DEMO_TENANT.id, serverId: 'srv-1', playerId: 'plr-3', staffId: 'stf-1', type: 'BAN', reason: 'X-raying for diamonds', duration: null, issuedAt: new Date(now - 86400000 * 2).toISOString(), expiresAt: null, revokedAt: null, revokedBy: null, revokeReason: null, source: 'litebans' },
  { id: 'pun-2', tenantId: DEMO_TENANT.id, serverId: 'srv-1', playerId: 'plr-5', staffId: 'stf-1', type: 'MUTE', reason: 'Spam in chat', duration: 3600, issuedAt: new Date(now - 86400000 * 1).toISOString(), expiresAt: new Date(now + 3600000).toISOString(), revokedAt: null, revokedBy: null, revokeReason: null, source: 'litebans' },
  { id: 'pun-3', tenantId: DEMO_TENANT.id, serverId: 'srv-2', playerId: 'plr-7', staffId: 'stf-2', type: 'TEMPBAN', reason: 'Harrassment', duration: 86400, issuedAt: new Date(now - 86400000 * 5).toISOString(), expiresAt: new Date(now + 86400000 * 2).toISOString(), revokedAt: null, revokedBy: null, revokeReason: null, source: 'advancedban' },
  { id: 'pun-4', tenantId: DEMO_TENANT.id, serverId: 'srv-1', playerId: 'plr-9', staffId: 'stf-1', type: 'KICK', reason: 'Toxicity', duration: null, issuedAt: new Date(now - 86400000 * 3).toISOString(), expiresAt: null, revokedAt: null, revokedBy: null, revokeReason: null, source: 'dashboard' },
  { id: 'pun-5', tenantId: DEMO_TENANT.id, serverId: 'srv-2', playerId: 'plr-12', staffId: 'stf-2', type: 'WARNING', reason: 'Exploiting', duration: null, issuedAt: new Date(now - 86400000 * 7).toISOString(), expiresAt: null, revokedAt: null, revokedBy: null, revokeReason: null, source: 'dashboard' },
  { id: 'pun-6', tenantId: DEMO_TENANT.id, serverId: 'srv-1', playerId: 'plr-14', staffId: 'stf-1', type: 'BAN', reason: 'Griefing', duration: null, issuedAt: new Date(now - 86400000 * 10).toISOString(), expiresAt: null, revokedAt: null, revokedBy: null, revokeReason: null, source: 'litebans' },
  { id: 'pun-7', tenantId: DEMO_TENANT.id, serverId: 'srv-1', playerId: 'plr-4', staffId: 'stf-3', type: 'TEMPMUTE', reason: 'Spam', duration: 7200, issuedAt: new Date(now - 3600000).toISOString(), expiresAt: new Date(now + 3600000).toISOString(), revokedAt: null, revokedBy: null, revokeReason: null, source: 'litebans' },
  { id: 'pun-8', tenantId: DEMO_TENANT.id, serverId: 'srv-2', playerId: 'plr-7', staffId: 'stf-2', type: 'BAN', reason: 'Cheating', duration: null, issuedAt: new Date(now - 86400000 * 14).toISOString(), expiresAt: null, revokedAt: new Date(now - 86400000 * 12).toISOString(), revokedBy: 'stf-1', revokeReason: 'Appealed successfully', source: 'advancedban' },
  { id: 'pun-9', tenantId: DEMO_TENANT.id, serverId: 'srv-1', playerId: 'plr-3', staffId: null, type: 'BAN', reason: 'IP ban', duration: null, issuedAt: new Date(now - 86400000 * 20).toISOString(), expiresAt: null, revokedAt: null, revokedBy: null, revokeReason: null, source: 'dashboard' },
  { id: 'pun-10', tenantId: DEMO_TENANT.id, serverId: 'srv-1', playerId: 'plr-5', staffId: 'stf-1', type: 'KICK', reason: 'AFK farming', duration: null, issuedAt: new Date(now - 86400000 * 1).toISOString(), expiresAt: null, revokedAt: null, revokedBy: null, revokeReason: null, source: 'dashboard' },
  { id: 'pun-11', tenantId: DEMO_TENANT.id, serverId: 'srv-2', playerId: 'plr-9', staffId: 'stf-2', type: 'TEMPBAN', reason: 'Bug abuse', duration: 172800, issuedAt: new Date(now - 86400000 * 4).toISOString(), expiresAt: new Date(now + 86400000 * 2).toISOString(), revokedAt: null, revokedBy: null, revokeReason: null, source: 'advancedban' },
  { id: 'pun-12', tenantId: DEMO_TENANT.id, serverId: 'srv-1', playerId: 'plr-12', staffId: 'stf-1', type: 'WARNING', reason: 'Inappropriate chat', duration: null, issuedAt: new Date(now - 86400000 * 2).toISOString(), expiresAt: null, revokedAt: null, revokedBy: null, revokeReason: null, source: 'dashboard' },
];

export const mockChatLogs = [
  { id: 'chat-1', tenantId: DEMO_TENANT.id, serverId: 'srv-1', playerId: 'plr-1', message: 'gg everyone!', isCancelled: false, createdAt: new Date(now - 300000).toISOString() },
  { id: 'chat-2', tenantId: DEMO_TENANT.id, serverId: 'srv-1', playerId: 'plr-2', message: 'hello everyone!', isCancelled: false, createdAt: new Date(now - 240000).toISOString() },
  { id: 'chat-3', tenantId: DEMO_TENANT.id, serverId: 'srv-1', playerId: 'plr-4', message: 'anyone want to trade diamonds?', isCancelled: false, createdAt: new Date(now - 180000).toISOString() },
  { id: 'chat-4', tenantId: DEMO_TENANT.id, serverId: 'srv-1', playerId: 'plr-8', message: 'nice base!', isCancelled: false, createdAt: new Date(now - 120000).toISOString() },
  { id: 'chat-5', tenantId: DEMO_TENANT.id, serverId: 'srv-1', playerId: 'plr-10', message: 'lol', isCancelled: false, createdAt: new Date(now - 60000).toISOString() },
  { id: 'chat-6', tenantId: DEMO_TENANT.id, serverId: 'srv-1', playerId: 'plr-11', message: 'can someone help me?', isCancelled: false, createdAt: new Date(now - 30000).toISOString() },
  { id: 'chat-7', tenantId: DEMO_TENANT.id, serverId: 'srv-1', playerId: 'plr-6', message: 'where is the shop?', isCancelled: false, createdAt: new Date(now - 15000).toISOString() },
  { id: 'chat-8', tenantId: DEMO_TENANT.id, serverId: 'srv-1', playerId: 'plr-13', message: 'this server is awesome!', isCancelled: false, createdAt: new Date(now - 5000).toISOString() },
  { id: 'chat-9', tenantId: DEMO_TENANT.id, serverId: 'srv-2', playerId: 'plr-15', message: 'is skyblock reset soon?', isCancelled: false, createdAt: new Date(now - 600000).toISOString() },
  { id: 'chat-10', tenantId: DEMO_TENANT.id, serverId: 'srv-2', playerId: 'plr-4', message: 'need more cobblestone', isCancelled: false, createdAt: new Date(now - 900000).toISOString() },
];

export const mockCommandLogs = [
  { id: 'cmd-1', tenantId: DEMO_TENANT.id, serverId: 'srv-1', playerId: 'plr-1', command: '/spawn', isCancelled: false, createdAt: new Date(now - 200000).toISOString() },
  { id: 'cmd-2', tenantId: DEMO_TENANT.id, serverId: 'srv-1', playerId: 'plr-2', command: '/home', isCancelled: false, createdAt: new Date(now - 150000).toISOString() },
  { id: 'cmd-3', tenantId: DEMO_TENANT.id, serverId: 'srv-1', playerId: 'plr-4', command: '/tpa Steve', isCancelled: false, createdAt: new Date(now - 100000).toISOString() },
  { id: 'cmd-4', tenantId: DEMO_TENANT.id, serverId: 'srv-1', playerId: 'plr-8', command: '/bal', isCancelled: false, createdAt: new Date(now - 80000).toISOString() },
  { id: 'cmd-5', tenantId: DEMO_TENANT.id, serverId: 'srv-1', playerId: 'plr-10', command: '/kit starter', isCancelled: false, createdAt: new Date(now - 50000).toISOString() },
  { id: 'cmd-6', tenantId: DEMO_TENANT.id, serverId: 'srv-1', playerId: 'plr-6', command: '/msg Alex hey', isCancelled: false, createdAt: new Date(now - 30000).toISOString() },
  { id: 'cmd-7', tenantId: DEMO_TENANT.id, serverId: 'srv-1', playerId: 'plr-13', command: '/warp shop', isCancelled: false, createdAt: new Date(now - 10000).toISOString() },
  { id: 'cmd-8', tenantId: DEMO_TENANT.id, serverId: 'srv-2', playerId: 'plr-15', command: '/is create', isCancelled: false, createdAt: new Date(now - 400000).toISOString() },
  { id: 'cmd-9', tenantId: DEMO_TENANT.id, serverId: 'srv-2', playerId: 'plr-4', command: '/vote', isCancelled: false, createdAt: new Date(now - 700000).toISOString() },
  { id: 'cmd-10', tenantId: DEMO_TENANT.id, serverId: 'srv-1', playerId: 'plr-11', command: '/tpaccept', isCancelled: false, createdAt: new Date(now - 20000).toISOString() },
];

export const mockHealth = [
  // Survival server - 24 hours of data
  ...Array.from({ length: 24 }, (_, i) => ({
    id: `health-srv1-${i}`,
    tenantId: DEMO_TENANT.id,
    serverId: 'srv-1',
    tps: parseFloat((18 + Math.random() * 4).toFixed(2)),
    memoryUsed: 2000 + Math.floor(Math.random() * 4000),
    memoryMax: 8192,
    playerCount: Math.floor(Math.random() * 50) + 5,
    recordedAt: new Date(now - i * 3600000).toISOString(),
  })),
  // Skyblock server - 24 hours of data
  ...Array.from({ length: 24 }, (_, i) => ({
    id: `health-srv2-${i}`,
    tenantId: DEMO_TENANT.id,
    serverId: 'srv-2',
    tps: parseFloat((19 + Math.random() * 3).toFixed(2)),
    memoryUsed: 1500 + Math.floor(Math.random() * 3000),
    memoryMax: 8192,
    playerCount: Math.floor(Math.random() * 30) + 3,
    recordedAt: new Date(now - i * 3600000).toISOString(),
  })),
];

export const mockAlerts = [
  { id: 'alert-1', tenantId: DEMO_TENANT.id, serverId: 'srv-1', type: 'TPS_DROP', message: 'TPS dropped below 15 on Survival', isRead: false, createdAt: new Date(now - 600000).toISOString() },
  { id: 'alert-2', tenantId: DEMO_TENANT.id, serverId: 'srv-3', type: 'SERVER_OFFLINE', message: 'Lobby server went offline', isRead: false, createdAt: new Date(now - 1200000).toISOString() },
  { id: 'alert-3', tenantId: DEMO_TENANT.id, serverId: 'srv-1', type: 'SERVER_ONLINE', message: 'Survival is back online', isRead: true, createdAt: new Date(now - 1800000).toISOString() },
  { id: 'alert-4', tenantId: DEMO_TENANT.id, serverId: 'srv-1', type: 'HIGH_FLAG_VOLUME', message: 'High anti-cheat flag volume detected', isRead: true, createdAt: new Date(now - 3600000).toISOString() },
  { id: 'alert-5', tenantId: DEMO_TENANT.id, serverId: 'srv-2', type: 'CUSTOM', message: 'New player spike detected on Skyblock', isRead: false, createdAt: new Date(now - 7200000).toISOString() },
  { id: 'alert-6', tenantId: DEMO_TENANT.id, serverId: 'srv-2', type: 'TPS_DROP', message: 'TPS dropped on Skyblock', isRead: false, createdAt: new Date(now - 14400000).toISOString() },
  { id: 'alert-7', tenantId: DEMO_TENANT.id, serverId: 'srv-1', type: 'HIGH_FLAG_VOLUME', message: 'Suspicious activity cluster from player Technoblade', isRead: true, createdAt: new Date(now - 28800000).toISOString() },
  { id: 'alert-8', tenantId: DEMO_TENANT.id, serverId: 'srv-2', type: 'SERVER_OFFLINE', message: 'Skyblock server went offline for maintenance', isRead: true, createdAt: new Date(now - 86400000).toISOString() },
];

export const mockApiKeys = [
  { id: 'key-1', tenantId: DEMO_TENANT.id, key: 'mtx_YOUR_API_KEY_HERE', name: 'Survival Server Plugin', createdAt: new Date(now - 86400000 * 7).toISOString(), lastUsed: new Date(now - 3600000).toISOString() },
  { id: 'key-2', tenantId: DEMO_TENANT.id, key: 'mtx_ANOTHER_KEY_HERE', name: 'Skyblock Server Plugin', createdAt: new Date(now - 86400000 * 3).toISOString(), lastUsed: new Date(now - 7200000).toISOString() },
];

// Helper functions
export function getPlayerById(id: string) {
  return mockPlayers.find(p => p.id === id);
}
export function getServerById(id: string) {
  return mockServers.find(s => s.id === id);
}
export function getStaffById(id: string) {
  return mockStaff.find(s => s.id === id);
}
