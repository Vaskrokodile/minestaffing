# MineStaffing

> A self-hosted Minecraft server management dashboard with Discord integration, real-time monitoring, and powerful moderation tools.

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16-black?style=flat-square&logo=next.js" alt="Next.js">
  <img src="https://img.shields.io/badge/Discord.js-14-blue?style=flat-square&logo=discord" alt="Discord.js">
  <img src="https://img.shields.io/badge/Minecraft-1.20-green?style=flat-square&logo=minecraft" alt="Minecraft">
  <img src="https://img.shields.io/badge/License-MIT-green?style=flat-square" alt="License">
</p>

---

## Features

### Dashboard
- **Multi-server monitoring** — Track TPS, memory usage, and player count across all your servers from one place
- **Real-time chat & command logs** — Searchable history of everything players say and do
- **Punishment management** — Bans, mutes, kicks, warnings with full audit trail
- **Staff activity tracking** — See who is online, AFK status, and performance scores
- **Server health charts** — TPS and memory graphs over time
- **Alert system** — Get notified of TPS drops, server offline events, and suspicious activity
- **Multi-tenant** — Manage multiple Minecraft networks from one dashboard

### Discord Bot
- **6 slash commands** — `/players`, `/health`, `/status`, `/alerts`, `/punish`, `/link`
- **Automatic status posts** — Periodic server status updates to a Discord channel
- **Real-time alerts** — Critical server events sent to your Discord
- **Player lookup** — Search players by name or UUID directly from Discord

### Minecraft Plugin
- **Zero-configuration** — Just drop the JAR and add your API key
- **Event batching** — Efficient batched API calls (no flooding your dashboard)
- **LuckPerms integration** — Automatic staff group detection
- **Punishment hooks** — Compatible with LiteBans, AdvancedBan, and more
- **Account linking** — Link Minecraft accounts to Discord

---

## Quick Start

### Prerequisites

- Node.js 20+
- npm or pnpm
- (Optional) A Minecraft server running Paper/Spigot/Purpur 1.20+

### 1. Start the Dashboard

```bash
cd dashboard
cp .env.example .env  # Fill in NEXTAUTH_SECRET (generate with: openssl rand -base64 32)
npm install
npx prisma db push    # Creates the SQLite database
npm run seed           # Seeds demo data
npm run dev            # Start at http://localhost:3000
```

Login with: `admin@example.com` / `changeme`
> ⚠️ Change this password immediately in production!

### 2. Connect Your Minecraft Server

```bash
cd minecraft-plugin
# Build with Gradle (see docs/minecraft-plugin.md for details)
# Drop the MineTox JAR into your server's plugins/ folder
# Edit plugins/MineTox/config.yml with your API key from the dashboard
/restart
```

### 3. Set Up the Discord Bot

```bash
cd discord-bot
cp .env.example .env  # Fill in DISCORD_BOT_TOKEN from Discord Developer Portal
npm install
npm run register     # Register slash commands (do once)
npm run dev           # Start the bot
```

---

## Project Structure

```
minestaffing/
├── dashboard/          # Next.js 16 dashboard (App Router)
│   ├── src/
│   │   ├── app/        # Next.js App Router pages
│   │   │   ├── (auth)/          # Login, register, invite pages
│   │   │   ├── (dashboard)/     # Dashboard pages
│   │   │   └── api/             # API routes (plugin data, auth, etc.)
│   │   ├── components/  # Reusable UI components
│   │   ├── contexts/    # React contexts (tenant, auth)
│   │   ├── hooks/       # Custom hooks
│   │   ├── lib/         # Utilities (prisma client, mock data, auth)
│   │   └── types/       # TypeScript type definitions
│   ├── prisma/          # Prisma schema and migrations
│   └── ...
├── discord-bot/        # Discord.js bot (TypeScript)
│   ├── src/
│   │   ├── commands/    # Slash command definitions
│   │   ├── events/      # Discord event handlers
│   │   ├── handlers/    # Embed builders, stats posting
│   │   └── lib/         # API client, config, logger
│   └── ...
├── minecraft-plugin/   # Paper/Spigot plugin (Java 17)
│   └── src/main/java/
│       ├── api/         # Dashboard API client, event queue
│       ├── commands/    # /minetox, /mtlink commands
│       ├── config/      # Configuration management
│       ├── listeners/   # Chat, command, punishment listeners
│       └── tasks/        # Heartbeat task
└── docs/               # Documentation (wiki)
```

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Dashboard | Next.js 16 (App Router), React 19, TypeScript |
| Styling | CSS Variables, Tailwind CSS (v4) |
| Database | SQLite (dev) / PostgreSQL (prod) via Prisma ORM |
| Auth | NextAuth.js v4 (credentials provider) |
| Discord | Discord.js v14 (TypeScript) |
| Minecraft | Java 17, Paper API, Gradle |

---

## Documentation

Full documentation is available in the [`docs/`](docs/) directory:

- [Getting Started](docs/getting-started.md) — Complete setup guide
- [Dashboard Guide](docs/dashboard.md) — How to use the web dashboard
- [Discord Bot](docs/discord-bot.md) — Bot setup and commands
- [Minecraft Plugin](docs/minecraft-plugin.md) — Server plugin installation and configuration
- [API Reference](docs/api.md) — REST API endpoints
- [Deployment](docs/deployment.md) — Production deployment guide
- [Configuration](docs/configuration.md) — All configuration options

> 💡 A browsable version of these docs is also available on the **GitHub Wiki** — click the "Wiki" tab at the top of the repo.

---

## Contributing

Contributions are welcome! Please see [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

---

## License

MIT License — see [LICENSE](LICENSE) for details.
