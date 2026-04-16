import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { v4 as uuidv4 } from 'uuid';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, password, name } = body;

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required' }, { status: 400 });
    }

    if (password.length < 8) {
      return NextResponse.json({ error: 'Password must be at least 8 characters' }, { status: 400 });
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json({ error: 'Email already registered' }, { status: 409 });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const user = await prisma.user.create({
      data: { email, passwordHash, name: name || email.split('@')[0] },
    });

    // Create a default tenant for the user
    const slug = email.split('@')[0].toLowerCase().replace(/[^a-z0-9]/g, '-') + '-' + Date.now().toString(36);
    const tenant = await prisma.tenant.create({
      data: {
        name: `${name || email.split('@')[0]}'s Server`,
        slug,
        members: {
          create: { userId: user.id, role: 'ADMIN' },
        },
      },
    });

    // Generate API key for the tenant
    await prisma.apiKey.create({
      data: {
        tenantId: tenant.id,
        key: `mtx_${uuidv4().replace(/-/g, '')}`,
        name: 'Default API Key',
      },
    });

    // Create status page
    await prisma.statusPage.create({
      data: {
        tenantId: tenant.id,
        slug,
      },
    });

    return NextResponse.json({ success: true, userId: user.id });
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Unknown error';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
