'use client';

import { useState } from 'react';
import { mockServers, mockHealth } from '@/lib/mock-data';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';

export default function HealthPage() {
  const [selectedServer, setSelectedServer] = useState<string>('');
  const [hours, setHours] = useState(24);

  const filteredHealth = selectedServer
    ? mockHealth.filter(d => d.serverId === selectedServer)
    : mockHealth;

  const chartData = filteredHealth.map((d) => ({
    ...d,
    time: new Date(d.recordedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    memoryPercent: d.memoryMax > 0 ? Math.round((d.memoryUsed / d.memoryMax) * 100) : 0,
  }));

  // Latest health per server
  const latestHealth: Record<string, (typeof mockHealth)[0]> = {};
  for (const d of mockHealth) {
    if (!latestHealth[d.serverId] || new Date(d.recordedAt) > new Date(latestHealth[d.serverId].recordedAt)) {
      latestHealth[d.serverId] = d;
    }
  }

  const serverList = mockServers.map(s => ({
    ...s,
    latest: latestHealth[s.id],
  }));

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-xl font-bold text-[var(--text-primary)]">Server Health</h1>
        <div className="flex gap-3">
          <select
            className="input w-48"
            value={selectedServer}
            onChange={(e) => setSelectedServer(e.target.value)}
          >
            <option value="">All servers</option>
            {serverList.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
          <select className="input w-28" value={hours} onChange={(e) => setHours(parseInt(e.target.value))}>
            <option value={1}>1 hour</option>
            <option value={6}>6 hours</option>
            <option value={24}>24 hours</option>
          </select>
        </div>
      </div>

      {/* Server Status Grid */}
      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {serverList.map((server) => (
          <div key={server.id} className="card card-hover">
            <div className="mb-3 flex items-center gap-3">
              <div className={`h-2.5 w-2.5 rounded-full ${server.isOnline ? 'bg-[var(--success)]' : 'bg-[var(--danger)]'}`} />
              <div className="flex-1">
                <div className="font-medium text-[var(--text-primary)]">{server.name}</div>
                <div className="text-xs text-[var(--text-muted)]">{server.serverType}</div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <div className="text-xs text-[var(--text-muted)]">TPS</div>
                <div className={`font-bold ${(server.latest?.tps ?? 0) < 15 ? 'text-[var(--danger)]' : (server.latest?.tps ?? 0) < 19 ? 'text-[var(--warning)]' : 'text-[var(--success)]'}`}>
                  {(server.latest?.tps ?? 0).toFixed(1)}
                </div>
              </div>
              <div>
                <div className="text-xs text-[var(--text-muted)]">Players</div>
                <div className="font-bold text-[var(--text-primary)]">{server.latest?.playerCount ?? 0}</div>
              </div>
              <div className="col-span-2">
                <div className="text-xs text-[var(--text-muted)]">Memory</div>
                <div className="mb-1 flex items-center gap-2">
                  <span className="text-sm text-[var(--text-primary)]">{server.latest?.memoryUsed ?? 0}MB / {server.latest?.memoryMax ?? 0}MB</span>
                  <span className="text-xs text-[var(--text-muted)]">
                    ({server.latest?.memoryMax && server.latest.memoryMax > 0 ? Math.round((server.latest.memoryUsed / server.latest.memoryMax) * 100) : 0}%)
                  </span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-[var(--hover)]">
                  <div
                    className={`h-full rounded-full ${server.latest?.memoryMax && server.latest.memoryMax > 0 && (server.latest.memoryUsed / server.latest.memoryMax) > 0.85 ? 'bg-[var(--danger)]' : 'bg-[var(--accent)]'}`}
                    style={{ width: `${server.latest?.memoryMax && server.latest.memoryMax > 0 ? (server.latest.memoryUsed / server.latest.memoryMax) * 100 : 0}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      {chartData.length > 0 && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="card">
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-[var(--text-secondary)]">TPS Over Time</h2>
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={chartData}>
                <XAxis dataKey="time" tick={{ fontSize: 10, fill: 'var(--text-muted)' }} interval="preserveStartEnd" />
                <YAxis domain={[0, 25]} tick={{ fontSize: 10, fill: 'var(--text-muted)' }} />
                <Tooltip contentStyle={{ background: 'var(--card-bg)', border: '1px solid var(--border)', borderRadius: 6, fontSize: 12 }} labelStyle={{ color: 'var(--text-secondary)' }} />
                <Area type="monotone" dataKey="tps" stroke="var(--success)" fill="var(--accent)" fillOpacity={0.2} strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="card">
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-[var(--text-secondary)]">Player Count</h2>
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={chartData}>
                <XAxis dataKey="time" tick={{ fontSize: 10, fill: 'var(--text-muted)' }} interval="preserveStartEnd" />
                <YAxis tick={{ fontSize: 10, fill: 'var(--text-muted)' }} />
                <Tooltip contentStyle={{ background: 'var(--card-bg)', border: '1px solid var(--border)', borderRadius: 6, fontSize: 12 }} labelStyle={{ color: 'var(--text-secondary)' }} />
                <Area type="monotone" dataKey="playerCount" stroke="var(--info)" fill="var(--accent)" fillOpacity={0.2} strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="card lg:col-span-2">
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-[var(--text-secondary)]">Memory Usage</h2>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={chartData}>
                <XAxis dataKey="time" tick={{ fontSize: 10, fill: 'var(--text-muted)' }} interval="preserveStartEnd" />
                <YAxis tick={{ fontSize: 10, fill: 'var(--text-muted)' }} />
                <Tooltip contentStyle={{ background: 'var(--card-bg)', border: '1px solid var(--border)', borderRadius: 6, fontSize: 12 }} labelStyle={{ color: 'var(--text-secondary)' }} />
                <Line type="monotone" dataKey="memoryUsed" stroke="var(--accent)" strokeWidth={2} dot={false} name="Used (MB)" />
                <Line type="monotone" dataKey="memoryMax" stroke="var(--text-muted)" strokeWidth={1} strokeDasharray="4 4" dot={false} name="Max (MB)" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {chartData.length === 0 && (
        <div className="card py-12 text-center text-[var(--text-muted)]">
          No health data available for this server.
        </div>
      )}
    </div>
  );
}
