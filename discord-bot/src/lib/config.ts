// Manual env validation (avoids zod type issues)

export const config = {
  DISCORD_BOT_TOKEN: required('DISCORD_BOT_TOKEN'),
  DISCORD_APPLICATION_ID: required('DISCORD_APPLICATION_ID'),
  DISCORD_PUBLIC_KEY: required('DISCORD_PUBLIC_KEY'),

  DASHBOARD_API_URL: optional('DASHBOARD_API_URL') ?? 'http://localhost:3000',

  LOG_CHANNEL_ID: optional('LOG_CHANNEL_ID') ?? '',
  ALERT_CHANNEL_ID: optional('ALERT_CHANNEL_ID') ?? '',
  STAFF_ROLE_ID: optional('STAFF_ROLE_ID') ?? '',
  OWNER_ID: optional('OWNER_ID') ?? '',

  STATS_INTERVAL_MS: parseInt(optional('STATS_INTERVAL_MS') ?? '300000', 10),
};

function required(key: keyof NodeJS.ProcessEnv): string {
  const val = (process.env as unknown as Record<string, string | undefined>)[key];
  if (!val) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return val;
}

function optional(key: keyof NodeJS.ProcessEnv): string | undefined {
  return (process.env as unknown as Record<string, string | undefined>)[key];
}
