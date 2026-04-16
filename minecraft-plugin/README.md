# MineTox Minecraft Plugin

A Paper/Spigot plugin that connects your Minecraft server to the MineTox dashboard.

## Features
- Real-time server health monitoring (TPS, memory, player count)
- Player join/leave logging with session tracking
- Chat and command logging with cancellation support
- Punishment event tracking (bans, mutes, kicks, warnings)
- Anti-cheat flag ingestion
- Staff duty session tracking
- Account linking (Discord ↔ Minecraft)
- CoreProtect block activity logging

## Requirements
- Paper or Spigot 1.20+
- Java 17+
- HTTP client (built-in or custom)

## Setup

### 1. Build the plugin
```bash
./gradlew build
# Output: build/libs/monetox-plugin.jar
```

### 2. Install on your server
```bash
cp build/libs/monetox-plugin.jar /path/to/your/server/plugins/
# OR use the pre-built JAR
```

### 3. Configure
Edit `plugins/monetox/config.yml`:
```yaml
api-url: "http://localhost:3000/api"
api-key: "your-api-key-here"  # Get this from the MineTox dashboard
heartbeat-interval-seconds: 60  # How often to send health data
debug: false
```

### 4. Restart your server
The plugin will automatically register its API key with the dashboard on first startup.

## API Endpoints Used

| Method | Path | Purpose |
|--------|------|---------|
| POST | /api/plugin | Heartbeat: health, players, staff |
| PUT | /api/plugin | Events: chat, commands, punishments, flags |

## Events Sent

| Event Type | Trigger |
|------------|---------|
| CHAT | Every chat message |
| COMMAND | Every command executed |
| PUNISHMENT | Ban, mute, kick, warning |
| ANTICHEAT_FLAG | Anti-cheat detection hit |
| SESSION_LOGIN | Player joins |
| SESSION_LOGOUT | Player leaves |
| STAFF_LOGIN | Staff member comes online |
| STAFF_LOGOUT | Staff member goes offline |
| BLOCK_ACTIVITY | CoreProtect block event |

## Permissions
- `minetox.link` — Link Discord account
- `minetox.admin` — Reload plugin config

## Building
```bash
# Requires Gradle 8+
./gradlew build
```
