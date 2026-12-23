export interface BackendHealth {
  configured: boolean;
  mode: 'mongodb' | 'demo';
  serverless?: boolean;
}

let cachedConnectedHealth: BackendHealth | null = null;
let inFlightHealth: Promise<BackendHealth> | null = null;

async function fetchHealthOnce(): Promise<BackendHealth> {
  try {
    const res = await fetch('/api/health', { credentials: 'include' });
    if (!res.ok) return { configured: false, mode: 'demo' };
    const data = (await res.json()) as Partial<BackendHealth>;
    if (data.configured) {
      const ok: BackendHealth = {
        configured: true,
        mode: 'mongodb',
        serverless: Boolean(data.serverless),
      };
      cachedConnectedHealth = ok;
      return ok;
    }
    return {
      configured: false,
      mode: 'demo',
      serverless: Boolean(data.serverless),
    };
  } catch {
    return { configured: false, mode: 'demo' };
  }
}

/**
 * Checks if the MongoDB API is connected.
 * Only caches once MongoDB is confirmed connected, so transient startup delays
 * during `npm run dev` do not lock the app into Demo Mode.
 */
export async function getBackendHealth(
  waitIfStarting = true
): Promise<BackendHealth> {
  if (cachedConnectedHealth) return cachedConnectedHealth;

  if (!inFlightHealth) {
    inFlightHealth = (async () => {
      const first = await fetchHealthOnce();
      if (first.configured || !waitIfStarting) return first;

      // Retry briefly in case the Express/MongoDB server is still booting up
      for (let attempt = 0; attempt < 4; attempt++) {
        await new Promise((r) => setTimeout(r, 800));
        const retry = await fetchHealthOnce();
        if (retry.configured) return retry;
      }
      return first;
    })().finally(() => {
      inFlightHealth = null;
    });
  }

  return inFlightHealth;
}

export async function apiRequest<T>(
  path: string,
  options?: RequestInit
): Promise<T> {
  const res = await fetch(path, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers || {}),
    },
    ...options,
  });

  const payload = (await res.json().catch(() => ({}))) as { error?: string } & T;
  if (!res.ok) {
    throw new Error(payload.error || `Request failed (${res.status})`);
  }
  return payload;
}
