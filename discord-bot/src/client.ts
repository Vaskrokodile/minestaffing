// Discord.js client setup and command registry

import { Client, Collection, GatewayIntentBits, SlashCommandBuilder } from 'discord.js';

export const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

export const commands = new Collection<string, SlashCommandBuilder>();

// Register a command builder
export function registerCommand(cmd: SlashCommandBuilder): void {
  commands.set(cmd.name, cmd);
}
