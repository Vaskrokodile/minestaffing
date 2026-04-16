'use client';

import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { useTenant } from '@/contexts/TenantContext';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { loading, tenantId } = useTenant();

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-[var(--bg)]">
        <div className="text-sm text-[var(--text-secondary)]">Loading...</div>
      </div>
    );
  }

  if (!tenantId) {
    return (
      <div className="flex h-screen items-center justify-center bg-[var(--bg)]">
        <div className="card text-center">
          <h2 className="mb-2 text-lg font-semibold text-[var(--text-primary)]">No Organization</h2>
          <p className="text-sm text-[var(--text-secondary)]">
            You are not part of any organization. Please contact an administrator for an invite.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-[var(--bg)]">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-y-auto p-6">{children}</main>
      </div>
    </div>
  );
}
