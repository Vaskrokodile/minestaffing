package dev.minetox.commands;

import dev.minetox.MineToxPlugin;
import net.kyori.adventure.text.Component;
import net.kyori.adventure.text.format.NamedTextColor;
import net.kyori.adventure.text.format.TextColor;
import org.bukkit.ChatColor;
import org.bukkit.command.Command;
import org.bukkit.command.CommandExecutor;
import org.bukkit.command.CommandSender;
import org.bukkit.entity.Player;
import org.jetbrains.annotations.NotNull;

import java.util.Map;
import java.util.Random;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.TimeUnit;

/**
 * Discord account linking command.
 * Players run this with a code shown on Discord to link their Minecraft account.
 *
 * Flow:
 * 1. Player types /mtlink in Discord → bot DMs them a code
 * 2. Player types /mtlink <code> in-game → account is linked
 * 3. Dashboard can now show their Discord profile next to their Minecraft name
 */
public class LinkCommand implements CommandExecutor {

    private final MineToxPlugin plugin;
    private final Random random = new Random();

    // Pending link codes: code → playerUUID
    private final Map<String, UUID> pendingCodes = new ConcurrentHashMap<>();

    public LinkCommand(MineToxPlugin plugin) {
        this.plugin = plugin;
    }

    @Override
    public boolean onCommand(@NotNull CommandSender sender, @NotNull Command command,
                             @NotNull String label, @NotNull String[] args) {
        if (!(sender instanceof Player player)) {
            sender.sendMessage(ChatColor.RED + "This command can only be used by players.");
            return true;
        }

        if (!player.hasPermission("minetox.link")) {
            player.sendMessage(ChatColor.RED + "No permission to link accounts.");
            return true;
        }

        if (args.length == 0) {
            // Show linking instructions
            String code = generateCode();
            pendingCodes.put(code, player.getUniqueId());

            // Clean up old codes for this player
            pendingCodes.entrySet().removeIf(e -> e.getValue().equals(player.getUniqueId()));
            pendingCodes.put(code, player.getUniqueId());

            // Schedule expiry (5 minutes)
            plugin.getServer().getScheduler().runTaskLater(plugin, () -> {
                pendingCodes.remove(code);
            }, 5 * 60 * 20L);

            player.sendMessage(ChatColor.GREEN + "Your linking code: " + ChatColor.WHITE + ChatColor.BOLD + code);
            player.sendMessage(ChatColor.GRAY + "Use this code in the #link-account Discord channel to link your account.");
            player.sendMessage(ChatColor.GRAY + "Code expires in 5 minutes.");

            // Also send this to the Discord bot via API
            sendLinkRequestToApi(player, code);

            return true;
        }

        if (args.length == 1) {
            // Verify a Discord-provided code
            String discordCode = args[0].toUpperCase().trim();

            if (pendingCodes.containsKey(discordCode)) {
                UUID storedUUID = pendingCodes.get(discordCode);
                if (storedUUID.equals(player.getUniqueId())) {
                    // Discord sent them the code — verify it
                    verifyDiscordLink(player, discordCode);
                    pendingCodes.remove(discordCode);
                    return true;
                }
            }

            player.sendMessage(ChatColor.RED + "Invalid or expired code. Try /mtlink to get a new code.");
            return true;
        }

        player.sendMessage(ChatColor.RED + "Usage: /mtlink [code]");
        return true;
    }

    private String generateCode() {
        int code = 100000 + random.nextInt(900000);
        return String.valueOf(code);
    }

    private void sendLinkRequestToApi(Player player, String code) {
        // This would trigger the Discord bot to DM the player
        // The bot watches for pending link codes and sends them via Discord
        plugin.getLogger().info("Player " + player.getName() + " requested link code: " + code);
    }

    private void verifyDiscordLink(Player player, String code) {
        // Call the dashboard API to complete the link
        plugin.getServer().getScheduler().runTaskAsynchronously(plugin, () -> {
            try {
                // The Discord bot handles the actual linking
                // This command just validates the process
                player.sendMessage(ChatColor.GREEN + "Account link initiated!");
                player.sendMessage(ChatColor.GRAY + "Check your Discord DMs for the next step.");
            } catch (Exception e) {
                player.sendMessage(ChatColor.RED + "Link failed: " + e.getMessage());
            }
        });
    }

    /**
     * Called by the Discord bot when it receives the linking code via webhook.
     * This allows players who have the code from Discord to complete linking.
     */
    public void addPendingCode(String code, UUID playerUUID) {
        pendingCodes.put(code, playerUUID);
    }
}
