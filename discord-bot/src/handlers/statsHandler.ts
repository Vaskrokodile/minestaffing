import { config } from '../lib/config.js';
import { api } from '../lib/api.js';
import { logger } from '../lib/logger.js';
import { client } from '../client.js';
import { buildStatusEmbed } from './embedBuilder.js';

let statsInterval: ReturnType<typeof setInterval> | null = null;

export function scheduleStatsPost(): void {
  if (statsInterval) {
    clearInterval(statsInterval);
  }

  if (!config.LOG_CHANNEL_ID) {
    logger.debug('LOG_CHANNEL_ID not set — stats posting disabled');
    return;
  }

  logger.info(`Stats posting enabled (every ${config.STATS_INTERVAL_MS / 1000}s)`);

  // Post immediately on startup
  postStats();

  statsInterval = setInterval(() => {
    postStats();
  }, config.STATS_INTERVAL_MS);
}

async function postStats(): Promise<void> {
  try {
    const channel = await client.channels.fetch(config.LOG_CHANNEL_ID!);
    if (!channel || !('send' in channel)) return;

    const [servers, health] = await Promise.all([
      api.getServers(),
      api.getHealth(),
    ]);

    if (servers.length === 0) return;

    const embed = buildStatusEmbed(servers, health);
    await channel.send({ embeds: [embed] });
    logger.debug('Posted stats to log channel');
  } catch (err) {
    logger.warn('Failed to post stats to log channel', err);
  }
}

export function stopStatsPosting(): void {
  if (statsInterval) {
    clearInterval(statsInterval);
    statsInterval = null;
    logger.info('Stats posting stopped');
  }
}
