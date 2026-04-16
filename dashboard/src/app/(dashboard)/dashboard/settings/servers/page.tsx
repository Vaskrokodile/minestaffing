'use client';

import { useState } from 'react';
import { DEMO_TENANT, mockServers, mockApiKeys } from '@/lib/mock-data';

type ApiKeyEntry = { id: string; tenantId: string; key: string; name: string; createdAt: string; lastUsed: string | null };

export default function ServerSettingsPage() {
  const { role } = DEMO_TENANT;
  const isAdmin = role === 'ADMIN';

  const [servers, setServers] = useState(mockServers);
  const [apiKeys, setApiKeys] = useState<ApiKeyEntry[]>(mockApiKeys as ApiKeyEntry[]);
  const [showAddServer, setShowAddServer] = useState(false);
  const [showAddKey, setShowAddKey] = useState(false);
  const [newKey, setNewKey] = useState<string | null>(null);
  const [newKeyName, setNewKeyName] = useState('');
  const [addServerName, setAddServerName] = useState('');
  const [addServerType, setAddServerType] = useState('PAPER');

  function handleAddServer(e: React.FormEvent) {
    e.preventDefault();
    if (!addServerName) return;
    const newServer = {
      id: `srv-${Date.now()}`,
      name: addServerName,
      identifier: `srv-${addServerName.toLowerCase().replace(/\s+/g, '-')}`,
      serverType: addServerType,
      isOnline: false,
      lastHeartbeat: null,
      host: 'localhost',
      port: 25565,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setServers([...servers, newServer]);
    setAddServerName('');
    setShowAddServer(false);
  }

  function handleDeleteServer(serverId: string) {
    if (!confirm('Delete this server? All associated data will be lost.')) return;
    setServers(servers.filter(s => s.id !== serverId));
  }

  function handleCreateKey(e: React.FormEvent) {
    e.preventDefault();
    if (!newKeyName) return;
    const key = `mtx_${Math.random().toString(36).slice(2, 34)}`;
    const newApiKey = {
      id: `key-${Date.now()}`,
      tenantId: DEMO_TENANT.id,
      key,
      name: newKeyName,
      createdAt: new Date().toISOString(),
      lastUsed: null,
    };
    setApiKeys([...apiKeys, newApiKey]);
    setNewKey(key);
    setNewKeyName('');
    setShowAddKey(false);
  }

  function handleDeleteKey(keyId: string) {
    if (!confirm('Delete this API key? The plugin using it will lose access.')) return;
    setApiKeys(apiKeys.filter(k => k.id !== keyId));
  }

  return (
    <div>
      <h1 className="mb-6 text-xl font-bold text-[var(--text-primary)]">Server & API Settings</h1>

      {/* New Key Display */}
      {newKey && (
        <div className="card mb-6 border-[var(--success)]">
          <h2 className="mb-2 text-sm font-semibold text-[var(--success)]">API Key Created</h2>
          <p className="mb-2 text-xs text-[var(--text-secondary)]">Copy this key now. You won&apos;t be able to see it again.</p>
          <div className="flex items-center gap-3">
            <code className="flex-1 rounded bg-[var(--hover)] px-3 py-2 font-mono text-sm text-[var(--accent)]">{newKey}</code>
            <button
              className="btn btn-sm btn-secondary"
              onClick={() => { navigator.clipboard.writeText(newKey); }}
            >
              Copy
            </button>
            <button className="btn btn-sm btn-secondary" onClick={() => setNewKey(null)}>Dismiss</button>
          </div>
        </div>
      )}

      {/* Servers */}
      <div className="card mb-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-[var(--text-secondary)]">Servers</h2>
          {isAdmin && (
            <button className="btn btn-primary btn-sm" onClick={() => setShowAddServer(!showAddServer)}>
              + Add Server
            </button>
          )}
        </div>

        {showAddServer && (
          <form onSubmit={handleAddServer} className="mb-4 flex gap-3 rounded-md bg-[var(--hover)] p-4">
            <input
              name="name"
              className="input flex-1"
              placeholder="Server name"
              value={addServerName}
              onChange={(e) => setAddServerName(e.target.value)}
              required
            />
            <select
              name="serverType"
              className="input w-36"
              value={addServerType}
              onChange={(e) => setAddServerType(e.target.value)}
            >
              <option value="PAPER">Paper</option>
              <option value="SPIGOT">Spigot</option>
              <option value="FOLIA">Folia</option>
              <option value="PURPUR">Purpur</option>
              <option value="VELOCITY">Velocity</option>
              <option value="BUNGEECORD">BungeeCord</option>
              <option value="WATERFALL">Waterfall</option>
            </select>
            <button type="submit" className="btn btn-primary btn-sm">Add</button>
          </form>
        )}

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Type</th>
                <th>Status</th>
                {isAdmin && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {servers.length === 0 ? (
                <tr><td colSpan={isAdmin ? 4 : 3} className="py-6 text-center text-[var(--text-muted)]">No servers</td></tr>
              ) : (
                servers.map((server) => (
                  <tr key={server.id}>
                    <td className="font-medium text-[var(--text-primary)]">{server.name}</td>
                    <td className="text-[var(--text-secondary)]">{server.serverType}</td>
                    <td>
                      <span className={`badge ${server.isOnline ? 'badge-success' : 'badge-danger'}`}>
                        {server.isOnline ? 'Online' : 'Offline'}
                      </span>
                    </td>
                    {isAdmin && (
                      <td>
                        <button className="btn btn-sm btn-danger" onClick={() => handleDeleteServer(server.id)}>Delete</button>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* API Keys */}
      <div className="card">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-[var(--text-secondary)]">API Keys</h2>
          {isAdmin && (
            <button className="btn btn-primary btn-sm" onClick={() => setShowAddKey(!showAddKey)}>
              + New Key
            </button>
          )}
        </div>

        {showAddKey && (
          <form onSubmit={handleCreateKey} className="mb-4 flex gap-3 rounded-md bg-[var(--hover)] p-4">
            <input
              name="name"
              className="input flex-1"
              placeholder="Key name (e.g. Survival Server)"
              value={newKeyName}
              onChange={(e) => setNewKeyName(e.target.value)}
              required
            />
            <button type="submit" className="btn btn-primary btn-sm">Create</button>
          </form>
        )}

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Key</th>
                <th>Created</th>
                <th>Last Used</th>
                {isAdmin && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {apiKeys.length === 0 ? (
                <tr><td colSpan={isAdmin ? 5 : 4} className="py-6 text-center text-[var(--text-muted)]">No API keys</td></tr>
              ) : (
                apiKeys.map((key) => (
                  <tr key={key.id}>
                    <td className="font-medium text-[var(--text-primary)]">{key.name}</td>
                    <td className="font-mono text-xs text-[var(--text-muted)]">{key.key.slice(0, 12)}...</td>
                    <td className="text-[var(--text-secondary)]">{new Date(key.createdAt).toLocaleDateString()}</td>
                    <td className="text-[var(--text-secondary)]">{key.lastUsed ? new Date(key.lastUsed).toLocaleDateString() : 'Never'}</td>
                    {isAdmin && (
                      <td>
                        <button className="btn btn-sm btn-danger" onClick={() => handleDeleteKey(key.id)}>Revoke</button>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
