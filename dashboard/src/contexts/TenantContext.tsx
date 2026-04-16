// Tenant context for multi-tenant support

'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { DEMO_TENANT } from '@/lib/mock-data';
import { TeamRole } from '@/types';

interface TenantContextValue {
  tenantId: string | null;
  tenantName: string | null;
  tenantSlug: string | null;
  role: TeamRole | null;
  tenants: Array<{ id: string; name: string; slug: string; role: TeamRole }>;
  switchTenant: (tenantId: string) => void;
  loading: boolean;
}

const TenantContext = createContext<TenantContextValue>({
  tenantId: null,
  tenantName: null,
  tenantSlug: null,
  role: null,
  tenants: [],
  switchTenant: () => {},
  loading: true,
});

export function TenantProvider({ children }: { children: ReactNode }) {
  const [currentTenantId, setCurrentTenantId] = useState<string | null>(null);

  useEffect(() => {
    // In dev mode, always use the demo tenant
    setCurrentTenantId(DEMO_TENANT.id);
  }, []);

  const currentTenant = DEMO_TENANT;

  return (
    <TenantContext.Provider
      value={{
        tenantId: currentTenantId,
        tenantName: currentTenant.name,
        tenantSlug: currentTenant.slug,
        role: currentTenant.role,
        tenants: [currentTenant],
        switchTenant: () => {},
        loading: false,
      }}
    >
      {children}
    </TenantContext.Provider>
  );
}

export function useTenant() {
  return useContext(TenantContext);
}
