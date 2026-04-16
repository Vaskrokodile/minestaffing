'use client';

import { useState } from 'react';
import { DEMO_TENANT, mockServers, mockPlayers, mockStaff } from '@/lib/mock-data';

export default function PlanSettingsPage() {
  const { role, plan: initialPlan } = DEMO_TENANT;
  const isAdmin = role === 'ADMIN';
  const [plan, setPlan] = useState(initialPlan);

  const usage = {
    servers: mockServers.length,
    players: mockPlayers.length,
    staff: mockStaff.length,
  };

  const limits = {
    servers: plan === 'PRO' ? 50 : 5,
    discordGuilds: plan === 'PRO' ? 10 : 2,
    dataRetentionDays: plan === 'PRO' ? 365 : 90,
  };

  function handleUpgrade() {
    const newPlan = plan === 'FREE' ? 'PRO' : 'FREE';
    if (!confirm(`Switch to ${newPlan} plan?`)) return;
    setPlan(newPlan);
  }

  function handleExport() {
    const data = {
      tenant: DEMO_TENANT,
      servers: mockServers,
      players: mockPlayers,
      staff: mockStaff,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'minetox-export.json';
    a.click();
    URL.revokeObjectURL(url);
  }

  if (false) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="text-sm text-[var(--text-secondary)]">Loading plan...</div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="mb-6 text-xl font-bold text-[var(--text-primary)]">Plan & Billing</h1>

      {/* Current Plan */}
      <div className="card mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-[var(--text-secondary)]">Current Plan</h2>
            <div className="mt-2 flex items-center gap-3">
              <span className={`text-3xl font-bold ${plan === 'PRO' ? 'text-[var(--accent)]' : 'text-[var(--text-primary)]'}`}>
                {plan}
              </span>
              <span className="badge badge-accent">{DEMO_TENANT.name}</span>
            </div>
          </div>
          {isAdmin && (
            <button className="btn btn-primary" onClick={handleUpgrade}>
              {plan === 'FREE' ? 'Upgrade to Pro' : 'Downgrade to Free'}
            </button>
          )}
        </div>
      </div>

      {/* Usage vs Limits */}
      <div className="card mb-6">
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-[var(--text-secondary)]">Usage</h2>
        <div className="grid gap-6 sm:grid-cols-3">
          <div>
            <div className="mb-1 flex items-center justify-between text-sm">
              <span className="text-[var(--text-secondary)]">Servers</span>
              <span className="text-[var(--text-primary)]">{usage.servers} / {limits.servers}</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-[var(--hover)]">
              <div
                className={`h-full rounded-full ${usage.servers >= limits.servers ? 'bg-[var(--danger)]' : 'bg-[var(--accent)]'}`}
                style={{ width: `${Math.min(100, (usage.servers / limits.servers) * 100)}%` }}
              />
            </div>
          </div>
          <div>
            <div className="mb-1 flex items-center justify-between text-sm">
              <span className="text-[var(--text-secondary)]">Players</span>
              <span className="text-[var(--text-primary)]">{usage.players}</span>
            </div>
            <div className="text-xs text-[var(--text-muted)]">No limit on {plan} plan</div>
          </div>
          <div>
            <div className="mb-1 flex items-center justify-between text-sm">
              <span className="text-[var(--text-secondary)]">Staff</span>
              <span className="text-[var(--text-primary)]">{usage.staff}</span>
            </div>
            <div className="text-xs text-[var(--text-muted)]">No limit on {plan} plan</div>
          </div>
        </div>
      </div>

      {/* Plan Features */}
      <div className="card mb-6">
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-[var(--text-secondary)]">Plan Features</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex items-center gap-3">
            <span className="text-[var(--success)]">✓</span>
            <div>
              <div className="text-sm font-medium text-[var(--text-primary)]">Multi-server monitoring</div>
              <div className="text-xs text-[var(--text-muted)]">Up to {limits.servers} servers</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-[var(--success)]">✓</span>
            <div>
              <div className="text-sm font-medium text-[var(--text-primary)]">Anti-cheat dashboard</div>
              <div className="text-xs text-[var(--text-muted)]">Real-time flag monitoring</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-[var(--success)]">✓</span>
            <div>
              <div className="text-sm font-medium text-[var(--text-primary)]">Chat & command logs</div>
              <div className="text-xs text-[var(--text-muted)]">Searchable history</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-[var(--success)]">✓</span>
            <div>
              <div className="text-sm font-medium text-[var(--text-primary)]">Staff activity tracking</div>
              <div className="text-xs text-[var(--text-muted)]">Duty sessions & performance</div>
            </div>
          </div>
          {plan === 'PRO' && (
            <>
              <div className="flex items-center gap-3">
                <span className="text-[var(--accent)]">★</span>
                <div>
                  <div className="text-sm font-medium text-[var(--text-primary)]">Discord integration</div>
                  <div className="text-xs text-[var(--text-muted)]">Up to {limits.discordGuilds} guilds</div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-[var(--accent)]">★</span>
                <div>
                  <div className="text-sm font-medium text-[var(--text-primary)]">Extended data retention</div>
                  <div className="text-xs text-[var(--text-muted)]">{limits.dataRetentionDays} days</div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Export */}
      <div className="card">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-[var(--text-secondary)]">Export Data</h2>
            <p className="mt-1 text-xs text-[var(--text-muted)]">Download all your organization data as JSON</p>
          </div>
          <button className="btn btn-secondary" onClick={handleExport}>
            Export
          </button>
        </div>
      </div>
    </div>
  );
}
