'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { mockPlayers, mockPunishments, mockServers, mockStaff, mockChatLogs, getServerById } from '@/lib/mock-data';

type Tab = 'punishments' | 'chat' | 'sessions';

export default function PlayerDetailPage() {
  const { id } = useParams<{ id: string }>();

  const player = mockPlayers.find((p) => p.id === id || p.uuid === id);

  if (!player) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="text-center">
          <p className="text-[var(--text-muted)]">Player not found</p>
          <Link href="/dashboard/players" className="mt-2 inline-block text-sm text-[var(--accent)] hover:underline">
            Back to players
          </Link>
        </div>
      </div>
    );
  }

  const [activeTab, setActiveTab] = useState<Tab>('punishments');

  const playerPunishments = mockPunishments.filter((p) => p.playerId === player.id);
  const playerChat = mockChatLogs.filter((c) => c.playerId === player.id);

  const tabs: { key: Tab; label: string; count: number }[] = [
    { key: 'punishments', label: 'Punishments', count: playerPunishments.length },
    { key: 'chat', label: 'Chat History', count: playerChat.length },
    { key: 'sessions', label: 'Sessions', count: 0 },
  ];

  return (
    <div>
      <div className="mb-6">
        <Link href="/dashboard/players" className="text-sm text-[var(--accent)] hover:underline">
          &larr; Back to players
        </Link>
      </div>

      {/* Player Profile Card */}
      <div className="card mb-6 flex items-center gap-6">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[var(--accent-muted)] text-2xl font-bold text-[var(--accent)]">
          {player.username[0]?.toUpperCase() || '?'}
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-bold text-[var(--text-primary)]">{player.username}</h1>
            <span className={`badge ${player.isOnline ? 'badge-success' : 'badge-info'}`}>
              {player.isOnline ? 'Online' : 'Offline'}
            </span>
          </div>
          <div className="mt-1 text-sm text-[var(--text-secondary)]">
            UUID: <span className="font-mono">{player.uuid}</span>
          </div>
          <div className="mt-1 flex gap-4 text-xs text-[var(--text-muted)]">
            <span>First seen: {new Date(player.firstSeen).toLocaleDateString()}</span>
            <span>Last seen: {new Date(player.lastSeen).toLocaleDateString()}</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="mb-4 flex gap-1 border-b border-[var(--border)]">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-2.5 text-sm font-medium transition-colors ${
              activeTab === tab.key
                ? 'border-b-2 border-[var(--accent)] text-[var(--accent)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {tab.label} ({tab.count})
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="card p-0">
        <div className="table-container">
          {activeTab === 'punishments' && (
            <table>
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Reason</th>
                  <th>Staff</th>
                  <th>Server</th>
                  <th>Issued</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {playerPunishments.length === 0 ? (
                  <tr><td colSpan={6} className="py-8 text-center text-[var(--text-muted)]">No punishments</td></tr>
                ) : (
                  playerPunishments.map((pun) => {
                    const staff = pun.staffId ? mockStaff.find((s) => s.id === pun.staffId) : null;
                    const server = getServerById(pun.serverId);
                    return (
                      <tr key={pun.id}>
                        <td><span className="badge badge-danger">{pun.type}</span></td>
                        <td className="text-[var(--text-secondary)]">{pun.reason || '-'}</td>
                        <td className="text-[var(--text-secondary)]">{staff?.username || 'Console'}</td>
                        <td className="text-[var(--text-secondary)]">{server?.name || '-'}</td>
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
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          )}

          {activeTab === 'chat' && (
            <table>
              <thead>
                <tr>
                  <th>Message</th>
                  <th>Server</th>
                  <th>Cancelled</th>
                  <th>Time</th>
                </tr>
              </thead>
              <tbody>
                {playerChat.length === 0 ? (
                  <tr><td colSpan={4} className="py-8 text-center text-[var(--text-muted)]">No chat history</td></tr>
                ) : (
                  playerChat.map((log) => {
                    const server = getServerById(log.serverId);
                    return (
                      <tr key={log.id}>
                        <td className="max-w-md truncate">{log.message}</td>
                        <td className="text-[var(--text-secondary)]">{server?.name || '-'}</td>
                        <td>{log.isCancelled ? <span className="badge badge-danger">Cancelled</span> : '-'}</td>
                        <td className="text-[var(--text-secondary)]">{new Date(log.createdAt).toLocaleString()}</td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          )}

          {activeTab === 'sessions' && (
            <table>
              <thead>
                <tr>
                  <th>Server</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td colSpan={2} className="py-8 text-center text-[var(--text-muted)]">
                    Session data requires a connected server plugin
                  </td>
                </tr>
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
