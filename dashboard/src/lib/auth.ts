import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { prisma } from '@/lib/prisma';

export type TeamRole = 'ADMIN' | 'MODERATOR' | 'VIEWER';

// Dev mode: return first user from DB as the "logged in" user
async function getDevUser() {
  const user = await prisma.user.findFirst({ orderBy: { createdAt: 'asc' } });
  if (!user) return null;
  return { ...user, id: user.id } as Record<string, unknown> & { name?: string | null; email?: string | null; image?: string | null };
}

export async function getCurrentUser() {
  if (process.env.NODE_ENV === 'development') {
    return await getDevUser();
  }
  const session = await getServerSession(authOptions);
  return session?.user ?? null;
}

export async function getUserTenantRole(tenantId: string, userId: string): Promise<TeamRole | null> {
  const userTenant = await prisma.userTenant.findUnique({
    where: { userId_tenantId: { userId, tenantId } },
    select: { role: true },
  });
  return (userTenant?.role as TeamRole) ?? null;
}

export async function requireAuth() {
  const user = await getCurrentUser();
  if (!user) throw new Error('Unauthorized');
  return user;
}

export async function requireRole(tenantId: string, minimumRole: TeamRole) {
  const user = await requireAuth();
  const userId = (user as Record<string, unknown>).id as string;
  const role = await getUserTenantRole(tenantId, userId);
  if (!role) throw new Error('Not a member of this tenant');

  const hierarchy: Record<TeamRole, number> = { VIEWER: 0, MODERATOR: 1, ADMIN: 2 };
  if (hierarchy[role] < hierarchy[minimumRole]) {
    throw new Error('Insufficient permissions');
  }

  return { user, role, userId };
}

export function canWrite(role: TeamRole): boolean {
  return role === 'ADMIN' || role === 'MODERATOR';
}
