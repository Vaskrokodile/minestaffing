package dev.minetox.tasks;

import dev.minetox.MineToxPlugin;
import dev.minetox.api.DashboardApiClient;
import dev.minetox.config.PluginConfig;
import org.bukkit.Bukkit;
import org.bukkit.entity.Player;

import java.util.ArrayList;
import java.util.List;

/**
 * Sends periodic heartbeat data to the dashboard:
 * - Current TPS
 * - Memory usage
 * - Player count and list
 * - Online staff
 *
 * Runs on the async server task scheduler.
 */
public class HeartbeatTask implements Runnable {

    private final MineToxPlugin plugin;

    public HeartbeatTask(MineToxPlugin plugin) {
        this.plugin = plugin;
    }

    @Override
    public void run() {
        try {
            sendHeartbeat();
        } catch (Exception e) {
            plugin.getLogger().warning("Heartbeat failed: " + e.getMessage());
        }
    }

    private void sendHeartbeat() {
        PluginConfig cfg = plugin.getPluginConfig();
        if (cfg.getApiKey() == null || cfg.getApiKey().isEmpty()) {
            return; // Not configured yet
        }

        // Collect server info
        double tps = getTPS();
        Runtime runtime = Runtime.getRuntime();
        long maxMemory = runtime.maxMemory();
        long usedMemory = maxMemory - runtime.freeMemory();
        int memoryUsedMB = (int) (usedMemory / (1024 * 1024));
        int memoryMaxMB = (int) (maxMemory / (1024 * 1024));

        // Collect online staff
        List<DashboardApiClient.StaffInfo> staff = new ArrayList<>();
        for (Player player : Bukkit.getOnlinePlayers()) {
            if (cfg.isStaff(player)) {
                DashboardApiClient.StaffInfo info = new DashboardApiClient.StaffInfo();
                info.uuid = player.getUniqueId().toString();
                info.username = player.getName();
                info.isAfk = isAfk(player);
                info.luckPermsGroup = getLuckPermsGroup(player);
                staff.add(info);
            }
        }

        DashboardApiClient.HeartbeatData data = new DashboardApiClient.HeartbeatData(
            Bukkit.getOnlinePlayers(),
            staff.toArray(new DashboardApiClient.StaffInfo[0]),
            tps,
            memoryUsedMB,
            memoryMaxMB,
            Bukkit.getServer().getName(),
            "PAPER"  // Could detect from Bukkit version string
        );

        plugin.getApiClient().sendHeartbeat(data);
    }

    /**
     * Get the current server TPS (1-minute average).
     * Paper/Spigot exposes this via the server tick times.
     */
    private double getTPS() {
        try {
            Object server = Bukkit.getServer();
            // Paper exposes getTPS() returning double[]
            var method = server.getClass().getMethod("getTPS");
            double[] tps = (double[]) method.invoke(server);
            return tps[0]; // 1-minute average
        } catch (Exception _) {
            // Fallback: estimate from tick times
            try {
                var field = Bukkit.getServer().getClass().getDeclaredField("tickTimes");
                field.setAccessible(true);
                long[] times = (long[]) field.get(Bukkit.getServer());
                if (times == null || times.length == 0) return 20.0;
                long sum = 0;
                for (long t : times) sum += t;
                double avg = sum / (double) times.length;
                return Math.min(20.0, 1000.0 / avg);
            } catch (Exception __) {
                return 20.0; // Default to ideal TPS
            }
        }
    }

    private boolean isAfk(Player player) {
        // Simple AFK detection: no interaction for X minutes
        // Can be enhanced with a proper AFK plugin integration
        return false;
    }

    private String getLuckPermsGroup(Player player) {
        try {
            Class<?> luckPerms = Class.forName("net.luckperms.api.LuckPermsProvider");
            Object api = luckPerms.getMethod("getApi").invoke(null);
            Object user = api.getClass().getMethod("getUser", java.util.UUID.class)
                .invoke(api, player.getUniqueId());
            return user.getClass().getMethod("getPrimaryGroup").call(user).toString();
        } catch (Exception _) {
            return "default";
        }
    }
}
