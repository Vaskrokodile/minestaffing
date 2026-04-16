# Minecraft Plugin

The MineTox plugin connects your Minecraft server to the dashboard, sending real-time health data, player activity, and moderation events.

## Requirements

- **Minecraft server** running Paper, Spigot, Purpur, Folia, or compatible forks
- **Java 17+** (required by the plugin)
- A **dashboard** running and accessible from your server
- **LuckPerms** (optional, for automatic staff group detection)

## Supported Server Software

The plugin is built against the Paper API and supports:

| Software | Compatible | Notes |
|---------|------------|-------|
| Paper 1.20+ | ✅ Yes | Recommended |
| Spigot 1.20+ | ✅ Yes | May need to compile against Paper |
| Purpur 1.20+ | ✅ Yes | Fully compatible |
| Folia 1.20+ | ✅ Yes | Fully compatible |
| BungeeCord/Waterfall | ⚠️ Partial | Only basic ping features |
| Velocity | ⚠️ Partial | Only basic ping features |

## Installation

### Step 1 — Build the Plugin

```bash
cd minecraft-plugin

# If you don't have the Gradle wrapper, download it:
curl -sL https://services.gradle.org/distributions/gradle-8.5-bin.zip -o gradle.zip
unzip gradle.zip
./gradle-8.5/bin/gradle shadowJar

# Or using the existing setup (if gradlew exists):
./gradlew shadowJar
```

The built JAR will be at `build/libs/MineTox-1.0.0.jar`.

### Step 2 — Install on Your Server

1. Copy `MineTox-1.0.0.jar` to your server's `plugins/` folder
2. Restart your server
3. A default `plugins/MineTox/config.yml` will be created

### Step 3 — Configure

Edit `plugins/MineTox/config.yml`:

```yaml
# Dashboard URL (must be accessible from your Minecraft server)
api-url: 'http://localhost:3000'

# API key from Dashboard → Settings → API Keys
api-key: 'mtx_YOUR_KEY_HERE'

# Heartbeat interval in seconds (how often to send server data)
heartbeat-interval-seconds: 60

# Batch size — number of events to send in one request
batch-size: 50

# Set to true for verbose logging
debug: false

logging:
  chat: true
  commands: true
  punishments: true
  staff-duty: true
```

### Step 4 — Get an API Key

1. Open the dashboard at `http://localhost:3000`
2. Go to **Settings → API Keys**
3. Click **Create Key** and give it a name (e.g., "Survival Server")
4. Copy the generated key
5. Paste it into `config.yml` as `api-key:`

### Step 5 — Restart and Verify

```
/reload confirm    # or restart the server
/minetox status   # should show API connected
```

You should see log messages like:
```
[MineTox] MineTox plugin enabled! Connected to: http://localhost:3000
[MineTox] API connection verified successfully.
```

## In-Game Commands

| Command | Permission | Description |
|---------|------------|-------------|
| `/minetox status` | `minetox.admin` | Check plugin status and API connection |
| `/minetox reload` | `minetox.admin` | Reload configuration from `config.yml` |
| `/minetox flush` | `minetox.admin` | Immediately flush all pending events to the dashboard |
| `/mtlink` | `minetox.link` | Generate a Discord linking code |
| `/mtlink <code>` | `minetox.link` | Verify a Discord linking code |

## Permissions

| Permission | Description | Default |
|-----------|-------------|---------|
| `minetox.*` | All permissions | OP |
| `minetox.admin` | Admin commands (status, reload, flush) | OP |
| `minetox.link` | Discord account linking | Everyone |
| `minetox.staff` | Staff duty tracking | OP |

## What Data Is Sent

The plugin sends the following data to your dashboard:

### Heartbeat (every 60 seconds)
- Server name, type, and version
- TPS (ticks per second)
- Memory usage (used / max)
- Online player count
- List of online players (UUID, username, IP)
- List of online staff (UUID, username, LuckPerms group)

### Events (batched, sent when batch is full)
- **Chat messages** — when a player sends a chat message
- **Commands** — when a player runs any command (excludes `/msg`, `/w`, `/r`, `/tell`, `/party`)
- **Punishments** — when a player is kicked or banned
- **Session login/logout** — when a player joins or leaves
- **Staff duty login/logout** — when a staff member joins or leaves

## Event Batching

The plugin uses **event batching** to avoid flooding your API:

- Events are collected in a queue (max 50 events by default)
- When the queue is full, all events are sent in one API request
- On server shutdown, all remaining events are flushed automatically
- Use `/minetox flush` to manually trigger a flush

This means you may see a slight delay (up to 50 events) before chat logs appear in the dashboard.

## LuckPerms Integration

The plugin automatically detects **LuckPerms** and reads the player's primary group for staff tracking.

Staff are detected by permission nodes configured in `config.yml`:

```yaml
staff-permissions:
  - 'minetox.staff'
  - 'minetox.mod'
  - 'minetox.admin'
  - 'minetox.helper'
```

If LuckPerms is not installed, all players with any of these permission nodes are treated as staff.

## Punishment Plugin Hooks

The plugin listens to `PlayerKickEvent` for kicks. For full ban/mute tracking from plugins like LiteBans or AdvancedBan, you can call the hook directly from those plugins:

```java
// Example: Hook from LiteBans
public class LiteBansHook {
    public void onBan(Player player, String reason) {
        MineToxPlugin.getInstance().getEventQueue().add(
            DashboardApiClient.Event.punishment(
                player.getUniqueId().toString(),
                player.getName(),
                server.getName(),
                staffUuid, staffName,
                "BAN", reason, null,
                "litebans", sourceId
            )
        );
    }
}
```

## Troubleshooting

### Plugin not loading

```
[ERROR] Could not load 'plugins/MineTox-1.0.0.jar'
```

- Make sure your server is running **Java 17+**
- Make sure your server software is Paper/Spigot/Purpur 1.20+
- Check `server.log` for any Java errors on startup

### "Failed to connect to dashboard API"

- Verify `api-url` in `config.yml` is reachable from your Minecraft server
- If the dashboard is on the same machine, try `http://host.docker.internal:3000`
- If behind a reverse proxy, make sure the API endpoint is accessible
- Check your dashboard is running (`curl http://localhost:3000/api/health`)
- Enable `debug: true` in `config.yml` for detailed logs

### No chat/command logs appearing

- Make sure the player sending messages has `minetox.staff` or is not exempt
- Check `logging.chat` and `logging.commands` are `true` in `config.yml`
- Use `/minetox flush` to immediately send any queued events

### TPS showing as N/A

- Paper servers expose TPS directly
- Spigot servers use tick time fallback
- Make sure the server has been running for at least 1 minute for accurate readings
