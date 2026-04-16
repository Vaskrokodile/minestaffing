'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';

type StatusServer = {
  name: string;
  type: string;
  isOnline: boolean;
  playerCount: number;
  tps: number;
};

export default function StatusPage() {
  const { slug } = useParams<{ slug: string }>();
  const [data, setData] = useState<{ organization: string; message: string | null; servers: StatusServer[] } | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;
    fetch(`/api/status/${slug}`)
      .then((res) => {
        if (!res.ok) throw new Error('Not found');
        return res.json();
      })
      .then(setData)
      .catch(() => setError('Status page not found'))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg)]">
        <div className="text-sm text-[var(--text-secondary)]">Loading...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg)]">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">Status Page Not Found</h1>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">This status page does not exist or is not public.</p>
        </div>
      </div>
    );
  }

  if (!data) return null;

  const onlineServers = data.servers.filter((s) => s.isOnline).length;
  const totalPlayers = data.servers.reduce((sum, s) => sum + s.playerCount, 0);

  return (
    <div className="min-h-screen bg-[var(--bg)] px-4 py-12">
      <div className="mx-auto max-w-2xl">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-[var(--text-primary)]">{data.organization}</h1>
          <p className="mt-2 text-[var(--text-secondary)]">Service Status</p>
          {data.message && (
            <div className="mt-4 rounded-md bg-[var(--info-muted)] px-4 py-3 text-sm text-[var(--info)]">
              {data.message}
            </div>
          )}
        </div>

        {/* Summary */}
        <div className="mb-6 grid grid-cols-2 gap-4">
          <div className="card text-center">
            <div className="text-2xl font-bold text-[var(--success)]">{onlineServers}/{data.servers.length}</div>
            <div className="text-xs text-[var(--text-muted)]">Servers Online</div>
          </div>
          <div className="card text-center">
            <div className="text-2xl font-bold text-[var(--info)]">{totalPlayers}</div>
            <div className="text-xs text-[var(--text-muted)]">Players Online</div>
          </div>
        </div>

        {/* Server List */}
        <div className="flex flex-col gap-3">
          {data.servers.map((server) => (
            <div key={server.name} className="card card-hover flex items-center gap-4">
              <div className={`h-3 w-3 rounded-full ${server.isOnline ? 'bg-[var(--success)]' : 'bg-[var(--danger)]'}`} />
              <div className="flex-1">
                <div className="font-medium text-[var(--text-primary)]">{server.name}</div>
                <div className="text-xs text-[var(--text-muted)]">{server.type}</div>
              </div>
              <div className="text-right">
                <div className="text-sm font-medium text-[var(--text-primary)]">
                  {server.isOnline ? `${server.playerCount} players` : 'Offline'}
                </div>
                {server.isOnline && (
                  <div className="text-xs text-[var(--text-muted)]">
                    TPS: <span className={server.tps < 15 ? 'text-[var(--danger)]' : 'text-[var(--success)]'}>{server.tps.toFixed(1)}</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 text-center text-xs text-[var(--text-muted)]">
          Powered by Minetox
        </div>
      </div>
    </div>
  );
}
