import { NextResponse } from 'next/server';

// Dev-only auto-login: sets a cookie and redirects to dashboard
export async function GET() {
  if (process.env.NODE_ENV !== 'development') {
    return NextResponse.json({ error: 'Not available in production' }, { status: 403 });
  }

  const response = NextResponse.redirect(new URL('/dashboard', 'http://localhost:3000'));
  response.cookies.set('dev-session', 'dev-user', {
    httpOnly: true,
    secure: false,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 30, // 30 days
  });
  return response;
}
