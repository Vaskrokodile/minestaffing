package dev.minetox.api;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.locks.ReentrantLock;

/**
 * Batches events and sends them in batches to avoid flooding the API.
 * Thread-safe for use from multiple event listener threads.
 */
public class EventQueue {

    private final DashboardApiClient api;
    private final int maxBatchSize;
    private final List<DashboardApiClient.Event> queue = new ArrayList<>();
    private final ReentrantLock lock = new ReentrantLock();

    public EventQueue(DashboardApiClient api, int maxBatchSize) {
        this.api = api;
        this.maxBatchSize = maxBatchSize;
    }

    /**
     * Add an event to the queue. Sends a batch if the queue is full.
     */
    public void add(DashboardApiClient.Event event) {
        lock.lock();
        try {
            queue.add(event);
            if (queue.size() >= maxBatchSize) {
                flushInternal();
            }
        } finally {
            lock.unlock();
        }
    }

    /**
     * Add multiple events at once.
     */
    public void addAll(List<DashboardApiClient.Event> events) {
        lock.lock();
        try {
            queue.addAll(events);
            while (queue.size() >= maxBatchSize) {
                flushInternal();
            }
        } finally {
            lock.unlock();
        }
    }

    /**
     * Flush all pending events immediately.
     */
    public void flush() {
        lock.lock();
        try {
            flushInternal();
        } finally {
            lock.unlock();
        }
    }

    private void flushInternal() {
        if (queue.isEmpty()) return;
        List<DashboardApiClient.Event> toSend = new ArrayList<>(queue);
        queue.clear();

        // Send synchronously within the lock — lock is held briefly
        api.sendEvents(new DashboardApiClient.EventBatch(toSend.toArray(new DashboardApiClient.Event[0])));
    }
}
