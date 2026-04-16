'use client';

import { useState } from 'react';
import { mockAlerts, mockServers, getServerById } from '@/lib/mock-data';

export default function AlertsPage() {
  const [alerts, setAlerts] = useState(mockAlerts);
  const [typeFilter, setTypeFilter] = useState('');

  function markAsRead(ids?: string[]) {
    if (ids) {
      setAlerts(alerts.map(a => ids.includes(a.id) ? { ...a, isRead: true } : a));
    } else {
      setAlerts(alerts.map(a => ({ ...a, isRead: true })));
    }
  }

  const filtered = typeFilter ? alerts.filter((a) => a.type === typeFilter) : alerts;
  const unreadCount = alerts.filter((a) => !a.isRead).length;

  const typeColors: Record<string, string> = {
    TPS_DROP: 'badge-warning',
    SERVER_OFFLINE: 'badge-danger',
    SERVER_ONLINE: 'badge-success',
    HIGH_FLAG_VOLUME: 'badge-danger',
    CUSTOM: 'badge-info',
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-[var(--text-primary)]">Alerts</h1>
          {unreadCount > 0 && (
            <span className="text-sm text-[var(--text-secondary)]">{unreadCount} unread</span>
          )}
        </div>
        <div className="flex gap-3">
          <select
            className="input w-40"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
          >
            <option value="">All types</option>
            <option value="TPS_DROP">TPS Drop</option>
            <option value="SERVER_OFFLINE">Server Offline</option>
            <option value="SERVER_ONLINE">Server Online</option>
            <option value="HIGH_FLAG_VOLUME">High Flag Volume</option>
            <option value="CUSTOM">Custom</option>
          </select>
          {unreadCount > 0 && (
            <button className="btn btn-secondary" onClick={() => markAsRead()}>
              Mark all read
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        {filtered.length === 0 ? (
          <div className="card py-12 text-center text-[var(--text-muted)]">No alerts</div>
        ) : (
          filtered.map((alert) => {
            const server = alert.serverId ? getServerById(alert.serverId) : null;
            return (
              <div
                key={alert.id}
                className={`card card-hover flex items-center gap-4 ${!alert.isRead ? 'border-l-2 border-l-[var(--accent)]' : ''}`}
              >
                <span className={`badge ${typeColors[alert.type] || 'badge-info'}`}>
                  {alert.type.replace(/_/g, ' ')}
                </span>
                <span className="flex-1 text-sm text-[var(--text-primary)]">{alert.message}</span>
                {server && <span className="text-xs text-[var(--text-muted)]">{server.name}</span>}
                <span className="text-xs text-[var(--text-muted)]">
                  {new Date(alert.createdAt).toLocaleString()}
                </span>
                {!alert.isRead && (
                  <button
                    className="btn btn-sm btn-secondary"
                    onClick={() => markAsRead([alert.id])}
                  >
                    Mark read
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
