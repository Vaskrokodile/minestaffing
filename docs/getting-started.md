# Getting Started

This guide will walk you through setting up MineStaffing from scratch.

## Prerequisites

- **Node.js** 20 or higher — [Download](https://nodejs.org/)
- **Java Development Kit (JDK)** 17 or higher — [Download](https://adoptium.net/) (for Minecraft plugin)
- **Git** — [Download](https://git-scm.com/)
- A **Discord bot token** from the [Discord Developer Portal](https://discord.com/developers/applications) (for the bot)

## Step 1 — Clone and Install

```bash
git clone https://github.com/minestaffing/minestaffing.git
cd minestaffing
```

## Step 2 — Set Up the Dashboard

The dashboard is a Next.js application that powers the web UI and API.

```bash
cd dashboard

# Install dependencies
npm install

# Copy the environment template and fill in your values
cp .env.example .env

# Edit .env and set:
#   NEXTAUTH_SECRET=<generate with: openssl rand -base64 32>

# Create the database schema
npx prisma db push

# Seed with demo data
npm run seed

# Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

> **Default login:** `admin@example.com` / `changeme`
>
> ⚠️ Change this password immediately in production by visiting your profile settings.

## Step 3 — Connect a Minecraft Server (Optional)

If you want real data flowing into the dashboard, install the Minecraft plugin on your server.

See [docs/minecraft-plugin.md](minecraft-plugin.md) for full installation instructions.

In short:

1. Build the plugin: `cd minecraft-plugin && ./gradlew shadowJar`
2. Copy `build/libs/MineTox-1.0.0.jar` to your server's `plugins/` folder
3. Restart your server
4. Edit `plugins/MineTox/config.yml` with the API key from the dashboard
5. Run `/minetox status` to verify the connection

## Step 4 — Set Up the Discord Bot (Optional)

The Discord bot lets staff check server status, player counts, and alerts directly from Discord.

See [docs/discord-bot.md](discord-bot.md) for full setup instructions.

In short:

```bash
cd discord-bot

# Install dependencies
npm install

# Create a bot at https://discord.com/developers/applications
# Copy the bot token

cp .env.example .env
# Edit .env and set:
#   DISCORD_BOT_TOKEN=<your bot token>
#   DISCORD_APPLICATION_ID=<from the Discord Developer Portal>
#   DISCORD_PUBLIC_KEY=<from the Discord Developer Portal>

# Register slash commands with Discord (do this once)
npm run register

# Start the bot
npm run dev
```

Add the bot to your Discord server using the OAuth2 URL from the Discord Developer Portal.

## What Now?

Once everything is set up, visit the dashboard to explore:

- **Overview** — Real-time server stats
- **Players** — Browse and search players
- **Punishments** — Issue and manage bans, mutes, kicks
- **Chat & Commands** — Searchable logs of all player activity
- **Health** — Server performance charts
- **Alerts** — Recent warnings and notifications
- **Settings** — Manage API keys, team members, and plan

## Troubleshooting

### Dashboard won't start

```bash
# Make sure Node.js is v20+
node --version

# Re-run Prisma
npx prisma db push

# Check for TypeScript errors
npm run lint
```

### Minecraft plugin not connecting

- Make sure the `api-url` in `config.yml` points to the correct dashboard URL
- Check the `api-key` matches the one shown in the dashboard
- Look at the server console for "MineTox" log messages
- Enable `debug: true` in `config.yml` for verbose logging

### Discord bot won't start

- Verify `DISCORD_BOT_TOKEN` is correct (not the app secret)
- Make sure you've invited the bot to your server
- Run `npm run register` after getting a new bot token

### No data showing in the dashboard

The dashboard works fully with **mock data** by default, so you can explore all features without connecting anything. To get real data:

1. Create an API key in Dashboard → Settings → API Keys
2. Install the Minecraft plugin on your server
3. Add the API key to the plugin's `config.yml`
4. Restart your server and check `/minetox status`

## Next Steps

- [Dashboard Guide](dashboard.md) — Learn all dashboard features
- [Minecraft Plugin](minecraft-plugin.md) — Full plugin configuration
- [Discord Bot](discord-bot.md) — Bot commands and setup
- [Deployment](deployment.md) — Host MineStaffing in production
