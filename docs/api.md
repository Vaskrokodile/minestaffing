# API Reference

The MineTox API is a REST API used by the Minecraft plugin and Discord bot to read and write dashboard data.

> All endpoints require an `X-API-Key` header with a valid API key from the dashboard (Settings → API Keys).

## Base URL

```
http://localhost:3000/api
```

## Endpoints

### Plugin Endpoints

These are used by the Minecraft plugin.

#### `POST /api/plugin` — Heartbeat

Sends server health data. Called by the Minecraft plugin every 60 seconds.

**Request body:**
```json
{
  "serverName": "Survival",
  "serverType": "PAPER",
  "tps": 19.8,
  "memoryUsed": 4096,
  "memoryMax": 8192,
  "playerCount": 24,
  "players": [
    { "uuid": "...", "username": "Steve", "ip": "1.2.3.4" }
  ],
  "staff": [
    { "uuid": "...", "username": "Notch", "luckPermsGroup": "admin", "isAfk": false }
  ]
}
```

**Response:** `{ "success": true, "serverId": "srv-xxx" }`

---

#### `PUT /api/plugin` — Event Batch

Sends a batch of events (chat, commands, punishments, etc.).

**Request body:**
```json
{
  "events": [
    {
      "type": "CHAT",
      "data": {
        "playerUuid": "...",
        "playerUsername": "Steve",
        "message": "hello world",
        "isCancelled": false
      }
    },
    {
      "type": "COMMAND",
      "data": {
        "playerUuid": "...",
        "playerUsername": "Steve",
        "command": "/spawn",
        "isCancelled": false
      }
    },
    {
      "type": "PUNISHMENT",
      "data": {
        "playerUuid": "...",
        "playerUsername": "Griefer",
        "serverName": "Survival",
        "staffUuid": "...",
        "staffUsername": "Notch",
        "punishmentType": "BAN",
        "reason": "Griefing",
        "duration": null,
        "source": "dashboard"
      }
    }
  ]
}
```

**Response:** `{ "success": true, "processed": 3 }`

**Event types:**

| Type | Description | Extra data |
|------|-------------|------------|
| `CHAT` | Player chat message | `message`, `isCancelled` |
| `COMMAND` | Player command | `command`, `isCancelled` |
| `PUNISHMENT` | Ban/mute/kick/warning | `punishmentType`, `reason`, `duration`, `source` |
| `ANTICHEAT_FLAG` | Anti-cheat flag | `engine`, `checkName`, `violationLevel`, `details` |
| `SESSION_LOGIN` | Player join | `ip` |
| `SESSION_LOGOUT` | Player quit | — |
| `STAFF_LOGIN` | Staff join | `luckPermsGroup` |
| `STAFF_LOGOUT` | Staff quit | — |
| `BLOCK_ACTIVITY` | CoreProtect block event | `action`, `blockType`, `x`, `y`, `z`, `world` |

---

### Data Endpoints

These are used by the Discord bot and external integrations.

#### `GET /api/servers`

Get all servers for the authenticated tenant.

**Response:**
```json
[
  {
    "id": "srv-1",
    "name": "Survival",
    "serverType": "PAPER",
    "isOnline": true,
    "lastHeartbeat": "2025-01-15T10:30:00Z",
    "host": "play.example.com",
    "port": 25565
  }
]
```

---

#### `GET /api/players`

Get all players. Optional query: `?online=true` for online players only.

**Response:** Array of player objects.

---

#### `GET /api/players/[id]`

Get a specific player's full history including punishments and chat logs.

---

#### `GET /api/health`

Get server health records. Optional: `?serverId=srv-1` to filter.

**Response:**
```json
[
  {
    "id": "health-1",
    "serverId": "srv-1",
    "tps": 19.7,
    "memoryUsed": 4096,
    "memoryMax": 8192,
    "playerCount": 24,
    "recordedAt": "2025-01-15T10:30:00Z"
  }
]
```

---

#### `GET /api/alerts`

Get alerts. Optional: `?unread=true` for unread only.

---

#### `GET /api/punishments`

Get punishments. Filter options: `?type=BAN`, `?status=active`, `?playerId=xxx`.

---

#### `GET /api/staff`

Get all staff members with online status and performance scores.

---

#### `GET /api/chat`

Get chat logs. Filter options: `?playerId=xxx`, `?serverId=srv-1`, `?limit=100`.

---

#### `GET /api/commands`

Get command logs. Filter options: `?playerId=xxx`, `?serverId=srv-1`, `?limit=100`.

---

## Authentication

### API Key (for Minecraft Plugin)

Include your API key in the request header:

```
X-API-Key: mtx_your_api_key_here
```

API keys are scoped to a tenant and can be created/revoked from the dashboard.

### Bot Request Header

The Discord bot identifies itself with:

```
X-Bot-Request: true
```

This header is used by the API to allow bot requests without a full API key, trusting the internal network.

## Rate Limits

- **Plugin heartbeat:** No limit (but keep it to 1 request per minute per server)
- **Plugin events:** No limit (batching handles efficiency)
- **Bot data reads:** 10 requests per 10 seconds per bot instance

## Errors

All errors return a standard JSON format:

```json
{
  "error": "Invalid API key"
}
```

| HTTP Status | Meaning |
|-------------|---------|
| `401` | Invalid or missing API key |
| `400` | Malformed request body |
| `404` | Resource not found |
| `500` | Internal server error |
