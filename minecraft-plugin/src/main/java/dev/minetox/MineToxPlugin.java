package dev.minetox;

import dev.minetox.api.DashboardApiClient;
import dev.minetox.api.EventQueue;
import dev.minetox.commands.LinkCommand;
import dev.minetox.commands.MineToxCommand;
import dev.minetox.config.PluginConfig;
import dev.minetox.listeners.ChatListener;
import dev.minetox.listeners.CommandListener;
import dev.minetox.listeners.PunishmentListener;
import dev.minetox.tasks.HeartbeatTask;
import org.bukkit.Bukkit;
import org.bukkit.plugin.java.JavaPlugin;

public final class MineToxPlugin extends JavaPlugin {

    private static MineToxPlugin instance;
    private PluginConfig config;
    private DashboardApiClient apiClient;
    private EventQueue eventQueue;
    private HeartbeatTask heartbeatTask;

    @Override
    public void onEnable() {
        instance = this;

        // Load configuration
        saveDefaultConfig();
        config = new PluginConfig(this);
        config.load();

        // Initialize API client
        apiClient = new DashboardApiClient(config.getApiUrl(), config.getApiKey());

        // Initialize event queue (batches events for efficiency)
        eventQueue = new EventQueue(apiClient, config.getBatchSize());

        // Register event listeners
        getServer().getPluginManager().registerEvents(new ChatListener(this), this);
        getServer().getPluginManager().registerEvents(new CommandListener(this), this);
        getServer().getPluginManager().registerEvents(new PunishmentListener(this), this);

        // Register commands
        getCommand("minetox").setExecutor(new MineToxCommand(this));
        getCommand("mtlink").setExecutor(new LinkCommand(this));

        // Start heartbeat task
        long intervalTicks = config.getHeartbeatIntervalSeconds() * 20L;
        heartbeatTask = new HeartbeatTask(this);
        getServer().getScheduler().runTaskTimerAsynchronously(
            this, heartbeatTask, 40L, intervalTicks  // 2s delay, then every interval
        );

        // Test API connection on startup
        testConnection();

        getLogger().info("MineTox plugin enabled! Connected to: " + config.getApiUrl());
    }

    @Override
    public void onDisable() {
        // Flush remaining events
        if (eventQueue != null) {
            eventQueue.flush();
        }

        // Cancel heartbeat
        if (heartbeatTask != null) {
            heartbeatTask.cancel();
        }

        instance = null;
        getLogger().info("MineTox plugin disabled.");
    }

    private void testConnection() {
        getServer().getScheduler().runTaskAsynchronously(this, () -> {
            if (apiClient.testConnection()) {
                getLogger().info("API connection verified successfully.");
            } else {
                getLogger().warning("Failed to connect to dashboard API. Check your api-url and api-key.");
            }
        });
    }

    public void reload() {
        config.load();
        apiClient.updateConfig(config.getApiUrl(), config.getApiKey());
    }

    // ─── Getters ───────────────────────────────────────────────────────────────

    public static MineToxPlugin getInstance() {
        return instance;
    }

    public PluginConfig getPluginConfig() {
        return config;
    }

    public DashboardApiClient getApiClient() {
        return apiClient;
    }

    public EventQueue getEventQueue() {
        return eventQueue;
    }
}
