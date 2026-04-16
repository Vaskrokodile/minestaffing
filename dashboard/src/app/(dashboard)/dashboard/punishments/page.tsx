'use client';

import { useState } from 'react';
import { mockPunishments, mockPlayers, mockStaff, mockServers, getPlayerById, getServerById, getStaffById } from '@/lib/mock-data';

export default function PunishmentsPage() {
  const [typeFilter, setTypeFilter] = useState('');
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [punishments, setPunishments] = useState<any[]>(mockPunishments);
  const [showCreate, setShowCreate] = useState(false);

  const filtered = typeFilter
    ? punishments.filter(p => p.type === typeFilter)
    : punishments;

  function handleRevoke(id: string) {
    const reason = prompt('Revoke reason:');
    if (!reason) return;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    setPunishments(punishments.map((p: any) =>
      p.id === id ? { ...p, revokedAt: new Date().toISOString(), revokedBy: 'dev-user', revokeReason: reason } : p
    ));
  }

  function handleCreate(playerId: string, serverId: string, type: string, reason: string, duration: number | null) {
    const newPun = {
      id: `pun-${Date.now()}`,
      tenantId: 'demo-tenant-001',
      serverId,
      playerId,
      staffId: 'stf-1',
      type,
      reason,
      duration,
      issuedAt: new Date().toISOString(),
      expiresAt: duration ? new Date(Date.now() + duration * 1000).toISOString() : null,
      revokedAt: null,
      revokedBy: null,
      revokeReason: null,
      source: 'dashboard',
    };
    setPunishments([newPun, ...punishments]);
  }

  const punishmentTypes = ['BAN', 'TEMPBAN', 'MUTE', 'TEMPMUTE', 'KICK', 'WARNING', 'IP_BAN'];

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-xl font-bold text-[var(--text-primary)]">Punishments</h1>
        <div className="flex gap-3">
          <select
            className="input w-40"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
          >
            <option value="">All types</option>
            {punishmentTypes.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
          <button className="btn btn-primary" onClick={() => setShowCreate(true)}>
            + New Punishment
          </button>
        </div>
      </div>

      <div className="card p-0">
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Type</th>
                <th>Player</th>
                <th>Staff</th>
                <th>Reason</th>
                <th>Server</th>
                <th>Issued</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={8} className="py-8 text-center text-[var(--text-muted)]">No punishments found</td></tr>
              ) : (
                filtered.map((pun) => {
                  const player = getPlayerById(pun.playerId);
                  const server = getServerById(pun.serverId);
                  const staff = getStaffById(pun.staffId || '');
                  const isActive = !pun.revokedAt && (!pun.expiresAt || new Date(pun.expiresAt) > new Date());
                  return (
                    <tr key={pun.id}>
                      <td><span className="badge badge-danger">{pun.type}</span></td>
                      <td>
                        <a href={`/dashboard/players/${player?.uuid || pun.playerId}`} className="font-medium text-[var(--accent)] hover:underline">
                          {player?.username || 'Unknown'}
                        </a>
                      </td>
                      <td className="text-[var(--text-secondary)]">{staff?.username || 'Console'}</td>
                      <td className="max-w-xs truncate text-[var(--text-secondary)]">{pun.reason || '-'}</td>
                      <td className="text-[var(--text-secondary)]">{server?.name || 'Unknown'}</td>
                      <td className="text-[var(--text-secondary)]">{new Date(pun.issuedAt).toLocaleDateString()}</td>
                      <td>
                        {pun.revokedAt ? (
                          <span className="badge badge-info">Revoked</span>
                        ) : pun.expiresAt && new Date(pun.expiresAt) < new Date() ? (
                          <span className="badge badge-info">Expired</span>
                        ) : (
                          <span className="badge badge-warning">Active</span>
                        )}
                      </td>
                      <td>
                        {isActive && (
                          <button className="btn btn-sm btn-secondary" onClick={() => handleRevoke(pun.id)}>
                            Revoke
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showCreate && (
        <CreatePunishmentModal
          onClose={() => setShowCreate(false)}
          onCreated={handleCreate}
        />
      )}
    </div>
  );
}

function CreatePunishmentModal({ onClose, onCreated }: { onClose: () => void; onCreated: (playerId: string, serverId: string, type: string, reason: string, duration: number | null) => void }) {
  const [playerId, setPlayerId] = useState(mockPlayers[0]?.id || '');
  const [serverId, setServerId] = useState(mockServers[0]?.id || '');
  const [type, setType] = useState('BAN');
  const [reason, setReason] = useState('');

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onCreated(playerId, serverId, type, reason, null);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={onClose}>
      <div className="card w-full max-w-lg" onClick={(e) => e.stopPropagation()}>
        <h2 className="mb-4 text-lg font-semibold text-[var(--text-primary)]">New Punishment</h2>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-[var(--text-secondary)]">Player</label>
            <select className="input" value={playerId} onChange={(e) => setPlayerId(e.target.value)} required>
              {mockPlayers.map(p => <option key={p.id} value={p.id}>{p.username}</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-[var(--text-secondary)]">Server</label>
            <select className="input" value={serverId} onChange={(e) => setServerId(e.target.value)} required>
              {mockServers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-[var(--text-secondary)]">Type</label>
            <select className="input" value={type} onChange={(e) => setType(e.target.value)}>
              {['BAN', 'TEMPBAN', 'MUTE', 'TEMPMUTE', 'KICK', 'WARNING', 'IP_BAN'].map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-[var(--text-secondary)]">Reason</label>
            <textarea className="input" rows={3} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Reason for punishment" required />
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary">Create</button>
          </div>
        </form>
      </div>
    </div>
  );
}
