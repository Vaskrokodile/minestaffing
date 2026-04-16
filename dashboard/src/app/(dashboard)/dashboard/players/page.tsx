'use client';

import { useState } from 'react';
import Link from 'next/link';
import { mockPlayers, mockPunishments } from '@/lib/mock-data';

export default function PlayersPage() {
  const [search, setSearch] = useState('');

  const players = mockPlayers
    .filter(p => !search || p.username.toLowerCase().includes(search.toLowerCase()) || p.uuid.includes(search))
    .map(p => ({
      ...p,
      punishmentCount: mockPunishments.filter(pun => pun.playerId === p.id).length,
    }));

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-xl font-bold text-[var(--text-primary)]">Players</h1>
        <input
          type="text"
          className="input w-64"
          placeholder="Search by username or UUID..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="card p-0">
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Username</th>
                <th>UUID</th>
                <th>Status</th>
                <th>Punishments</th>
                <th>Last Seen</th>
              </tr>
            </thead>
            <tbody>
              {players.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-[var(--text-muted)]">
                    No players found
                  </td>
                </tr>
              ) : (
                players.map((player) => (
                  <tr key={player.id} className="cursor-pointer">
                    <td>
                      <Link href={`/dashboard/players/${player.id}`} className="font-medium text-[var(--accent)] hover:underline">
                        {player.username}
                      </Link>
                    </td>
                    <td className="font-mono text-xs text-[var(--text-muted)]">{player.uuid.slice(0, 8)}...</td>
                    <td>
                      <span className={`badge ${player.isOnline ? 'badge-success' : 'badge-info'}`}>
                        {player.isOnline ? 'Online' : 'Offline'}
                      </span>
                    </td>
                    <td>
                      <span className={player.punishmentCount > 0 ? 'text-[var(--warning)]' : ''}>
                        {player.punishmentCount}
                      </span>
                    </td>
                    <td className="text-[var(--text-secondary)]">
                      {new Date(player.lastSeen).toLocaleDateString()}
                    </td>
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
