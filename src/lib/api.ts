export interface BackendHealth {
  configured: boolean;
  mode: 'mongodb' | 'demo';
  serverless?: boolean;
}

let cachedHealth: BackendHealth | null = null;
let healthPromise: Promise<BackendHealth> | null = null;

export async function getBackendHealth(): Promise<BackendHealth> {
  if (cachedHealth) return cachedHealth;
  if (!healthPromise) {
    healthPromise = fetch('/api/health', { credentials: 'include' })
      .then(async (res) => {
        if (!res.ok) return { configured: false, mode: 'demo' as const };
        const data = (await res.json()) as Partial<BackendHealth>;
        return {
          configured: Boolean(data.configured),
          mode: data.configured ? ('mongodb' as const) : ('demo' as const),
          serverless: Boolean(data.serverless),
        };
      })
      .catch(() => ({ configured: false, mode: 'demo' as const }))
      .then((result) => {
        cachedHealth = result;
        return result;
      });
  }
  return healthPromise;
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
