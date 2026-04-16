'use client';

import { useState } from 'react';
import { mockAlerts } from '@/lib/mock-data';

export function Header() {
  const unreadCount = mockAlerts.filter(a => !a.isRead).length;

  return (
    <header className="flex h-14 items-center justify-between border-b border-[var(--border)] bg-[var(--sidebar-bg)] px-6">
      <div className="text-sm font-medium text-[var(--text-secondary)]">
        Minetox Dashboard
      </div>
      <div className="flex items-center gap-4">
        <a
          href="/dashboard/alerts"
          className="relative flex h-8 w-8 items-center justify-center rounded-md text-[var(--text-secondary)] transition-colors hover:bg-[var(--hover)] hover:text-[var(--text-primary)]"
        >
          🔔
          {unreadCount > 0 && (
            <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--danger)] px-1 text-[0.6rem] font-bold text-white">
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          )}
        </a>
      </div>
    </header>
  );
}
