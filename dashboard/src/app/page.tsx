import Link from 'next/link';

export default function HomePage() {
  const features = [
    {
      title: 'Multi-Server Monitoring',
      description: 'Track TPS, memory, and player counts across all your servers in real-time.',
      icon: '◉',
    },
    {
      title: 'Anti-Cheat Dashboard',
      description: 'Aggregate flags from Grim, Vulcan, Matrix, and more into one unified view.',
      icon: '🔍',
    },
    {
      title: 'Staff Activity Tracking',
      description: 'Monitor duty sessions, AFK time, and performance scores for your team.',
      icon: '🛡',
    },
    {
      title: 'Punishment Management',
      description: 'Issue, track, and revoke bans, mutes, and warnings from one place.',
      icon: '⚖',
    },
    {
      title: 'Chat & Command Logs',
      description: 'Searchable history of all player messages and commands across servers.',
      icon: '💬',
    },
    {
      title: 'Multi-Tenant',
      description: 'Manage multiple organizations with isolated data and role-based access.',
      icon: '⚙',
    },
  ];

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      {/* Hero */}
      <div className="relative overflow-hidden">
        <div className="mx-auto max-w-6xl px-6 py-24 text-center">
          <h1 className="text-5xl font-extrabold tracking-tight text-[var(--text-primary)]">
            <span className="text-[var(--accent)]">Minetox</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-[var(--text-secondary)]">
            The all-in-one dashboard for Minecraft server management. Monitor servers,
            track staff, manage punishments, and catch cheaters — all from one place.
          </p>
          <div className="mt-8 flex justify-center gap-4">
            <Link
              href="/register"
              className="btn btn-primary px-8 py-3 text-base"
            >
              Get Started
            </Link>
            <Link
              href="/login"
              className="btn btn-secondary px-8 py-3 text-base"
            >
              Sign In
            </Link>
          </div>
        </div>
      </div>

      {/* Features */}
      <div className="mx-auto max-w-6xl px-6 py-16">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <div key={feature.title} className="card card-hover">
              <div className="mb-3 text-2xl">{feature.icon}</div>
              <h3 className="mb-2 text-lg font-semibold text-[var(--text-primary)]">
                {feature.title}
              </h3>
              <p className="text-sm text-[var(--text-secondary)]">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div className="mx-auto max-w-6xl px-6 py-16">
        <div className="card text-center">
          <h2 className="text-2xl font-bold text-[var(--text-primary)]">
            Ready to take control of your servers?
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-[var(--text-secondary)]">
            Set up in minutes. Connect your Minecraft plugin and start monitoring instantly.
          </p>
          <Link
            href="/register"
            className="btn btn-primary mt-6 inline-flex px-8 py-3 text-base"
          >
            Create Free Account
          </Link>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-[var(--border)] py-8 text-center text-xs text-[var(--text-muted)]">
        Minetox &mdash; Minecraft Server Dashboard
      </footer>
    </div>
  );
}
