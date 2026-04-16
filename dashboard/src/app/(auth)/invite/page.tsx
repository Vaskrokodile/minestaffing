'use client';

import { useState, useEffect, Suspense } from 'react';
import { signIn } from 'next-auth/react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';

export default function InvitePage() {
  return (
    <Suspense fallback={<div className="card text-center"><p className="text-sm text-[var(--text-secondary)]">Loading...</p></div>}>
      <InviteForm />
    </Suspense>
  );
}

function InviteForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token');

  const [inviteInfo, setInviteInfo] = useState<{ email: string; role: string; tenant: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');

  useEffect(() => {
    if (!token) {
      setError('No invite token provided');
      return;
    }
    fetch(`/api/invites?token=${token}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.error) {
          setError(data.error);
        } else {
          setInviteInfo(data.invite);
        }
      })
      .catch(() => setError('Failed to load invite'));
  }, [token]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;
    setError('');

    if (password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/auth/accept-invite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, email: inviteInfo?.email, password, name }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Failed to accept invite');
        setLoading(false);
        return;
      }

      const result = await signIn('credentials', {
        email: inviteInfo?.email,
        password,
        callbackUrl: '/dashboard',
        redirect: false,
      });

      if (result?.ok) {
        window.location.href = '/dashboard';
      } else {
        window.location.href = '/login';
      }
    } catch {
      setError('Something went wrong');
      setLoading(false);
    }
  }

  if (error && !inviteInfo) {
    return (
      <div className="card text-center">
        <h2 className="mb-4 text-lg font-semibold text-[var(--danger)]">Invalid Invite</h2>
        <p className="text-sm text-[var(--text-secondary)]">{error}</p>
        <Link href="/login" className="mt-4 inline-block text-sm text-[var(--accent)] hover:underline">
          Go to login
        </Link>
      </div>
    );
  }

  if (!inviteInfo) {
    return (
      <div className="card text-center">
        <p className="text-sm text-[var(--text-secondary)]">Loading invite...</p>
      </div>
    );
  }

  return (
    <div className="card">
      <h2 className="mb-2 text-lg font-semibold text-[var(--text-primary)]">Accept Invitation</h2>
      <p className="mb-6 text-sm text-[var(--text-secondary)]">
        You&apos;ve been invited to join <span className="font-medium text-[var(--text-primary)]">{inviteInfo.tenant}</span> as{' '}
        <span className="badge badge-accent">{inviteInfo.role}</span>
      </p>

      {error && (
        <div className="mb-4 rounded-md bg-[var(--danger-muted)] px-4 py-2 text-sm text-[var(--danger)]">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-[var(--text-secondary)]">Email</label>
          <input type="email" className="input" value={inviteInfo.email} disabled />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-[var(--text-secondary)]">Name</label>
          <input
            type="text"
            className="input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-[var(--text-secondary)]">Password</label>
          <input
            type="password"
            className="input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            placeholder="At least 8 characters"
          />
        </div>

        <button type="submit" className="btn btn-primary w-full justify-center" disabled={loading}>
          {loading ? 'Accepting...' : 'Accept & Create Account'}
        </button>
      </form>

      <p className="mt-4 text-center text-sm text-[var(--text-secondary)]">
        Already have an account?{' '}
        <Link href="/login" className="text-[var(--accent)] hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
