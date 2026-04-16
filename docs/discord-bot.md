# Discord Bot

The MineStaffing Discord bot connects your Minecraft servers to Discord, letting staff check server status without leaving Discord.

## Features

- **6 slash commands** for real-time data lookup
- **Automatic server status posts** to a configured channel on a schedule
- **Rich embeds** with color-coded status indicators
- **Thread-safe** — handles concurrent requests gracefully
- **Zero database** — reads data directly from the dashboard REST API

## Setup

### 1. Create a Discord Application

1. Go to [https://discord.com/developers/applications](https://discord.com/developers/applications)
2. Click **New Application** → name it (e.g. "MineTox Bot")
3. Go to the **Bot** section → click **Reset Token** → copy the token
4. Go to **OAuth2 → URL Generator**
   - Check scopes: `bot`, `applications.commands`
   - Check permissions: `Send Messages`, `Use Slash Commands`, `Embed Links`
   - Copy the generated URL and open it in your browser to invite the bot

### 2. Install and Configure

```bash
cd discord-bot
npm install
cp .env.example .env
```

Edit `.env`:

```env
DISCORD_BOT_TOKEN=your_bot_token_here
DISCORD_APPLICATION_ID=your_application_id_here
DISCORD_PUBLIC_KEY=your_public_key_here

# Dashboard URL (the bot calls the dashboard API)
DASHBOARD_API_URL=http://localhost:3000

# Optional: Channel for auto status posts
LOG_CHANNEL_ID=123456789012345678

# Optional: Channel for alerts
ALERT_CHANNEL_ID=123456789012345678

# Optional: Staff Discord role ID (for permission checks)
STAFF_ROLE_ID=123456789012345678

# How often to post stats (milliseconds, default 5 minutes)
STATS_INTERVAL_MS=300000
```

### 3. Register Slash Commands

Slash commands must be registered with Discord before they appear. Run this **once** after setting up:

```bash
npm run register
```

You should see output like:
```
[INF] Registering slash commands...
[INF] Registered 6 global commands.
```

Commands will appear in Discord within a few minutes (up to 1 hour for global commands).

### 4. Start the Bot

```bash
npm run dev
```

You should see:
```
[INF] MineTox Discord Bot starting...
[INF] Bot ready: MineToxBot#1234
[INF] Guilds: 1
[INF] Slash commands are registered and ready to use.
```

## Commands

All commands are **slash commands** — type `/` in any Discord channel where the bot can see.

### `/players`

List all online players across your servers, optionally filtered by server name.

```
/players server:Survival
```

**Response:** Embed listing all online players, grouped by server.

---

### `/health`

Check the current health of a specific server or all servers.

```
/health server:Survival
/health
```

**Response:** Rich embed showing:
- TPS with color indicator (🟢 good / 🟡 warning / 🔴 critical)
- Memory usage (used / max)
- Online player count
- Server type and host

---

### `/status`

Quick overview of all connected servers.

```
/status
```

**Response:** Embed listing every server with status, player count, and TPS.

---

### `/alerts`

Show recent alerts from the dashboard.

```
/alerts count:10
/alerts
```

**Response:** Embed with up to 10 recent alerts, color-coded by type:
- 🔴 TPS Drop
- ⚫ Server Offline
- 🟢 Server Online
- 🚩 High Flag Volume
- 📋 Custom

---

### `/punish`

Look up a player's punishment history.

```
/punish player:Dream
/punish player:aaaaaaaa-0000-4000-0000-000000000004
```

**Response:** Embed listing all punishments for the player (bans, mutes, kicks, warnings), with status (active, expired, revoked).

---

### `/link`

Instructions for linking a Minecraft account to Discord.

```
/link
```

**Response:** Ephemeral message (only visible to the user) with step-by-step linking instructions.

---

## Automatic Status Posting

The bot can automatically post server status updates to a Discord channel on a schedule.

Configure in `.env`:

```env
LOG_CHANNEL_ID=123456789012345678   # Channel where stats are posted
STATS_INTERVAL_MS=300000            # How often (ms), default 5 minutes
```

The bot will post a status embed every 5 minutes (or your configured interval) showing all servers and their current TPS/player counts.

## Permissions

By default, anyone can use all commands. To restrict commands to staff only:

1. Set `STAFF_ROLE_ID` in `.env` to your staff Discord role ID
2. In Discord, go to Server Settings → Integrations → Bot
3. Edit the `/punish` command → Set to "Staff Role" required

## Environment Variables Reference

| Variable | Required | Description |
|----------|----------|-------------|
| `DISCORD_BOT_TOKEN` | Yes | Your bot token from the Discord Developer Portal |
| `DISCORD_APPLICATION_ID` | Yes | Your application ID |
| `DISCORD_PUBLIC_KEY` | Yes | Your public key (for verification) |
| `DASHBOARD_API_URL` | No | Dashboard URL (default: `http://localhost:3000`) |
| `LOG_CHANNEL_ID` | No | Channel for auto stats posting |
| `ALERT_CHANNEL_ID` | No | Channel for alerts |
| `STAFF_ROLE_ID` | No | Discord role for staff-only commands |
| `OWNER_ID` | No | Discord user ID with full bot access |
| `STATS_INTERVAL_MS` | No | Stats post interval in ms (default: 300000 = 5min) |

## Troubleshooting

### Commands don't appear

- Wait up to 1 hour for global command propagation, or use a **Guild command** for instant results
- Re-run `npm run register` after changing command definitions

### Bot is online but commands don't work

- Check the bot has permission to read and send messages in the channel
- Make sure the dashboard is running (`http://localhost:3000/api/health` should return JSON)
- Check the terminal for error logs from the bot

### "Failed to connect to dashboard API"

The bot can't reach the dashboard. Make sure:
- The dashboard is running
- `DASHBOARD_API_URL` points to the correct address
- If running locally, your Discord bot and dashboard are on the same network (or use a public URL)

### Status posts aren't appearing

- Check `LOG_CHANNEL_ID` is set to a valid channel ID
- Right-click the channel in Discord → "Copy Channel ID" (Developer Mode must be on)
