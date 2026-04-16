// Slash command definitions and command registration script

import {
  SlashCommandBuilder,
  SlashCommandStringOption,
  SlashCommandIntegerOption,
  REST,
  Routes,
} from 'discord.js';
import { config } from '../lib/config.js';
import { logger } from '../lib/logger.js';

// ─── Command Definitions ──────────────────────────────────────────────────────

export function cmdPlayers(): SlashCommandBuilder {
  return new SlashCommandBuilder()
    .setName('players')
    .setDescription('List online players across all servers')
    .addStringOption((opt) =>
      opt.setName('server').setDescription('Filter by server name').setRequired(false)
    );
}

export function cmdHealth(): SlashCommandBuilder {
  return new SlashCommandBuilder()
    .setName('health')
    .setDescription('Check server health (TPS, memory, player count)')
    .addStringOption((opt) =>
      opt.setName('server').setDescription('Specific server name').setRequired(false)
    );
}

export function cmdStatus(): SlashCommandBuilder {
  return new SlashCommandBuilder()
    .setName('status')
    .setDescription('Quick overview of all servers');
}

export function cmdAlerts(): SlashCommandBuilder {
  return new SlashCommandBuilder()
    .setName('alerts')
    .setDescription('Show recent alerts')
    .addIntegerOption((opt) =>
      opt.setName('count').setDescription('Number of alerts (default 5)').setRequired(false).setMinValue(1).setMaxValue(20)
    );
}

export function cmdPunish(): SlashCommandBuilder {
  return new SlashCommandBuilder()
    .setName('punish')
    .setDescription('View a player\'s punishment history')
    .addStringOption((opt) =>
      opt.setName('player').setDescription('Player name or UUID').setRequired(true)
    );
}

export function cmdLink(): SlashCommandBuilder {
  return new SlashCommandBuilder()
    .setName('link')
    .setDescription('Instructions to link your Minecraft account to Discord');
}

// ─── Registration Script ─────────────────────────────────────────────────────

export async function registerCommands(): Promise<void> {
  const rest = new REST({ version: '10' }).setToken(config.DISCORD_BOT_TOKEN);

  const allCommands = [
    cmdPlayers(),
    cmdHealth(),
    cmdStatus(),
    cmdAlerts(),
    cmdPunish(),
    cmdLink(),
  ];

  try {
    logger.info('Registering slash commands...');

    // Check if this is a registration run
    if (process.argv.includes('--register')) {
      // Register globally
      await rest.put(
        Routes.applicationCommands(config.DISCORD_APPLICATION_ID),
        { body: allCommands.map((c) => c.toJSON()) }
      );
      logger.info(`Registered ${allCommands.length} global commands.`);
    } else {
      // Dry run - just validate the commands
      logger.info(`Would register ${allCommands.length} commands:`);
      allCommands.forEach((c) => logger.info(`  - /${c.name}: ${c.description}`));
    }
  } catch (err) {
    logger.error('Failed to register commands', err);
    process.exit(1);
  }
}

// ─── Command Registry (for use in interactionCreate handler) ─────────────────

export const registeredCommands = [
  cmdPlayers(),
  cmdHealth(),
  cmdStatus(),
  cmdAlerts(),
  cmdPunish(),
  cmdLink(),
];

// Run registration if this file is executed directly
const isMain = process.argv[1]?.endsWith('commands/index.ts') ||
               process.argv[1]?.endsWith('commands/index.js');
if (isMain) {
  registerCommands().catch(console.error);
}
