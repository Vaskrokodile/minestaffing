// Colored console logger for the MineTox Discord bot

type LogLevel = 'debug' | 'info' | 'warn' | 'error' | 'cmd' | 'event';

const COLORS: Record<LogLevel, string> = {
  debug: '\x1b[90m',   // Gray
  info: '\x1b[36m',    // Cyan
  warn: '\x1b[33m',    // Yellow
  error: '\x1b[31m',   // Red
  cmd: '\x1b[35m',     // Magenta
  event: '\x1b[90m',   // Gray
};

const RESET = '\x1b[0m';

function timestamp(): string {
  const now = new Date();
  const h = String(now.getHours()).padStart(2, '0');
  const m = String(now.getMinutes()).padStart(2, '0');
  const s = String(now.getSeconds()).padStart(2, '0');
  return `${h}:${m}:${s}`;
}

export const logger = {
  debug(message: string, ...meta: unknown[]): void {
    console.log(`${COLORS.debug}[${timestamp()}] [DBG] ${message}${RESET}`, ...meta);
  },

  info(message: string, ...meta: unknown[]): void {
    console.log(`${COLORS.info}[${timestamp()}] [INF] ${message}${RESET}`, ...meta);
  },

  warn(message: string, ...meta: unknown[]): void {
    console.log(`${COLORS.warn}[${timestamp()}] [WRN] ${message}${RESET}`, ...meta);
  },

  error(message: string, ...meta: unknown[]): void {
    console.log(`${COLORS.error}[${timestamp()}] [ERR] ${message}${RESET}`, ...meta);
  },

  cmd(guildName: string, userTag: string, commandName: string, ...meta: unknown[]): void {
    console.log(`${COLORS.cmd}[${timestamp()}] [CMD] ${guildName} | ${userTag} executed /${commandName}${RESET}`, ...meta);
  },

  event(eventName: string, guildName: string, ...meta: unknown[]): void {
    console.log(`${COLORS.event}[${timestamp()}] [EVT] ${eventName} in ${guildName}${RESET}`, ...meta);
  },
};
