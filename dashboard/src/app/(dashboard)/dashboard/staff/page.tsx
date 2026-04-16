'use client';

import { useState } from 'react';
import { mockStaff } from '@/lib/mock-data';

export default function StaffPage() {
  const [staff, setStaff] = useState(mockStaff);
  const [showAdd, setShowAdd] = useState(false);

  function handleRemove(staffId: string) {
    if (!confirm('Remove this staff member?')) return;
    setStaff(staff.filter(s => s.id !== staffId));
  }

  function handleAdd(uuid: string, username: string, group: string) {
    setStaff([...staff, {
      id: `stf-${Date.now()}`,
      tenantId: 'demo-tenant-001',
      uuid,
      username,
      isOnline: false,
      isAfk: false,
      lastSeen: new Date().toISOString(),
      luckPermsGroup: group || 'helper',
      performanceScore: 50,
      addedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }]);
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-xl font-bold text-[var(--text-primary)]">Staff</h1>
        <button className="btn btn-primary" onClick={() => setShowAdd(true)}>
          + Add Staff
        </button>
      </div>

      <div className="card p-0">
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Username</th>
                <th>Status</th>
                <th>AFK</th>
                <th>LP Group</th>
                <th>Performance</th>
                <th>Last Seen</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {staff.length === 0 ? (
                <tr><td colSpan={7} className="py-8 text-center text-[var(--text-muted)]">No staff members</td></tr>
              ) : (
                staff.map((s) => (
                  <tr key={s.id}>
                    <td className="font-medium text-[var(--text-primary)]">{s.username}</td>
                    <td>
                      <span className={`badge ${s.isOnline ? 'badge-success' : 'badge-info'}`}>
                        {s.isOnline ? 'Online' : 'Offline'}
                      </span>
                    </td>
                    <td>{s.isAfk ? <span className="badge badge-warning">AFK</span> : '-'}</td>
                    <td className="text-[var(--text-secondary)]">{s.luckPermsGroup || '-'}</td>
                    <td>
                      <span className={`font-medium ${s.performanceScore >= 70 ? 'text-[var(--success)]' : s.performanceScore >= 40 ? 'text-[var(--warning)]' : 'text-[var(--danger)]'}`}>
                        {s.performanceScore.toFixed(0)}
                      </span>
                    </td>
                    <td className="text-[var(--text-secondary)]">{new Date(s.lastSeen).toLocaleString()}</td>
                    <td>
                      <button className="btn btn-sm btn-danger" onClick={() => handleRemove(s.id)}>
                        Remove
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showAdd && (
        <AddStaffModal onClose={() => setShowAdd(false)} onAdded={handleAdd} />
      )}
    </div>
  );
}

function AddStaffModal({ onClose, onAdded }: { onClose: () => void; onAdded: (uuid: string, username: string, group: string) => void }) {
  const [uuid, setUuid] = useState('');
  const [username, setUsername] = useState('');
  const [group, setGroup] = useState('');

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onAdded(uuid, username, group);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={onClose}>
      <div className="card w-full max-w-md" onClick={(e) => e.stopPropagation()}>
        <h2 className="mb-4 text-lg font-semibold text-[var(--text-primary)]">Add Staff Member</h2>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-[var(--text-secondary)]">Minecraft UUID</label>
            <input className="input font-mono" value={uuid} onChange={(e) => setUuid(e.target.value)} required placeholder="e.g. 069a79f4-44e9-4726-a5be" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-[var(--text-secondary)]">Username</label>
            <input className="input" value={username} onChange={(e) => setUsername(e.target.value)} required placeholder="In-game username" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-[var(--text-secondary)]">LuckPerms Group</label>
            <input className="input" value={group} onChange={(e) => setGroup(e.target.value)} placeholder="e.g. admin, moderator" />
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary">Add</button>
          </div>
        </form>
      </div>
    </div>
  );
}
