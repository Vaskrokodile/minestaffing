package dev.minetox.listeners;

import dev.minetox.MineToxPlugin;
import dev.minetox.api.DashboardApiClient;
import org.bukkit.entity.Player;
import org.bukkit.event.EventHandler;
import org.bukkit.event.EventPriority;
import org.bukkit.event.Listener;
import org.bukkit.event.player.PlayerKickEvent;

/**
 * Listens for punishments (kicks, bans) and logs them.
 *
 * For ban/mute events from plugins like LiteBans, AdvancedBan, etc.,
 * you should hook into those plugins directly rather than relying on
 * generic events. See PunishmentHook class for supported plugins.
 */
public class PunishmentListener implements Listener {

    private final MineToxPlugin plugin;

    public PunishmentListener(MineToxPlugin plugin) {
        this.plugin = plugin;
    }

    @EventHandler(priority = EventPriority.MONITOR)
    public void onKick(PlayerKickEvent event) {
        if (!plugin.getPluginConfig().shouldLogPunishments()) return;

        Player player = event.getPlayer();
        String reason = event.getReason();

        // Detect if this is a ban vs. a regular kick
        if (event.getCause() == PlayerKickEvent.Cause.BAN) {
            sendPunishment(player, null, "BAN", reason, null, "minetox-plugin");
        } else {
            sendPunishment(player, null, "KICK", reason, null, "minetox-plugin");
        }
    }

    /**
     * Called by punishment plugin hooks (LiteBans, AdvancedBan, etc.)
     */
    public void logPunishment(Player player, String staffUuid, String staffName,
                              String type, String reason, Integer duration,
                              String source, String sourceId) {
        sendPunishment(player, staffUuid, type, reason, duration, source);
    }

    private void sendPunishment(Player player, String staffUuid, String type,
                               String reason, Integer duration, String source) {
        DashboardApiClient.Event event = DashboardApiClient.Event.punishment(
            player.getUniqueId().toString(),
            player.getName(),
            plugin.getServer().getName(),
            staffUuid,
            staffUuid != null ? staffUuid : "Console",  // Will be fixed by server lookup
            type,
            reason,
            duration,
            source,
            null
        );
        plugin.getEventQueue().add(event);
    }
}
