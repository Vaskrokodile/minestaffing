/**
 * One-time script to register slash commands.
 * Run with: npx tsx src/register-commands.ts
 *
 * Tip: Global commands take up to 1 hour to propagate.
 * For faster testing, use guild-specific commands instead.
 */
import 'dotenv/config';
import { REST } from 'discord.js';

const TOKEN = process.env.DISCORD_BOT_TOKEN!;
const APP_ID = process.env.DISCORD_APPLICATION_ID!;

const COMMANDS = [
  {
    name: 'players',
    description: 'List all online players across your Minecraft servers',
  },
  {
    name: 'health',
    description: 'Check server health — TPS, memory, and player count',
    options: [{ type: 3, name: 'server', description: 'Server name', required: false }],
  },
  {
    name: 'status',
    description: 'Check the status of all Minecraft servers',
  },
  {
    name: 'alerts',
    description: 'View recent server alerts and warnings',
    options: [{ type: 4, name: 'count', description: 'Number of alerts (default 5)', required: false }],
  },
  {
    name: 'punish',
    description: "Look up a player's punishment history",
    options: [{ type: 3, name: 'player', description: "Player username or UUID", required: true }],
  },
  {
    name: 'link',
    description: 'Link your Minecraft account to your Discord account',
    options: [{ type: 3, name: 'code', description: 'Verification code from the game', required: true }],
  },
];

async function register(): Promise<void> {
  const rest = new REST({ version: '10' }).setToken(TOKEN);

  // Global commands
  await rest.put(`/applications/${APP_ID}/commands`, { body: COMMANDS });
  console.log(`✅ Registered ${COMMANDS.length} global slash commands`);

  // Guild commands (instant, for testing)
  // Uncomment to register in a specific guild:
  // const GUILD_ID = process.env.TEST_GUILD_ID!;
  // await rest.put(`/applications/${APP_ID}/guilds/${GUILD_ID}/commands`, { body: COMMANDS });
  // console.log(`✅ Registered ${COMMANDS.length} guild-specific commands`);
}

register().catch((err) => {
  console.error('Registration failed:', err);
  process.exit(1);
});
