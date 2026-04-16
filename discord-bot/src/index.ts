import { config } from './lib/config.js';
import { logger } from './lib/logger.js';
import { client } from './client.js';
import { registerCommands } from './commands/index.js';
import { handleInteractionCreate } from './events/interactionCreate.js';
import { handleReady } from './events/ready.js';
import { scheduleStatsPost } from './handlers/statsHandler.js';

// Wire up event handlers
client.on('ready', handleReady);
client.on('interactionCreate', handleInteractionCreate);

// Register all slash commands then start
async function main() {
  logger.info('Minetox Discord Bot starting...');

  await registerCommands();
  scheduleStatsPost();

  await client.login(config.DISCORD_BOT_TOKEN);
}

main().catch((err) => {
  logger.error('Fatal startup error', err);
  process.exit(1);
});
