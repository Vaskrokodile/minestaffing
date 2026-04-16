# Configuration Reference

All configuration options for MineStaffing components.

## Dashboard (.env)

```env
# Required ─────────────────────────────────────────────────────────────────────

# Secret for NextAuth sessions (generate with: openssl rand -base64 32)
NEXTAUTH_SECRET=your-secret-here

# Public URL of the dashboard (no trailing slash)
NEXTAUTH_URL=http://localhost:3000

# ─── Database ─────────────────────────────────────────────────────────────────

# SQLite (default, no setup needed)
DATABASE_URL="file:./prisma/dev.db"

# PostgreSQL (recommended for production)
# DATABASE_URL="postgresql://user:password@localhost:5432/minetox"

# ─── Optional: Supabase ────────────────────────────────────────────────────────

# Only needed if using Supabase for auth or storage
# NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
# NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

## Dashboard API Keys

API keys are managed through the dashboard UI:

1. Go to **Settings → API Keys**
2. Click **Create Key**
3. Give it a descriptive name (e.g., "Survival Server", "Skyblock Server")
4. Copy the key — it's only shown once
5. Use the key in your Minecraft plugin's `config.yml`

Each API key is tied to one tenant and one server (best practice: one key per Minecraft server).

## Minecraft Plugin (config.yml)

```yaml
# Dashboard connection
api-url: 'http://localhost:3000'    # Dashboard URL (no trailing slash)
api-key: 'mtx_...'                 # From dashboard Settings → API Keys

# Data collection
heartbeat-interval-seconds: 60     # How often to send server health data
batch-size: 50                    # Events per batch (send when queue fills)

# Debug mode
debug: false                      # Set true for verbose logging

# Event logging (what to track)
logging:
  chat: true                      # Log player chat messages
  commands: true                  # Log player commands
  punishments: true                 # Log kicks/bans
  staff-duty: true                # Log staff login/logout

# Staff detection (permission nodes)
staff-permissions:
  - 'minetox.staff'
  - 'minetox.mod'
  - 'minetox.admin'
  - 'minetox.helper'
```

### Heartbeat Interval

| Value | Description |
|-------|-------------|
| `30` | Very responsive, more API calls |
| `60` | Balanced (recommended) |
| `120` | Less API load, slower updates |
| `300` | Minimal, for large networks |

### Batch Size

| Value | Description |
|-------|-------------|
| `10` | More responsive, more API calls |
| `50` | Balanced (recommended) |
| `100` | Fewer API calls, higher data loss on crash |

### Staff Permission Nodes

The plugin checks if a player has ANY of these permission nodes to determine if they are staff. Players with these permissions will have their login/logout tracked as staff duty sessions.

## Discord Bot (.env)

```env
# Required ─────────────────────────────────────────────────────────────────────

# From Discord Developer Portal → Bot → Token
DISCORD_BOT_TOKEN=your_bot_token

# From Discord Developer Portal → General Information → Application ID
DISCORD_APPLICATION_ID=123456789012345678

# From Discord Developer Portal → General Information → Public Key
DISCORD_PUBLIC_KEY=your_public_key

# ─── Dashboard ───────────────────────────────────────────────────────────────

# The URL the bot calls to fetch data (no trailing slash)
DASHBOARD_API_URL=http://localhost:3000

# ─── Channels ────────────────────────────────────────────────────────────────

# Channel ID for automatic server status posts (right-click channel → Copy ID)
LOG_CHANNEL_ID=123456789012345678

# Channel ID for alerts
ALERT_CHANNEL_ID=123456789012345678

# ─── Permissions ──────────────────────────────────────────────────────────────

# Discord role ID for staff (used in permission checks)
STAFF_ROLE_ID=123456789012345678

# Your Discord user ID (full bot access)
OWNER_ID=123456789012345678

# ─── Behavior ────────────────────────────────────────────────────────────────

# How often to post stats to LOG_CHANNEL_ID (milliseconds)
# 300000 = 5 minutes, 600000 = 10 minutes, 900000 = 15 minutes
STATS_INTERVAL_MS=300000
```

## Prisma Schema Notes

The database schema is defined in `dashboard/prisma/schema.prisma`. The database is automatically created when you run:

```bash
cd dashboard
npx prisma db push
```

To use PostgreSQL instead of SQLite:

1. Update `DATABASE_URL` in `.env`
2. Update `schema.prisma` datasource block:
   ```prisma
   datasource db {
     provider = "postgresql"
     url      = env("DATABASE_URL")
   }
   ```
3. Run `npx prisma db push` again

## NextAuth Configuration

Currently using **credentials provider** (email + password). To add OAuth providers:

```typescript
// dashboard/src/lib/auth.ts
providers: [
  CredentialsProvider({ ... }),
  // Add OAuth:
  DiscordProvider({
    clientId: process.env.DISCORD_CLIENT_ID!,
    clientSecret: process.env.DISCORD_CLIENT_SECRET!,
  }),
  // Or:
  GitHubProvider({
    clientId: process.env.GITHUB_CLIENT_ID!,
    clientSecret: process.env.GITHUB_CLIENT_SECRET!,
  }),
]
```
