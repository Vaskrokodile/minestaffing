// Embed builder helpers for Discord messages

import { EmbedBuilder } from 'discord.js';
import type { APIEmbedField } from 'discord.js';
import type { ApiServer, ApiHealthPoint, ApiAlert, ApiPlayer } from '../lib/api.js';

export function buildServerHealthEmbed(
  server: ApiServer,
  latest: ApiHealthPoint | null
): EmbedBuilder {
  const color =
    !server.isOnline ? 0xff4444 :
    latest && latest.tps < 15 ? 0xffaa00 :
    latest && latest.tps < 19 ? 0xffdd00 :
    0x44ff88;

  const tpsDisplay = latest ? latest.tps.toFixed(1) : 'N/A';
  const tpsColor =
    latest && latest.tps < 15 ? '🔴' :
    latest && latest.tps < 19 ? '🟡' :
    '🟢';

  const memoryPercent = latest && latest.memoryMax > 0
    ? Math.round((latest.memoryUsed / latest.memoryMax) * 100)
    : 0;

  const embed = new EmbedBuilder()
    .setTitle(`${server.name} — ${server.isOnline ? '🟢 Online' : '🔴 Offline'}`)
    .setColor(color)
    .addFields(
      {
        name: 'TPS',
        value: `${tpsColor} **${tpsDisplay}**`,
        inline: true,
      },
      {
        name: 'Players',
        value: `👥 **${latest?.playerCount ?? 0}**`,
        inline: true,
      },
      {
        name: 'Memory',
        value: `💾 **${latest?.memoryUsed ?? 0}MB** / ${latest?.memoryMax ?? 0}MB (${memoryPercent}%)`,
        inline: false,
      },
      {
        name: 'Type',
        value: server.serverType,
        inline: true,
      },
      {
        name: 'Host',
        value: `${server.host ?? 'N/A'}:${server.port}`,
        inline: true,
      }
    )
    .setTimestamp();

  return embed;
}

export function buildStatusEmbed(
  servers: ApiServer[],
  healthData: ApiHealthPoint[]
): EmbedBuilder {
  const fields = servers.map((server) => {
    const latest = healthData
      .filter((h) => h.serverId === server.id)
      .sort((a, b) => new Date(b.recordedAt).getTime() - new Date(a.recordedAt).getTime())[0];

    const status = server.isOnline
      ? latest && latest.tps < 15
        ? '🔴 Low TPS'
        : '🟢 Online'
      : '⚫ Offline';

    return {
      name: server.name,
      value: `${status} | ${latest?.playerCount ?? 0} players | ${latest?.tps?.toFixed(1) ?? '?'} TPS`,
      inline: false,
    };
  });

  return new EmbedBuilder()
    .setTitle('Server Status')
    .setColor(0x6b8afd)
    .addFields(...fields)
    .setTimestamp();
}

export function buildPlayersEmbed(
  players: ApiPlayer[],
  servers: ApiServer[]
): EmbedBuilder {
  if (players.length === 0) {
    return new EmbedBuilder()
      .setTitle('No Players Online')
      .setColor(0x888888)
      .setDescription('There are no players online right now.');
  }

  // Group by serverId (if available from player data)
  const playerFields: APIEmbedField[] = [];
  const uniqueServers = new Set<string>();

  for (const player of players) {
    // Use player data if available, otherwise group as ungrouped
    const serverId = (player as unknown as Record<string, string>).serverId ?? 'unknown';
    uniqueServers.add(serverId);
  }

  if (uniqueServers.size > 1) {
    // Group by server
    const grouped: Record<string, ApiPlayer[]> = {};
    for (const player of players) {
      const serverId = (player as unknown as Record<string, string>).serverId ?? 'unknown';
      if (!grouped[serverId]) grouped[serverId] = [];
      grouped[serverId].push(player);
    }

    for (const [serverId, group] of Object.entries(grouped)) {
      const server = servers.find((s) => s.id === serverId);
      const names = group.map((p) => p.username).join(', ');
      playerFields.push({
        name: server?.name ?? serverId,
        value: names.length > 1024 ? names.substring(0, 1021) + '...' : names,
        inline: false,
      });
    }
  } else {
    // All in one field
    const names = players.map((p) => p.username).join(', ');
    playerFields.push({
      name: 'Online Players',
      value: names.length > 1024 ? names.substring(0, 1021) + '...' : names,
      inline: false,
    });
  }

  return new EmbedBuilder()
    .setTitle(`Players Online (${players.length})`)
    .setColor(0x6b8afd)
    .addFields(...playerFields)
    .setTimestamp();
}

export function buildAlertsEmbed(alerts: ApiAlert[]): EmbedBuilder {
  if (alerts.length === 0) {
    return new EmbedBuilder()
      .setTitle('No Alerts')
      .setColor(0x44ff88)
      .setDescription('All clear — no recent alerts.');
  }

  const fields = alerts.slice(0, 10).map((alert) => ({
    name: alertTypeLabel(alert.type),
    value: `${alert.message}${alert.isRead ? '' : ' *(unread)*'}`,
    inline: false,
  }));

  return new EmbedBuilder()
    .setTitle(`Recent Alerts (${alerts.length})`)
    .setColor(0xffaa00)
    .addFields(...fields)
    .setTimestamp();
}

export function buildPunishmentEmbed(
  playerName: string,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  punishments: any[]
): EmbedBuilder {
  if (punishments.length === 0) {
    return new EmbedBuilder()
      .setTitle(`Punishments — ${playerName}`)
      .setColor(0x44ff88)
      .setDescription('No punishments found for this player.');
  }

  const fields = punishments.slice(0, 10).map((p) => ({
    name: p.type + (p.revokedAt ? ' (Revoked)' : p.expiresAt && new Date(p.expiresAt) < new Date() ? ' (Expired)' : ''),
    value: `${p.reason || 'No reason'} — by ${p.staffUsername || 'Console'}`,
    inline: false,
  }));

  return new EmbedBuilder()
    .setTitle(`Punishments — ${playerName} (${punishments.length} total)`)
    .setColor(0xff4444)
    .addFields(...fields)
    .setTimestamp();
}

function alertTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    TPS_DROP: '🔴 TPS Drop',
    SERVER_OFFLINE: '⚫ Server Offline',
    SERVER_ONLINE: '🟢 Server Online',
    HIGH_FLAG_VOLUME: '🚩 High Flag Volume',
    CUSTOM: '📋 Alert',
  };
  return labels[type] ?? type;
}
