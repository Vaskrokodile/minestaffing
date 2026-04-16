// Global type declarations for Discord bot (Node.js environment)

declare namespace NodeJS {
  interface ProcessEnv {
    DISCORD_BOT_TOKEN: string;
    DISCORD_APPLICATION_ID: string;
    DISCORD_PUBLIC_KEY: string;
    DASHBOARD_API_URL?: string;
    LOG_CHANNEL_ID?: string;
    ALERT_CHANNEL_ID?: string;
    STAFF_ROLE_ID?: string;
    OWNER_ID?: string;
    STATS_INTERVAL_MS?: string;
  }
}

declare const process: {
  env: NodeJS.ProcessEnv;
  argv: string[];
  exit: (code: number) => never;
};

declare const console: Console;

declare function setTimeout(callback: (...args: unknown[]) => void, ms: number, ...args: unknown[]): ReturnType<typeof setTimeout>;
declare function clearTimeout(id: ReturnType<typeof setTimeout>): void;
declare function setInterval(callback: (...args: unknown[]) => void, ms: number, ...args: unknown[]): ReturnType<typeof setInterval>;
declare function clearInterval(id: ReturnType<typeof setInterval>): void;

declare function fetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response>;

declare class Response {
  ok: boolean;
  status: number;
  json(): Promise<unknown>;
  text(): Promise<string>;
  constructor(body?: BodyInit, init?: ResponseInit);
}

declare class AbortSignal {
  readonly aborted: boolean;
  addEventListener(type: 'abort', listener: () => void): void;
  removeEventListener(type: 'abort', listener: () => void): void;
}

declare class AbortController {
  signal: AbortSignal;
  abort(): void;
  constructor();
}
