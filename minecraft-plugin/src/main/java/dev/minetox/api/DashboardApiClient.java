package dev.minetox.api;

import com.google.gson.Gson;
import com.google.gson.JsonObject;
import dev.minetox.MineToxPlugin;
import org.bukkit.Bukkit;
import org.bukkit.entity.Player;
import org.bukkit.scheduler.BukkitRunnable;

import java.io.IOException;
import java.io.OutputStreamWriter;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.Collection;
import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.CompletableFuture;
import java.util.logging.Level;

/**
 * HTTP client for communicating with the MineTox dashboard API.
 * All network calls are run asynchronously on the server thread pool.
 */
public class DashboardApiClient {

    private static final Gson GSON = new Gson();
    private static final int CONNECT_TIMEOUT_MS = 5000;
    private static final int READ_TIMEOUT_MS = 10000;

    private String apiUrl;
    private String apiKey;

    public DashboardApiClient(String apiUrl, String apiKey) {
        this.apiUrl = apiUrl.endsWith("/") ? apiUrl : apiUrl + "/";
        this.apiKey = apiKey;
    }

    public void updateConfig(String apiUrl, String apiKey) {
        this.apiUrl = apiUrl.endsWith("/") ? apiUrl : apiUrl + "/";
        this.apiKey = apiKey;
    }

    /**
     * Send a heartbeat with current server health data.
     */
    public void sendHeartbeat(HeartbeatData data) {
        postAsync("plugin", data);
    }

    /**
     * Send a batch of events (chat, commands, punishments, etc.)
     */
    public void sendEvents(EventBatch batch) {
        putAsync("plugin", batch);
    }

    /**
     * Test the API connection.
     */
    public boolean testConnection() {
        try {
            HttpURLConnection conn = openConnection(apiUrl + "plugin", "POST");
            conn.setRequestProperty("X-API-Key", apiKey);
            conn.setRequestProperty("Content-Type", "application/json");
            writeBody(conn, GSON.toJson(new HeartbeatData()));

            int code = conn.getResponseCode();
            return code >= 200 && code < 300;
        } catch (IOException e) {
            MineToxPlugin.getInstance().getLogger().warning("API connection test failed: " + e.getMessage());
            return false;
        }
    }

    /**
     * Get a verification code for Discord linking.
     */
    public CompletableFuture<String> getLinkCode(String discordId) {
        CompletableFuture<String> future = new CompletableFuture<>();
        Map<String, Object> body = new HashMap<>();
        body.put("discordId", discordId);

        postAsyncRaw("discord/link", body, (success, response) -> {
            if (success) {
                try {
                    JsonObject json = GSON.fromJson(response, JsonObject.class);
                    future.complete(json.get("code").getAsString());
                } catch (Exception e) {
                    future.completeExceptionally(e);
                }
            } else {
                future.completeExceptionally(new IOException(response));
            }
        });
        return future;
    }

    // ─── Internal HTTP helpers ─────────────────────────────────────────────────

    private void postAsync(String path, Object body) {
        String json = GSON.toJson(body);
        Bukkit.getScheduler().runTaskAsynchronously(MineToxPlugin.getInstance(), () -> {
            try {
                HttpURLConnection conn = openConnection(apiUrl + path, "POST");
                writeBody(conn, json);
                int code = conn.getResponseCode();
                if (code >= 400) {
                    logError("POST", path, code, readResponse(conn));
                }
            } catch (IOException e) {
                if (isDebug()) {
                    MineToxPlugin.getInstance().getLogger().warning("POST failed for " + path + ": " + e.getMessage());
                }
            }
        });
    }

    private void putAsync(String path, Object body) {
        String json = GSON.toJson(body);
        Bukkit.getScheduler().runTaskAsynchronously(MineToxPlugin.getInstance(), () -> {
            try {
                HttpURLConnection conn = openConnection(apiUrl + path, "PUT");
                writeBody(conn, json);
                int code = conn.getResponseCode();
                if (code >= 400) {
                    logError("PUT", path, code, readResponse(conn));
                }
            } catch (IOException e) {
                if (isDebug()) {
                    MineToxPlugin.getInstance().getLogger().warning("PUT failed for " + path + ": " + e.getMessage());
                }
            }
        });
    }

    private void postAsyncRaw(String path, Map<String, Object> body, ApiCallback callback) {
        String json = GSON.toJson(body);
        Bukkit.getScheduler().runTaskAsynchronously(MineToxPlugin.getInstance(), () -> {
            try {
                HttpURLConnection conn = openConnection(apiUrl + path, "POST");
                writeBody(conn, json);
                int code = conn.getResponseCode();
                String response = readResponse(conn);
                callback.onResult(code >= 200 && code < 300, response);
            } catch (IOException e) {
                callback.onResult(false, e.getMessage());
            }
        });
    }

    private HttpURLConnection openConnection(String urlStr, String method) throws IOException {
        URL url = new URL(urlStr);
        HttpURLConnection conn = (HttpURLConnection) url.openConnection();
        conn.setRequestMethod(method);
        conn.setConnectTimeout(CONNECT_TIMEOUT_MS);
        conn.setReadTimeout(READ_TIMEOUT_MS);
        conn.setRequestProperty("X-API-Key", apiKey);
        conn.setRequestProperty("Content-Type", "application/json");
        conn.setDoOutput(true);
        return conn;
    }

    private void writeBody(HttpURLConnection conn, String json) throws IOException {
        try (OutputStreamWriter w = new OutputStreamWriter(conn.getOutputStream(), StandardCharsets.UTF_8)) {
            w.write(json);
            w.flush();
        }
    }

