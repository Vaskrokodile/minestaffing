// DashboardApiClient — communicates with the MineTox dashboard REST API

import { config } from './config.js';

const BASE_URL = config.DASHBOARD_API_URL;
const TIMEOUT_MS = 5000;

export interface ApiServer {
  id: string;
  name: string;
  serverType: string;
  isOnline: boolean;
  lastHeartbeat: string | null;
  host: string | null;
  port: number;
}

export interface ApiHealthPoint {
  id: string;
  serverId: string;
  tps: number;
  memoryUsed: number;
  memoryMax: number;
  playerCount: number;
  recordedAt: string;
}

export interface ApiAlert {
  id: string;
  type: string;
  message: string;
  isRead: boolean;
  serverId: string | null;
  createdAt: string;
}

export interface ApiPlayer {
  id: string;
  uuid: string;
  username: string;
  isOnline: boolean;
  lastSeen: string;
  firstSeen: string;
  punishmentCount: number;
  flagCount: number;
}

export interface ApiStaff {
  id: string;
  username: string;
  isOnline: boolean;
  isAfk: boolean;
  luckPermsGroup: string | null;
  performanceScore: number;
}

export interface ApiStats {
  totalPlayers: number;
  onlinePlayers: number;
  onlineStaff: number;
  activePunishments: number;
  serversOnline: number;
  serversTotal: number;
  flagsLast24h: number;
}

export class DashboardApiClient {
  private baseUrl: string;

  constructor(baseUrl?: string) {
    this.baseUrl = baseUrl ?? BASE_URL;
  }

  private async get<T>(path: string): Promise<T | null> {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);

      const res = await fetch(`${this.baseUrl}${path}`, {
        headers: {
          'X-Bot-Request': 'true',
          'Accept': 'application/json',
        },
        signal: controller.signal,
      });

      clearTimeout(timeout);

      if (!res.ok) {
        return null;
      }

      return (await res.json()) as T;
    } catch {
      return null;
    }
  }

  async getServers(): Promise<ApiServer[]> {
    return (await this.get<ApiServer[]>('/api/servers')) ?? [];
  }

  async getOnlinePlayers(): Promise<ApiPlayer[]> {
    return (await this.get<ApiPlayer[]>('/api/players?online=true')) ?? [];
  }

  async getAllPlayers(): Promise<ApiPlayer[]> {
    return (await this.get<ApiPlayer[]>('/api/players')) ?? [];
  }

  async getHealth(serverId?: string): Promise<ApiHealthPoint[]> {
    const path = serverId ? `/api/health?serverId=${serverId}` : '/api/health';
    return (await this.get<ApiHealthPoint[]>(path)) ?? [];
  }

  async getAlerts(unreadOnly = false): Promise<ApiAlert[]> {
    const path = unreadOnly ? '/api/alerts?unread=true' : '/api/alerts';
    return (await this.get<ApiAlert[]>(path)) ?? [];
  }

  async getPlayerHistory(playerId: string): Promise<unknown[]> {
    return (await this.get<unknown[]>(`/api/players/${playerId}`)) ?? [];
  }

  async getStats(): Promise<ApiStats | null> {
    return await this.get<ApiStats>('/api/stats');
  }

  async searchPlayer(query: string): Promise<ApiPlayer | null> {
    const players = await this.getAllPlayers();
    return (
      players.find(
        (p) =>
          p.username.toLowerCase().includes(query.toLowerCase()) ||
          p.uuid.toLowerCase().includes(query.toLowerCase())
      ) ?? null
    );
  }

  async testConnection(): Promise<boolean> {
    try {
      const res = await fetch(`${this.baseUrl}/api/health`, {
        headers: { 'X-Bot-Request': 'true' },
      });
      return res.ok;
    } catch {
      return false;
    }
  }
}

export const api = new DashboardApiClient();
