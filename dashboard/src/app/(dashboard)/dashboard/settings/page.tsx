'use client';

import { useState } from 'react';
import Link from 'next/link';
import { DEMO_TENANT, mockApiKeys } from '@/lib/mock-data';

type ApiKeyEntry = { id: string; tenantId: string; key: string; name: string; createdAt: string; lastUsed: string | null };

export default function SettingsPage() {
  const { role } = DEMO_TENANT;
  const [apiKeys, setApiKeys] = useState<ApiKeyEntry[]>(mockApiKeys as ApiKeyEntry[]);
  const [newKeyName, setNewKeyName] = useState('');
  const [showCreateKey, setShowCreateKey] = useState(false);
  const [newKey, setNewKey] = useState<string | null>(null);

  const createApiKey = () => {
    if (!newKeyName) return;
    const key = `mtx_${Math.random().toString(36).slice(2, 34)}`;
    setApiKeys([
      ...apiKeys,
      { id: `key-${Date.now()}`, tenantId: DEMO_TENANT.id, key, name: newKeyName, createdAt: new Date().toISOString(), lastUsed: null as string | null },
    ]);
    setNewKeyName('');
    setNewKey(key);
    setShowCreateKey(false);
  };

  const deleteApiKey = (keyId: string) => {
    if (!confirm('Delete this API key?')) return;
    setApiKeys(apiKeys.filter((k) => k.id !== keyId));
  };

  const exportData = () => {
    const data = { tenant: DEMO_TENANT, apiKeys, servers: 3, players: 15, staff: 4 };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'minetox-export.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Settings</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* General */}
          <div className="card">
            <h2 className="text-lg font-semibold mb-4">General</h2>
            <div className="space-y-3">
              <div>
                <label className="text-sm text-[var(--text-secondary)]">Tenant Name</label>
                <div className="text-[var(--text-primary)]">{DEMO_TENANT.name}</div>
              </div>
              <div>
                <label className="text-sm text-[var(--text-secondary)]">Plan</label>
                <div className="flex items-center gap-2">
                  <span className="badge badge-accent">{DEMO_TENANT.plan}</span>
                  <Link href="/dashboard/settings/plan" className="text-sm text-[var(--accent)] hover:underline">Manage plan</Link>
                </div>
              </div>
              <div>
                <label className="text-sm text-[var(--text-secondary)]">Role</label>
                <div><span className="badge badge-info">{role}</span></div>
              </div>
            </div>
          </div>

          {/* API Keys */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">API Keys</h2>
              {role === 'ADMIN' && (
                <button onClick={() => { setShowCreateKey(!showCreateKey); setNewKey(null); }} className="btn btn-primary btn-sm">Create Key</button>
              )}
            </div>

            {newKey && (
              <div className="mb-4 p-3 bg-[var(--accent-muted)] border border-[var(--accent)] rounded-md">
                <div className="text-sm text-[var(--text-secondary)] mb-1">Copy this key — it won&apos;t be shown again:</div>
                <div className="font-mono text-sm select-all">{newKey}</div>
              </div>
            )}

            {showCreateKey && (
              <div className="flex gap-2 mb-4">
                <input placeholder="Key name" value={newKeyName} onChange={(e) => setNewKeyName(e.target.value)} className="input" />
                <button onClick={createApiKey} className="btn btn-primary btn-sm">Create</button>
              </div>
            )}

            {apiKeys.length === 0 ? (
              <div className="text-[var(--text-secondary)]">No API keys. Create one to connect your Minecraft server plugin.</div>
            ) : (
              <div className="space-y-3">
                {apiKeys.map((k) => (
                  <div key={k.id} className="flex items-center justify-between p-3 bg-[var(--hover)] rounded">
                    <div>
                      <div className="font-medium">{k.name}</div>
                      <div className="font-mono text-xs text-[var(--text-muted)]">{k.key.substring(0, 20)}...</div>
                      <div className="text-xs text-[var(--text-muted)]">
                        Created: {new Date(k.createdAt).toLocaleDateString()}
                        {k.lastUsed && <> | Last used: {new Date(k.lastUsed).toLocaleDateString()}</>}
                      </div>
                    </div>
                    {role === 'ADMIN' && (
                      <button onClick={() => deleteApiKey(k.id)} className="btn btn-danger btn-sm">Delete</button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Data Export */}
          {role === 'ADMIN' && (
            <div className="card">
              <h2 className="text-lg font-semibold mb-4">Data Export</h2>
              <p className="text-sm text-[var(--text-secondary)] mb-3">Export all your server data as JSON.</p>
              <button onClick={exportData} className="btn btn-secondary">Export Data</button>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <div className="card">
            <h2 className="text-lg font-semibold mb-3">Quick Links</h2>
            <div className="space-y-2">
              <Link href="/dashboard/settings/team" className="block text-[var(--accent)] hover:underline text-sm">Team Management</Link>
              <Link href="/dashboard/settings/servers" className="block text-[var(--accent)] hover:underline text-sm">Server Management</Link>
              <Link href="/dashboard/settings/plan" className="block text-[var(--accent)] hover:underline text-sm">Plan &amp; Billing</Link>
            </div>
          </div>

          <div className="card">
            <h2 className="text-lg font-semibold mb-3">Plugin Setup</h2>
            <div className="text-sm text-[var(--text-secondary)] space-y-2">
              <p>1. Download the MineTox plugin</p>
              <p>2. Place it in your server&apos;s plugins folder</p>
              <p>3. Add your API key to config.yml</p>
              <p>4. Restart your server</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