    private String readResponse(HttpURLConnection conn) {
        try (java.io.BufferedReader r = new java.io.BufferedReader(
                new java.io.InputStreamReader(
                    conn.getResponseCode() >= 400 ? conn.getErrorStream() : conn.getInputStream(),
                    StandardCharsets.UTF_8))) {
            StringBuilder sb = new StringBuilder();
            String line;
            while ((line = r.readLine()) != null) sb.append(line);
            return sb.toString();
        } catch (IOException e) {
            return "";
        }
    }

    private void logError(String method, String path, int code, String body) {
        MineToxPlugin.getInstance().getLogger().warning(
            method + " " + path + " returned " + code + ": " + body
        );
    }

    private boolean isDebug() {
        return MineToxPlugin.getInstance().getPluginConfig().isDebug();
    }

    // ─── Data classes ──────────────────────────────────────────────────────────

    public static class HeartbeatData {
        public String serverName;
        public String serverType;
        public double tps;
        public int memoryUsed;
        public int memoryMax;
        public int playerCount;
        public PlayerInfo[] players;
        public StaffInfo[] staff;

        public HeartbeatData() {}

        public HeartbeatData(Collection<? extends Player> players, StaffInfo[] staff, double tps,
                            int memoryUsed, int memoryMax, String serverName, String serverType) {
            this.serverName = serverName;
            this.serverType = serverType;
            this.tps = tps;
            this.memoryUsed = memoryUsed;
            this.memoryMax = memoryMax;
            this.playerCount = players.size();
            this.players = players.stream().map(PlayerInfo::from).toArray(PlayerInfo[]::new);
            this.staff = staff;
        }
    }

    public static class PlayerInfo {
        public String uuid;
        public String username;
        public String ip;

        public static PlayerInfo from(Player player) {
            PlayerInfo info = new PlayerInfo();
            info.uuid = player.getUniqueId().toString();
            info.username = player.getName();
            info.ip = player.getAddress() != null ? player.getAddress().getAddress().getHostAddress() : null;
            return info;
        }
    }

    public static class StaffInfo {
        public String uuid;
        public String username;
        public String luckPermsGroup;
        public boolean isAfk;
    }

    public static class EventBatch {
        public Event[] events;

        public EventBatch(Event[] events) {
            this.events = events;
        }
    }

    public static class Event {
        public String type;
        public Map<String, Object> data;

        public Event(String type, Map<String, Object> data) {
            this.type = type;
            this.data = data;
        }

        public static Event chat(String playerUuid, String playerUsername, String message, boolean cancelled) {
            Map<String, Object> d = new HashMap<>();
            d.put("playerUuid", playerUuid);
            d.put("playerUsername", playerUsername);
            d.put("message", message);
            d.put("isCancelled", cancelled);
            return new Event("CHAT", d);
        }

        public static Event command(String playerUuid, String playerUsername, String command, boolean cancelled) {
            Map<String, Object> d = new HashMap<>();
            d.put("playerUuid", playerUuid);
            d.put("playerUsername", playerUsername);
            d.put("command", command);
            d.put("isCancelled", cancelled);
            return new Event("COMMAND", d);
        }

        public static Event punishment(String playerUuid, String playerUsername, String serverName,
                                      String staffUuid, String staffUsername, String type,
                                      String reason, Integer duration, String source, String sourceId) {
            Map<String, Object> d = new HashMap<>();
            d.put("playerUuid", playerUuid);
            d.put("playerUsername", playerUsername);
            d.put("serverName", serverName);
            if (staffUuid != null) d.put("staffUuid", staffUuid);
            if (staffUsername != null) d.put("staffUsername", staffUsername);
            d.put("punishmentType", type);
            if (reason != null) d.put("reason", reason);
            if (duration != null) d.put("duration", duration);
            d.put("source", source);
            if (sourceId != null) d.put("sourceId", sourceId);
            return new Event("PUNISHMENT", d);
        }

        public static Event anticheatFlag(String playerUuid, String playerUsername, String serverName,
                                          String engine, String checkName, double vl, String details) {
            Map<String, Object> d = new HashMap<>();
            d.put("playerUuid", playerUuid);
            d.put("playerUsername", playerUsername);
            d.put("serverName", serverName);
            d.put("engine", engine);
            d.put("checkName", checkName);
            d.put("violationLevel", vl);
            if (details != null) d.put("details", details);
            return new Event("ANTICHEAT_FLAG", d);
        }

        public static Event sessionLogin(String playerUuid, String playerUsername, String ip) {
            Map<String, Object> d = new HashMap<>();
            d.put("playerUuid", playerUuid);
            d.put("playerUsername", playerUsername);
            d.put("ip", ip);
            return new Event("SESSION_LOGIN", d);
        }

        public static Event sessionLogout(String playerUuid) {
            Map<String, Object> d = new HashMap<>();
            d.put("playerUuid", playerUuid);
            return new Event("SESSION_LOGOUT", d);
        }

        public static Event staffLogin(String staffUuid, String staffUsername, String luckPermsGroup,
                                        String serverName) {
            Map<String, Object> d = new HashMap<>();
            d.put("staffUuid", staffUuid);
            d.put("staffUsername", staffUsername);
            d.put("luckPermsGroup", luckPermsGroup);
            d.put("serverName", serverName);
            return new Event("STAFF_LOGIN", d);
        }

        public static Event staffLogout(String staffUuid) {
            Map<String, Object> d = new HashMap<>();
            d.put("staffUuid", staffUuid);
            return new Event("STAFF_LOGOUT", d);
        }
    }

    @FunctionalInterface
    public interface ApiCallback {
        void onResult(boolean success, String response);
    }
}
