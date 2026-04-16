package dev.minetox.listeners;

import dev.minetox.MineToxPlugin;
import dev.minetox.api.DashboardApiClient;
import org.bukkit.entity.Player;
import org.bukkit.event.EventHandler;
import org.bukkit.event.EventPriority;
import org.bukkit.event.Listener;
import org.bukkit.event.player.AsyncPlayerChatEvent;
import org.bukkit.event.player.PlayerJoinEvent;
import org.bukkit.event.player.PlayerQuitEvent;

import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

public class ChatListener implements Listener {

    private final MineToxPlugin plugin;

    // Track staff login times for duty detection
    private final Map<UUID, Long> lastSeenOnline = new ConcurrentHashMap<>();

    public ChatListener(MineToxPlugin plugin) {
        this.plugin = plugin;
    }

    @EventHandler(priority = EventPriority.MONITOR, ignoreCancelled = false)
    public void onChat(AsyncPlayerChatEvent event) {
        if (!plugin.getPluginConfig().shouldLogChat()) return;

        Player player = event.getPlayer();
        DashboardApiClient.Event chatEvent = DashboardApiClient.Event.chat(
            player.getUniqueId().toString(),
            player.getName(),
            event.getMessage(),
            event.isCancelled()
        );

        plugin.getEventQueue().add(chatEvent);
    }

    @EventHandler(priority = EventPriority.MONITOR)
    public void onJoin(PlayerJoinEvent event) {
        Player player = event.getPlayer();
        String ip = player.getAddress() != null
            ? player.getAddress().getAddress().getHostAddress()
            : null;

        DashboardApiClient.Event loginEvent = DashboardApiClient.Event.sessionLogin(
            player.getUniqueId().toString(),
            player.getName(),
            ip
        );
        plugin.getEventQueue().add(loginEvent);

        // Check if staff coming online
        if (plugin.getPluginConfig().isStaff(player)) {
            String group = getLuckPermsGroup(player);
            DashboardApiClient.Event staffEvent = DashboardApiClient.Event.staffLogin(
                player.getUniqueId().toString(),
                player.getName(),
                group,
                plugin.getServer().getName()
            );
            plugin.getEventQueue().add(staffEvent);
        }
    }

    @EventHandler(priority = EventPriority.MONITOR)
    public void onQuit(PlayerQuitEvent event) {
        Player player = event.getPlayer();

        DashboardApiClient.Event logoutEvent = DashboardApiClient.Event.sessionLogout(
            player.getUniqueId().toString()
        );
        plugin.getEventQueue().add(logoutEvent);

        // Check if staff going offline
        if (plugin.getPluginConfig().isStaff(player)) {
            DashboardApiClient.Event staffEvent = DashboardApiClient.Event.staffLogout(
                player.getUniqueId().toString()
            );
            plugin.getEventQueue().add(staffEvent);
        }
    }

    private String getLuckPermsGroup(Player player) {
        // LuckPerms integration via Vault or direct LuckPerms API
        // Falls back to "default" if not available
        try {
            Class<?> luckPerms = Class.forName("net.luckperms.api.LuckPermsProvider");
            Object api = luckPerms.getMethod("getApi").invoke(null);
            Object user = api.getClass().getMethod("getUser", UUID.class).invoke(api, player.getUniqueId());
            Object manager = api.getClass().getMethod("getGroupManager").invoke(api);
            String primary = user.getClass().getMethod("getPrimaryGroup").call(user).toString();
            return primary;
        } catch (Exception _) {
            // LuckPerms not installed or not accessible
        }
        return "default";
    }
}
