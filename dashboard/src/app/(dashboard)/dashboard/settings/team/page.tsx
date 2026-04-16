'use client';

import { useState } from 'react';
import { DEMO_TENANT, mockStaff } from '@/lib/mock-data';

type MockMember = { userId: string; role: string; email: string; name: string };

export default function TeamSettingsPage() {
  const { role } = DEMO_TENANT;
  const isAdmin = role === 'ADMIN';

  // Mock team members derived from staff + the admin account
  const [members] = useState<MockMember[]>([
    { userId: 'usr-admin', role: 'ADMIN', email: 'test@minetox.dev', name: 'Admin User' },
    { userId: mockStaff[0].id, role: 'MODERATOR', email: 'notch@example.com', name: mockStaff[0].username },
    { userId: mockStaff[1].id, role: 'MODERATOR', email: 'jeb@example.com', name: mockStaff[1].username },
    { userId: mockStaff[2].id, role: 'VIEWER', email: 'dinnerbone@example.com', name: mockStaff[2].username },
  ]);

  const [invites, setInvites] = useState<{ id: string; email: string; role: string; expiresAt: string }[]>([]);
  const [showInvite, setShowInvite] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('VIEWER');

  function handleInvite(e: React.FormEvent) {
    e.preventDefault();
    if (!inviteEmail) return;
    const newInvite = {
      id: `inv-${Date.now()}`,
      email: inviteEmail,
      role: inviteRole,
      expiresAt: new Date(Date.now() + 7 * 86400000).toISOString(),
    };
    setInvites([...invites, newInvite]);
    setInviteEmail('');
    setShowInvite(false);
  }

  return (
    <div>
      <h1 className="mb-6 text-xl font-bold text-[var(--text-primary)]">Team Settings</h1>

      {/* Members */}
      <div className="card mb-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-[var(--text-secondary)]">Team Members</h2>
          {isAdmin && (
            <button className="btn btn-primary btn-sm" onClick={() => setShowInvite(!showInvite)}>
              + Invite Member
            </button>
          )}
        </div>

        {showInvite && (
          <form onSubmit={handleInvite} className="mb-4 flex gap-3 rounded-md bg-[var(--hover)] p-4">
            <input
              type="email"
              className="input flex-1"
              placeholder="Email address"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              required
            />
            <select
              className="input w-36"
              value={inviteRole}
              onChange={(e) => setInviteRole(e.target.value)}
            >
              <option value="VIEWER">Viewer</option>
              <option value="MODERATOR">Moderator</option>
              <option value="ADMIN">Admin</option>
            </select>
            <button type="submit" className="btn btn-primary btn-sm">Send Invite</button>
          </form>
        )}

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
              </tr>
            </thead>
            <tbody>
              {members.map((m) => (
                <tr key={m.userId}>
                  <td className="font-medium text-[var(--text-primary)]">{m.name}</td>
                  <td className="text-[var(--text-secondary)]">{m.email}</td>
                  <td>
                    <span className={`badge ${m.role === 'ADMIN' ? 'badge-accent' : m.role === 'MODERATOR' ? 'badge-info' : 'badge-warning'}`}>
                      {m.role}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pending Invites */}
      {invites.length > 0 && (
        <div className="card">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-[var(--text-secondary)]">Pending Invites</h2>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Expires</th>
                </tr>
              </thead>
              <tbody>
                {invites.map((inv) => (
                  <tr key={inv.id}>
                    <td className="text-[var(--text-primary)]">{inv.email}</td>
                    <td><span className="badge badge-accent">{inv.role}</span></td>
                    <td className="text-[var(--text-secondary)]">{new Date(inv.expiresAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
