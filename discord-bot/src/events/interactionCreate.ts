// Discord interaction (slash command) handler

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyInteraction = any;

import { logger } from '../lib/logger.js';

export function handleInteractionCreate(interc: unknown): void {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const interaction: AnyInteraction = interc;
  if (!interaction.isChatInputCommand) return;

  const commandName: string = interaction.commandName;
  const userTag: string = interaction.user?.tag ?? 'unknown';

  logger.cmd(userTag, commandName, interaction.guild?.name);

  switch (commandName) {
    case 'players':
      handlePlayers(interaction);
      break;
    case 'health':
      handleHealth(interaction);
      break;
    case 'status':
      handleStatus(interaction);
      break;
    case 'alerts':
      handleAlerts(interaction);
      break;
    case 'punish':
      handlePunish(interaction);
      break;
    case 'link':
      handleLink(interaction);
      break;
    default:
      interaction.reply('Unknown command.').catch(() => {});
  }
}

// ─── /players ──────────────────────────────────────────────────────────────────

async function handlePlayers(interaction: AnyInteraction): Promise<void> {
  await interaction.deferReply().catch(() => {});

  const { api } = await import('../lib/api.js');
  const { buildPlayersEmbed } = await import('../handlers/embedBuilder.js');

  const servers = await api.getServers();
  const allPlayers = await api.getOnlinePlayers();
  const embed = buildPlayersEmbed(allPlayers, servers);
  await interaction.editReply({ embeds: [embed] }).catch(() => {});
}

// ─── /health ───────────────────────────────────────────────────────────────────

async function handleHealth(interaction: AnyInteraction): Promise<void> {
  await interaction.deferReply().catch(() => {});

  const serverName: string | null = interaction.options.getString('server');
  const { api } = await import('../lib/api.js');
  const { buildServerHealthEmbed } = await import('../handlers/embedBuilder.js');

  const servers = await api.getServers();
  const targetServer = serverName
    ? servers.find((s) => s.name.toLowerCase() === serverName.toLowerCase())
    : servers[0];

  if (!targetServer) {
    await interaction.editReply({
      content: `Server "${serverName ?? 'any'}" not found. Use /status to see available servers.`,
    }).catch(() => {});
    return;
  }

  const health = await api.getHealth(targetServer.id);
  const latest = health.sort(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (a: any, b: any) => new Date(b.recordedAt).getTime() - new Date(a.recordedAt).getTime()
  )[0] ?? null;

  const embed = buildServerHealthEmbed(targetServer, latest);
  await interaction.editReply({ embeds: [embed] }).catch(() => {});
}

// ─── /status ──────────────────────────────────────────────────────────────────

async function handleStatus(interaction: AnyInteraction): Promise<void> {
  await interaction.deferReply().catch(() => {});

  const { api } = await import('../lib/api.js');
  const { buildStatusEmbed } = await import('../handlers/embedBuilder.js');

  const servers = await api.getServers();
  const health = await api.getHealth();
  const embed = buildStatusEmbed(servers, health);
  await interaction.editReply({ embeds: [embed] }).catch(() => {});
}

// ─── /alerts ──────────────────────────────────────────────────────────────────

async function handleAlerts(interaction: AnyInteraction): Promise<void> {
  await interaction.deferReply().catch(() => {});

  const count: number = interaction.options.getInteger('count') ?? 5;
  const { api } = await import('../lib/api.js');
  const { buildAlertsEmbed } = await import('../handlers/embedBuilder.js');

  const alerts = await api.getAlerts();
  const embed = buildAlertsEmbed(alerts.slice(0, count));
  await interaction.editReply({ embeds: [embed] }).catch(() => {});
}

// ─── /punish ──────────────────────────────────────────────────────────────────

async function handlePunish(interaction: AnyInteraction): Promise<void> {
  await interaction.deferReply().catch(() => {});

  const query: string = interaction.options.getString('player', true);
  const { api } = await import('../lib/api.js');
  const { buildPunishmentEmbed } = await import('../handlers/embedBuilder.js');

  const player = await api.searchPlayer(query);

  if (!player) {
    await interaction.editReply({
      content: `Player "${query}" not found. Check the username or UUID and try again.`,
    }).catch(() => {});
    return;
  }

  const history = await api.getPlayerHistory(player.id);
  const embed = buildPunishmentEmbed(player.username, history as unknown[]);
  await interaction.editReply({ embeds: [embed] }).catch(() => {});
}

// ─── /link ────────────────────────────────────────────────────────────────────

async function handleLink(interaction: AnyInteraction): Promise<void> {
  await interaction.reply({
    content:
      '**Link your Minecraft account**\n\n' +
      '1. Join your Minecraft server\n' +
      '2. Run `/mtlink` in-game to get your verification code\n' +
      '3. Visit the MineTox dashboard to complete linking\n\n' +
      'Once linked, you can use `/punish` and other player-specific commands.',
    ephemeral: true,
  }).catch(() => {});
}
