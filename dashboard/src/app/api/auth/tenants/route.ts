import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const userId = (user as Record<string, unknown>).id as string;

  const userTenants = await prisma.userTenant.findMany({
    where: { userId },
    include: { tenant: true },
  });

  const tenants = userTenants.map((ut) => ({
    id: ut.tenant.id,
    name: ut.tenant.name,
    slug: ut.tenant.slug,
    role: ut.role,
  }));

  return NextResponse.json({ tenants });
}
