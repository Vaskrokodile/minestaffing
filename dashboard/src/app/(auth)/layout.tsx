export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--bg)] px-4">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">Minetox</h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">Minecraft Server Dashboard</p>
        </div>
        {children}
      </div>
    </div>
  );
}
