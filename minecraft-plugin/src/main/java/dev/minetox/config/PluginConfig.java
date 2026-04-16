package dev.minetox.config;

import dev.minetox.MineToxPlugin;
import org.bukkit.entity.Player;
import org.bukkit.configuration.file.FileConfiguration;
import org.jetbrains.annotations.Nullable;

import java.util.List;

public class PluginConfig {

    private final MineToxPlugin plugin;
    private String apiUrl;
    private String apiKey;
    private int heartbeatIntervalSeconds;
    private int batchSize;
    private boolean debug;
    private List<String> staffPermissions;
    private boolean logChat;
    private boolean logCommands;
    private boolean logPunishments;
    private boolean logStaffDuty;

    public PluginConfig(MineToxPlugin plugin) {
        this.plugin = plugin;
    }

    public void load() {
        FileConfiguration cfg = plugin.getConfig();

        apiUrl = cfg.getString("api-url", "http://localhost:3000/api");
        apiKey = cfg.getString("api-key", "");
        heartbeatIntervalSeconds = cfg.getInt("heartbeat-interval-seconds", 60);
        batchSize = cfg.getInt("batch-size", 50);
        debug = cfg.getBoolean("debug", false);

        staffPermissions = cfg.getStringList("staff-permissions");
        if (staffPermissions.isEmpty()) {
            staffPermissions = List.of(
                "minetox.staff",
                "minetox.mod",
                "minetox.admin"
            );
        }

        logChat = cfg.getBoolean("logging.chat", true);
        logCommands = cfg.getBoolean("logging.commands", true);
        logPunishments = cfg.getBoolean("logging.punishments", true);
        logStaffDuty = cfg.getBoolean("logging.staff-duty", true);

        // Set defaults
        cfg.addDefault("api-url", "http://localhost:3000/api");
        cfg.addDefault("heartbeat-interval-seconds", 60);
        cfg.addDefault("batch-size", 50);
        cfg.addDefault("debug", false);
        cfg.addDefault("logging.chat", true);
        cfg.addDefault("logging.commands", true);
        cfg.addDefault("logging.punishments", true);
        cfg.addDefault("logging.staff-duty", true);
        cfg.addDefault("staff-permissions", List.of("minetox.staff"));

        plugin.saveConfig();
    }

    public @Nullable String getApiKey() {
        return apiKey;
    }

    public String getApiUrl() {
        return apiUrl;
    }

    public int getHeartbeatIntervalSeconds() {
        return heartbeatIntervalSeconds;
    }

    public int getBatchSize() {
        return batchSize;
    }

    public boolean isDebug() {
        return debug;
    }

    public List<String> getStaffPermissions() {
        return staffPermissions;
    }

    public boolean shouldLogChat() {
        return logChat;
    }

    public boolean shouldLogCommands() {
        return logCommands;
    }

    public boolean shouldLogPunishments() {
        return logPunishments;
    }

    public boolean shouldLogStaffDuty() {
        return logStaffDuty;
    }

    public boolean isStaff(Player player) {
        for (String perm : staffPermissions) {
            if (player.hasPermission(perm)) return true;
        }
        return false;
    }
}
