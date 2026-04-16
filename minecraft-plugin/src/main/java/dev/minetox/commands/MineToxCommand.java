package dev.minetox.commands;

import dev.minetox.MineToxPlugin;
import org.bukkit.ChatColor;
import org.bukkit.command.Command;
import org.bukkit.command.CommandExecutor;
import org.bukkit.command.CommandSender;

public class MineToxCommand implements CommandExecutor {

    private final MineToxPlugin plugin;

    public MineToxCommand(MineToxPlugin plugin) {
        this.plugin = plugin;
    }

    @Override
    public boolean onCommand(CommandSender sender, Command command, String label, String[] args) {
        if (args.length == 0) {
            sendHelp(sender);
            return true;
        }

        switch (args[0].toLowerCase()) {
            case "reload" -> {
                if (!sender.hasPermission("minetox.admin")) {
                    sender.sendMessage(ChatColor.RED + "No permission.");
                    return true;
                }
                plugin.reload();
                sender.sendMessage(ChatColor.GREEN + "MineTox configuration reloaded.");
            }
            case "status" -> {
                sender.sendMessage(ChatColor.GOLD + "MineTox Status:");
                sender.sendMessage(ChatColor.GRAY + "API: " + ChatColor.WHITE + plugin.getPluginConfig().getApiUrl());
                sender.sendMessage(ChatColor.GRAY + "Online players: " + ChatColor.WHITE +
                    plugin.getServer().getOnlinePlayers().size());
            }
            case "flush" -> {
                plugin.getEventQueue().flush();
                sender.sendMessage(ChatColor.GREEN + "Event queue flushed.");
            }
            default -> sendHelp(sender);
        }
        return true;
    }

    private void sendHelp(CommandSender sender) {
        sender.sendMessage(ChatColor.GOLD + "MineTox Commands:");
        sender.sendMessage(ChatColor.GRAY + "/minetox status " + ChatColor.WHITE + "- Show plugin status");
        sender.sendMessage(ChatColor.GRAY + "/minetox reload " + ChatColor.WHITE + "- Reload config");
        sender.sendMessage(ChatColor.GRAY + "/minetox flush " + ChatColor.WHITE + "- Flush event queue");
        sender.sendMessage(ChatColor.GRAY + "/mtlink " + ChatColor.WHITE + "- Link Discord account");
    }
}
