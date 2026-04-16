'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTenant } from '@/contexts/TenantContext';
import { useState } from 'react';

const navItems = [
  { href: '/dashboard', label: 'Overview', icon: '◉' },
  { href: '/dashboard/players', label: 'Players', icon: '👤' },
  { href: '/dashboard/punishments', label: 'Punishments', icon: '⚖' },
  { href: '/dashboard/staff', label: 'Staff', icon: '🛡' },
  { href: '/dashboard/chat', label: 'Chat & Commands', icon: '💬' },
  { href: '/dashboard/health', label: 'Health', icon: '♥' },
  { href: '/dashboard/alerts', label: 'Alerts', icon: '🔔' },
  { href: '/dashboard/settings', label: 'Settings', icon: '⚙' },
];

export function Sidebar() {
  const pathname = usePathname();
  const { tenants, tenantId, tenantName, switchTenant, role } = useTenant();
  const [tenantOpen, setTenantOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);

  return (
    <aside className="flex h-full w-60 flex-col border-r border-[var(--border)] bg-[var(--sidebar-bg)]">
      {/* Tenant Switcher */}
      <div className="relative border-b border-[var(--border)] p-3">
        <button
          onClick={() => setTenantOpen(!tenantOpen)}
          className="flex w-full items-center justify-between rounded-md px-2 py-2 text-left text-sm hover:bg-[var(--hover)]"
        >
          <div className="min-w-0 flex-1">
            <div className="truncate font-medium text-[var(--text-primary)]">
              {tenantName || 'Select org'}
            </div>
            <div className="truncate text-xs text-[var(--text-muted)]">
              {role ? `${role}` : ''}
            </div>
          </div>
          <span className="ml-2 text-[var(--text-muted)]">▾</span>
        </button>

        {tenantOpen && (
          <div className="absolute left-3 right-3 top-full z-50 mt-1 rounded-md border border-[var(--border)] bg-[var(--card-bg)] py-1 shadow-lg">
            {tenants.map((t) => (
              <button
                key={t.id}
                onClick={() => {
                  switchTenant(t.id);
                  setTenantOpen(false);
                }}
                className={`flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-[var(--hover)] ${
                  t.id === tenantId ? 'text-[var(--accent)]' : 'text-[var(--text-primary)]'
                }`}
              >
                <span className="font-medium">{t.name}</span>
                <span className="badge badge-accent ml-auto text-[0.65rem]">{t.role}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto p-2">
        <ul className="flex flex-col gap-0.5">
          {navItems.map((item) => {
            const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`flex items-center gap-2.5 rounded-md px-3 py-2 text-sm transition-colors ${
                    isActive
                      ? 'bg-[var(--accent-muted)] text-[var(--accent)]'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--hover)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <span className="text-base">{item.icon}</span>
                  <span>{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* User Menu */}
      <div className="relative border-t border-[var(--border)] p-3">
        <button
          onClick={() => setUserOpen(!userOpen)}
          className="flex w-full items-center gap-2.5 rounded-md px-2 py-2 text-sm hover:bg-[var(--hover)]"
        >
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--accent-muted)] text-xs font-bold text-[var(--accent)]">
            A
          </div>
          <div className="min-w-0 flex-1">
            <div className="truncate text-[var(--text-primary)]">Admin</div>
            <div className="truncate text-xs text-[var(--text-muted)]">test@minetox.dev</div>
          </div>
        </button>

        {userOpen && (
          <div className="absolute bottom-full left-3 right-3 z-50 mb-1 rounded-md border border-[var(--border)] bg-[var(--card-bg)] py-1 shadow-lg">
            <div className="px-3 py-2 text-xs text-[var(--text-muted)]">
              Dev mode — no session
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
