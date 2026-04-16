import type { Client } from 'discord.js';
import { logger } from '../lib/logger.js';

export function handleReady(client: Client): void {
  logger.info(`Bot ready: ${client.user?.tag}`);
  logger.info(`Guilds: ${client.guilds.cache.size}`);
  logger.info('Slash commands are registered and ready to use.');
}
