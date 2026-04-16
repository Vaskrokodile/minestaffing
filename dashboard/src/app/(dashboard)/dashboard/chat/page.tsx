'use client';

import { useState } from 'react';
import { mockChatLogs, mockCommandLogs, mockPlayers, mockServers, getPlayerById, getServerById } from '@/lib/mock-data';

export default function ChatPage() {
  const [tab, setTab] = useState<'chat' | 'commands'>('chat');
  const [search, setSearch] = useState('');

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const chatLogs: any[] = mockChatLogs.map(l => ({ ...l, player: getPlayerById(l.playerId), server: getServerById(l.serverId) }));
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const cmdLogs: any[] = mockCommandLogs.map(l => ({ ...l, player: getPlayerById(l.playerId), server: getServerById(l.serverId) }));
  const allLogs = tab === 'chat' ? chatLogs : cmdLogs;

  const logs = search ? allLogs.filter((l: any) => (tab === 'chat' ? l.message : l.command)?.toLowerCase().includes(search.toLowerCase())) : allLogs;

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-xl font-bold text-[var(--text-primary)]">Chat & Commands</h1>
        <input
          type="text"
          className="input w-56"
          placeholder={tab === 'chat' ? 'Search messages...' : 'Search commands...'}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Tabs */}
      <div className="mb-4 flex gap-1 border-b border-[var(--border)]">
        <button
          onClick={() => { setTab('chat'); setSearch(''); }}
          className={`px-4 py-2.5 text-sm font-medium transition-colors ${tab === 'chat' ? 'border-b-2 border-[var(--accent)] text-[var(--accent)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}`}
        >
          Chat Logs
        </button>
        <button
          onClick={() => { setTab('commands'); setSearch(''); }}
          className={`px-4 py-2.5 text-sm font-medium transition-colors ${tab === 'commands' ? 'border-b-2 border-[var(--accent)] text-[var(--accent)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}`}
        >
          Command Logs
        </button>
      </div>

      <div className="card p-0">
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Player</th>
                <th>{tab === 'chat' ? 'Message' : 'Command'}</th>
                <th>Server</th>
                <th>Cancelled</th>
                <th>Time</th>
              </tr>
            </thead>
            <tbody>
              {logs.length === 0 ? (
                <tr><td colSpan={5} className="py-8 text-center text-[var(--text-muted)]">No {tab} logs found</td></tr>
              ) : (
                logs.map((log) => (
                  <tr key={log.id}>
                    <td>
                      <a href={`/dashboard/players/${log.player?.uuid || log.playerId}`} className="font-medium text-[var(--accent)] hover:underline">
                        {log.player?.username || 'Unknown'}
                      </a>
                    </td>
                    <td className="max-w-md truncate font-mono text-sm">
                      {tab === 'chat' ? log.message : log.command}
                    </td>
                    <td className="text-[var(--text-secondary)]">{log.server?.name || 'Unknown'}</td>
                    <td>{log.isCancelled ? <span className="badge badge-danger">Cancelled</span> : '-'}</td>
                    <td className="text-[var(--text-secondary)]">{new Date(log.createdAt).toLocaleString()}</td>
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
