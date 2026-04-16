package dev.minetox.listeners;

import dev.minetox.MineToxPlugin;
import dev.minetox.api.DashboardApiClient;
import org.bukkit.entity.Player;
import org.bukkit.event.EventHandler;
import org.bukkit.event.EventPriority;
import org.bukkit.event.Listener;
import org.bukkit.event.player.PlayerCommandPreprocessEvent;

/**
 * Listens for all player commands and logs them to the dashboard.
 * Useful for staff audit trails and command usage analytics.
 */
public class CommandListener implements Listener {

    private final MineToxPlugin plugin;

    // Commands to exclude from logging (private messages, etc.)
    private static final String[] EXCLUDED_PREFIXES = {
        "/msg", "/w", "/tell", "/r", "/reply", "/mail", "/m",
        "/party", "/msg", "/whisper"
    };

    public CommandListener(MineToxPlugin plugin) {
        this.plugin = plugin;
    }

    @EventHandler(priority = EventPriority.MONITOR, ignoreCancelled = false)
    public void onCommand(PlayerCommandPreprocessEvent event) {
        if (!plugin.getPluginConfig().shouldLogCommands()) return;

        String command = event.getMessage().toLowerCase();

        // Skip private messaging commands
        for (String prefix : EXCLUDED_PREFIXES) {
            if (command.startsWith(prefix)) return;
        }

        Player player = event.getPlayer();

        DashboardApiClient.Event cmdEvent = DashboardApiClient.Event.command(
            player.getUniqueId().toString(),
            player.getName(),
            event.getMessage(),
            event.isCancelled()
        );

        plugin.getEventQueue().add(cmdEvent);
    }
}
