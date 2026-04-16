'use client';

import { mockServers, mockAlerts, mockPlayers, mockPunishments, mockStaff } from '@/lib/mock-data';

export default function DashboardPage() {
  const onlinePlayers = mockPlayers.filter(p => p.isOnline).length;
  const onlineStaff = mockStaff.filter(s => s.isOnline).length;
  const serversOnline = mockServers.filter(s => s.isOnline).length;
  const activePuns = mockPunishments.filter(p => !p.revokedAt && (!p.expiresAt || new Date(p.expiresAt) > new Date())).length;
  const recentAlerts = mockAlerts.slice(0, 5);

  const stats = [
    { label: 'Online Players', value: onlinePlayers, sub: `of ${mockPlayers.length} total`, color: 'var(--success)' },
    { label: 'Online Staff', value: onlineStaff, sub: 'currently online', color: 'var(--info)' },
    { label: 'Servers', value: `${serversOnline}/${mockServers.length}`, sub: 'online', color: 'var(--accent)' },
    { label: 'Active Punishments', value: activePuns, sub: 'active bans/mutes', color: 'var(--warning)' },
    { label: 'Total Players', value: mockPlayers.length, sub: 'registered', color: 'var(--accent)' },
  ];

  // Latest health for each server
  const serverHealth: Record<string, { tps: number; playerCount: number }> = {
    'srv-1': { tps: 19.8, playerCount: 23 },
    'srv-2': { tps: 20.0, playerCount: 12 },
    'srv-3': { tps: 0, playerCount: 0 },
  };

  return (
    <div>
      <h1 className="mb-6 text-xl font-bold text-[var(--text-primary)]">Overview</h1>

      {/* Stat Cards */}
      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {stats.map((card) => (
          <div key={card.label} className="card">
            <div className="text-xs font-medium uppercase tracking-wider text-[var(--text-secondary)]">
              {card.label}
            </div>
            <div className="mt-2 text-2xl font-bold" style={{ color: card.color }}>
              {card.value}
            </div>
            <div className="mt-1 text-xs text-[var(--text-muted)]">{card.sub}</div>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Server Status */}
        <div>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            Server Status
          </h2>
          <div className="flex flex-col gap-3">
            {mockServers.map((server) => {
              const health = serverHealth[server.id] || { tps: 0, playerCount: 0 };
              return (
                <div key={server.id} className="card card-hover flex items-center gap-4">
                  <div className={`h-2.5 w-2.5 rounded-full ${server.isOnline ? 'bg-[var(--success)]' : 'bg-[var(--danger)]'}`} />
                  <div className="flex-1">
                    <div className="text-sm font-medium text-[var(--text-primary)]">{server.name}</div>
                    <div className="text-xs text-[var(--text-muted)]">{server.serverType}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium text-[var(--text-primary)]">
                      {server.isOnline ? `${health.playerCount} players` : 'Offline'}
                    </div>
                    <div className="text-xs text-[var(--text-muted)]">
                      TPS: <span className={health.tps < 15 ? 'text-[var(--danger)]' : 'text-[var(--success)]'}>{health.tps.toFixed(1)}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Alerts */}
        <div>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            Recent Alerts
          </h2>
          <div className="flex flex-col gap-2">
            {recentAlerts.map((alert) => (
              <div key={alert.id} className={`card card-hover flex items-center gap-3 ${!alert.isRead ? 'border-l-2 border-l-[var(--accent)]' : ''}`}>
                <span className={`badge ${
                  alert.type === 'TPS_DROP' ? 'badge-warning' :
                  alert.type === 'SERVER_OFFLINE' ? 'badge-danger' :
                  alert.type === 'SERVER_ONLINE' ? 'badge-success' :
                  'badge-info'
                }`}>
                  {alert.type.replace(/_/g, ' ')}
                </span>
                <span className="flex-1 text-sm text-[var(--text-primary)]">{alert.message}</span>
                <span className="text-xs text-[var(--text-muted)]">
                  {new Date(alert.createdAt).toLocaleTimeString()}
                </span>
              </div>
            ))}
          </div>
          <a href="/dashboard/alerts" className="mt-2 inline-block text-xs text-[var(--accent)] hover:underline">
            View all alerts
          </a>
        </div>
      </div>
    </div>
  );
}
