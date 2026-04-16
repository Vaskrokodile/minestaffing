export type ServerType = 'PAPER' | 'SPIGOT' | 'BUKKIT' | 'FOLIA' | 'PURPUR' | 'BUNGEECORD' | 'WATERFALL' | 'VELOCITY';
export type PunishmentType = 'BAN' | 'TEMPBAN' | 'MUTE' | 'TEMPMUTE' | 'KICK' | 'WARNING' | 'IP_BAN';
export type TeamRole = 'ADMIN' | 'MODERATOR' | 'VIEWER';
export type Plan = 'FREE' | 'PRO';
export type AlertType = 'TPS_DROP' | 'SERVER_OFFLINE' | 'SERVER_ONLINE' | 'HIGH_FLAG_VOLUME' | 'CUSTOM';
export type BlockActionType = 'PLACE' | 'BREAK' | 'INTERACT';

export interface ServerInfo {
  id: string;
  name: string;
  serverType: ServerType;
  isOnline: boolean;
  playerCount: number;
  tps: number;
  memoryUsed: number;
  memoryMax: number;
  lastHeartbeat: string | null;
}

export interface StaffInfo {
  id: string;
  uuid: string;
  username: string;
  isOnline: boolean;
  isAfk: boolean;
  lastSeen: string;
  luckPermsGroup: string | null;
  performanceScore: number;
  currentSessionDuration: number | null;
}

export interface PunishmentInfo {
  id: string;
  type: PunishmentType;
  reason: string | null;
  duration: number | null;
  issuedAt: string;
  expiresAt: string | null;
  revokedAt: string | null;
  player: { uuid: string; username: string };
  staff: { uuid: string; username: string } | null;
  server: { name: string };
  source: string | null;
}

export interface AntiCheatFlagInfo {
  id: string;
  engine: string;
  checkName: string;
  violationLevel: number;
  details: string | null;
  createdAt: string;
  player: { uuid: string; username: string };
  server: { name: string };
}

export interface ChatLogInfo {
  id: string;
  message: string;
  isCancelled: boolean;
  createdAt: string;
  player: { uuid: string; username: string };
  server: { name: string };
}

export interface CommandLogInfo {
  id: string;
  command: string;
  isCancelled: boolean;
  createdAt: string;
  player: { uuid: string; username: string };
  server: { name: string };
}

export interface PlayerInfo {
  id: string;
  uuid: string;
  username: string;
  isOnline: boolean;
  lastSeen: string;
  firstSeen: string;
  ip: string | null;
  punishmentCount: number;
  flagCount: number;
}

export interface HealthDataPoint {
  recordedAt: string;
  tps: number;
  memoryUsed: number;
  memoryMax: number;
  playerCount: number;
}

export interface DashboardStats {
  totalPlayers: number;
  onlinePlayers: number;
  onlineStaff: number;
  activePunishments: number;
  serversOnline: number;
  serversTotal: number;
  flagsLast24h: number;
}

export interface WSMessage {
  type: string;
  tenantId: string;
  payload: Record<string, unknown>;
}
